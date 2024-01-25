import * as shadowController from "../mqtt/ctrl-iot-shadow";

import { ConfirmTopicRuleDestinationCommand, IoTClient } from "@aws-sdk/client-iot";
import { Hash, createHash } from "crypto";
import { srvcActionCreate, srvcComponentUpdate, srvcDeviceUpdate, srvcTransactionReadById } from "../../data/services";

import { S3 } from "aws-sdk";
import { Transaction } from "../../data/prisma/generated/mongoClient/index";
import { handleActionRouting } from "../api/ctrl-action";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { updateRuleDestination } from "../mqtt/ctrl-iot-rule";

function validateShadow(shadow: any, componentId?: string) {
	if (componentId) {
		Object.keys(shadow.state.desired.payload).map((key) => {
			if (shadow.state.reported.payload[componentId][key] != shadow.state.desired.payload[key]) {
				return false;
			}
		});
	} else {
		Object.keys(shadow.state.desired.payload).map((key) => {
			if (shadow.state.reported.payload[key] != shadow.state.desired.payload[key]) {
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
	let valid = componentId ? validateShadow(shadow, componentId) : validateShadow(shadow);
	if (valid) {
		let transactionId = body["state"]["reported"]["transactionId"];
		let componentId = body["state"]["reported"]["payload"]["componentId"];

		let device = await srvcDeviceUpdate({
			where: {
				id: thingId,
			},
			data: {
				deviceState: body["state"]["reported"]["payload"]
			},
			include: {
				Components: true,
			}
		})

		device.Components.map((component) => {
			if(body?.state?.reported?.payload[component.id]) {
				srvcComponentUpdate({
					where: {
						id: component.id,
					},
					data: {
						componentState: body["state"]["reported"]["payload"][component.id],
					}
				});
			}
		});

		let transaction = await mongo.transaction.findUnique({
			where: {
				id: transactionId,
			},
			select: {
				topic: true,
				messagingPolicyId: true,
				actionId: true,
			},
		});
		let actionId = transaction?.actionId;

		if(!actionId){
			actionId = (await srvcActionCreate({
				data: {
					componentIds: componentId?[componentId]:[],
					deviceIds: [thingId],
					isValid: false,
					isAutomated: true,
					status: false,
					isUserGenerated: false,
				},
			})).id
		}

		let confTransaction = await mongo.transaction.create({
			data: {
				topic: transaction?.topic, //! Add topic while testing with device.
				payload: body,
				messagingPolicyId: transaction?.messagingPolicyId,
				actionId: actionId,
				deviceId: thingId,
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
			let transactionId = shadow["state"]["desired"]["transactionId"];
			let transaction = await srvcTransactionReadById(transactionId);
			shadowController.publishMessage(transaction?.topic || "", shadow["state"]["desired"]);
		} else {
			let transactionId = shadow["state"]["desired"]["transactionId"];
			let transaction = await srvcTransactionReadById(transactionId);
			if (transaction?.actionId) {
				await mongo.action.update({
					where: {
						id: transaction?.actionId,
					},
					data: {
						isValid: false,
					},
				});
			}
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
		const s3 = new S3({ region: "ap-south-1" });
		const bucketName = "fus-device-firmware";
		const s3Objects = await s3.listObjectsV2({ Bucket: bucketName, Prefix: thingId }).promise();
		if (!s3Objects.Contents || s3Objects.Contents.length === 0) {
			throw new Error("No folders found with the specified prefix.");
		}
		// Find the most recent folder
		const recentFile = s3Objects.Contents?.reduce((prev, current) => {
			let prevTime = prev?.LastModified || 0;
			let currentTime = current?.LastModified || 0;
			return prevTime > currentTime ? prev : current;
		});
		let hash = createHash("sha256")
			.update(body.state.reported.actionId + thingId)
			.digest("hex");
		if (hash === body?.state?.reported?.payload?.secret) {
			let actionPayload = {
				action: [
					{
						topic: `mqtt/device/${thingId}/ota/initialize`,
						payload: {
							url: `https://${bucketName}.s3.amazonaws.com/${recentFile.Key}`,
						},
					},
				],
				isUserGenerated: true,
				isAutomated: false,
			};
			handleActionRouting(actionPayload);
		} else {
			throw new Error("Secret keys doesnot match");
		}
	} catch (err) {
		throw err;
	}
}
