import * as shadowController from "../mqtt/ctrl-iot-shadow";

import { ConfirmTopicRuleDestinationCommand, IoTClient } from "@aws-sdk/client-iot";
import { createHash } from "crypto";
import { srvcActionCreate, srvcDeviceUpdate, srvcTransactionReadById } from "../../core/services";

import { handleActionRouting } from "../api/action";
import { mongo } from "../../core/prisma";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import { updateRuleDestination } from "../mqtt/ctrl-iot-rule";
import { ServerError, handleError } from "../../core/utils/errors/errorHandler";
import { AwsCredentialIdentity } from "@aws-sdk/types";

let credentials: AwsCredentialIdentity | undefined;

if (process.env.NODE_ENV === 'production') {
	credentials = {
		accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
		secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
	};
}

const iotClient = new IoTClient({
	region: process.env.AWS_DEFAULT_REGION,
	credentials: credentials
});

function validateShadow(shadow: any) {
	let flag = true;
	if (shadow.state.desired.payload) {
		Object.keys(shadow.state.desired.payload).map((key) => {
			if (
				Object.keys(shadow.state.reported.payload).includes(key) &&
				JSON.stringify(shadow.state.reported.payload[key]) != JSON.stringify(shadow.state.desired.payload[key])
			) {
				flag = false;
			}
		});
	}
	return flag;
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
	try {
		let shadow: any = await shadowController.getThingShadow(thingId);
		let valid = validateShadow(shadow);
		if (body["state"]["reported"] && body["state"]["reported"]["transactionId"]) {
			let transaction = await srvcTransactionReadById(body["state"]["reported"]["transactionId"]);
			if (transaction && valid) {
				let componentIds = Object.keys(body["state"]["reported"]["payload"]);

				await srvcDeviceUpdate({
					where: {
						id: thingId,
					},
					data: {
						deviceState: body["state"]["reported"]["payload"],
					},
					include: {
						Components: true,
					},
				});
				let actionId = transaction?.actionId;

				if (!actionId) {
					actionId = (
						await srvcActionCreate({
							data: {
								componentIds: componentIds ? componentIds : [],
								deviceIds: [thingId],
								isValid: false,
								isAutomated: true,
								status: false,
								isUserGenerated: false,
							},
						})
					).id;
				}

				await mongo.transaction.create({
					data: {
						topic: transaction?.topic, //! Add topic while testing with device.
						payload: body,
						messagingPolicyId: transaction?.messagingPolicyId,
						actionId: actionId,
						deviceId: thingId,
						componentIds: componentIds ? componentIds : [],
						isConfirmation: true,
					},
				});
			} else if (transaction) {
				shadow["state"]["desired"]["shadowMismatchCount"] += 1;
				if (shadow["state"]["desired"]["shadowMismatchCount"] <= 5) {
					let desiredPayload = {
						state: {
							desired: shadow["state"]["desired"],
						},
					};
					let transactionId = shadow["state"]["desired"]["transactionId"];
					let transaction = await srvcTransactionReadById(transactionId);
					if (transaction) {
						await shadowController.updateThingShadow(thingId, desiredPayload);
						shadowController.publishMessage(transaction?.topic || "", {
							transactionId: transaction.id,
							payload: (transaction?.payload as Record<string, any>) || {},
						});
					}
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
		}
	} catch (err) {
		handleError({ err, shouldThrow: true })
		//! Unreachable - Required because typescript is dumb.
		throw err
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
		handleError({ err, shouldThrow: true })
		//! Unreachable - Required because typescript is dumb.
		throw err
	}
}

export async function validateOta(body: any, thingId: string) {
	try {
		let hash = createHash("sha256")
			.update(body?.payload?.otaRequestTransactionId + thingId)
			.digest("hex");
		if (hash === body?.payload?.secret) {
			let actionPayload = {
				action: [
					{
						topic: `mqtt/device/${thingId}/ota/initialize`,
						payload: {},
					},
				],
				isUserGenerated: true,
				isAutomated: false,
			};
			await handleActionRouting(actionPayload);
		} else {
			throw new ServerError("Secret keys does not match");
		}
	} catch (err) {
		handleError({ err, shouldThrow: true })
		//! Unreachable - Required because typescript is dumb.
		throw err
	}
}
