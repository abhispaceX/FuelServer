import * as shadowController from "../mqtt/ctrl-iot-shadow";

import { ConfirmTopicRuleDestinationCommand, IoTClient } from "@aws-sdk/client-iot";

import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcActionUpdate } from "../../data/services";
import { updateRuleDestination } from "../mqtt/ctrl-iot-rule";
import { handleActionRouting } from "../api/ctrl-action";

function validateShadow(shadow: any, componentId?: string) {
	if(componentId) {
		Object.keys(shadow.state.desired.execution).map((key) => {
			if(shadow.state.reported.execution[componentId][key] != shadow.state.desired.execution[key]) {
				return false;
			}
		});
	}
	else {
		Object.keys(shadow.state.desired.execution).map((key) => {
			if(shadow.state.reported.execution[key] != shadow.state.desired.execution[key]) {
				return false;
			}
		});
	}
	return true;
}

/**
 * Handles shadow updates, processes the reported state, and creates confirmation transactions for actions.
 *
 * @function
 * @name handleShadowUpdate
 * @param {object} body - The body of the shadow update containing the state and other information.
 * @param {any} body.state - The reported state from the shadow update.
 * @param {string} thingId - The ID of the thing associated with the shadow update.
 * @returns {Promise<void>} A Promise that resolves once the shadow update is processed and transactions are created.
 * @throws {Error} Throws an error if there is an issue while handling the shadow update or creating transactions.
 */
export const handleShadowUpdate = async (body: { state: any }, thingId: string): Promise<void> => {
	let shadow: any = await shadowController.getThingShadow(thingId);
	let componentId: string = shadow?.state?.reported?.componentId;
	let valid = componentId?validateShadow(shadow, componentId):validateShadow(shadow);
	if (valid) {
		let actionId = body["state"]["reported"]["actionId"];
		let componentId = body["state"]["reported"]["componentId"];

		let device = await mongo.device.findUnique({
			where: {
				id: thingId,
			},
			include: {
				ConnectionPolicy: true,
			},
		});

		let transaction = await mongo.transaction.findFirst({
			where: {
				actionId: actionId,
			},
			select: {
				topic: true,
			},
		});
		let topicArray: string[] = transaction?.topic.split("/") || [];

		topicArray[2] = topicArray[1] == "device" ? "@{deviceId}" : "@{groupId}";

		let topic: string = topicArray.join("/");

		let messagingPolicy = await mongo.messagingPolicy.findFirst({
			where: {
				communicationPolicyId: device?.ConnectionPolicy?.communicationPolicyId,
				topic: topic,
			},
			select: {
				id: true,
			},
		});

		let confTransaction = await mongo.transaction.create({
			data: {
				topic: transaction?.topic || "",
				payload: body,
				messagingPolicyId: messagingPolicy?.id || "",
				actionId: actionId,
				componentId: componentId,
				isConfirmation: true,
			},
		});
	} else {
		shadow["state"]["desired"]["shadowMismatchCount"] += 1;
		if (shadow["state"]["desired"]["shadowMismatchCount"] < 5) {
			let payload = {
				state: {
					desired: shadow["state"]["desired"],
				},
			};
			await shadowController.updateThingShadow(thingId, payload);
			let actionId = shadow["state"]["desired"]["actionId"];
			let transaction = await mongo.transaction.findFirst({
				where: {
					actionId: actionId,
				},
				select: {
					topic: true,
				},
			});
			shadowController.publishMessage(transaction?.topic || "", shadow["state"]["desired"]);
		} else {
			await mongo.action.update({
				where: {
					id: shadow.state.desired.actionId,
				},
				data: {
					isValid: false,
				},
			});
			serverLogger.error("Error in performing Action");
		}
	}
};

/**
 * Confirms a shadow hook by using the provided confirmation token.
 *
 * @function
 * @name confirmShadowHook
 * @param {object} data - The data needed to confirm the shadow hook.
 * @param {string} data.arn - The Amazon Resource Name (ARN) of the shadow hook.
 * @param {string} data.confirmationToken - The confirmation token for confirming the shadow hook.
 * @returns {Promise<any>} A Promise that resolves with the confirmation response.
 * @throws {Error} Throws an error if there is an issue while confirming the shadow hook or updating the rule destination.
 */
export async function confirmHTTPRule(data: { arn: string; confirmationToken: string }) {
	try {
		const iotClient = new IoTClient({ region: "ap-south-1" });
		const input = {
			confirmationToken: data.confirmationToken,
		};
		const command = new ConfirmTopicRuleDestinationCommand(input);
		const confirmation = await iotClient.send(command);
		if (confirmation) {
			await updateRuleDestination(data.arn, "ENABLED");
		}
		return confirmation;
	} catch (err) {
		throw err;
	}
}

export async function validateOta(body: { state: any }, thingId: string) {
	try {
		handleShadowUpdate(body, thingId);
		//let hash = Hash(body.state.reported.otaRequestActionId+thingId);
		let hash = "";
		if(hash===body?.state?.reported?.execution?.secret){
			let actionPayload = {
				action: [
					{
						topic: `mqtt/device/${thingId}/ota/initialize`,
						payload: {
							url: "https://files.catbox.moe/zxbcgd.bin"
						}
					}
				],
				isUserGenerated: true,
				isAutomated: false
			}
			handleActionRouting(actionPayload);
		}
		else {
			throw new Error("Secret keys doesnot match");
		}
	} catch (err) {
		throw err;
	}
}