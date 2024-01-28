import { Action, Component, ConnectionPolicy, Device } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, isValidMessage } from ".";

import { serverLogger } from "../../../middleware/logger/serverLogger";
import { srvcTransactionCreate } from "../../../data/services";

export const handleMQTTAction = async (
	device: Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null },
	actionSpec: ActionSpec,
	action: Action
) => {
	try {
		const isPayloadValid: PayloadValidation = await isValidMessage(device, {
			topic: actionSpec.topicTemplate,
			payload: actionSpec.payload,
		});
		if (isPayloadValid.status) {
			if (isPayloadValid.messagingPolicy.payloadFormat?.includes("@{component")) {
				//write logic to get
			}
			const transaction = await createMQTTTransaction(
				action.id,
				actionSpec.topic,
				actionSpec.payload,
				isPayloadValid.messagingPolicy.id,
				undefined, //actionSpec.componentId,
				device.id,
				actionSpec.options?.qos || 1
			);
			const modPayload = undefined //actionSpec.componentId
				? {
						actionId: transaction.id,
						actionType: actionSpec.actionType,
						payload: { componentId: undefined, ...actionSpec.payload }, //actionSpec.componentId
				  }
				: { actionId: transaction.id, actionType: actionSpec.actionType, payload: actionSpec.payload };
			const desiredPayload: any = {
				state: {
					desired: {
						...modPayload,
					},
				},
			};
			// const shadow: any = await shadowController.getThingShadow(device.id);
			// if (shadow?.state?.desired?.payload) {
			// 	const payloadKeys = Object.keys(shadow.state.desired.payload);
			// 	const desiredKeys = Object.keys(shadow.state.desired);
			// 	for (const desiredKey of desiredKeys) {
			// 		if (desiredPayload.state.desired[desiredKey] === undefined) {
			// 			desiredPayload.state.desired[desiredKey] = null;
			// 		}
			// 	}
			// 	for (const payloadKey of payloadKeys) {
			// 		if (desiredPayload.state.desired.payload[payloadKey] === undefined) {
			// 			desiredPayload.state.desired.payload[payloadKey] = null;
			// 		}
			// 	}
			// 	desiredPayload["state"]["desired"]["shadowMismatchCount"] = 0;
			// }
			// await shadowController.updateThingShadow(device.id, desiredPayload);
			const publishResponse = {};//await shadowController.publishMessage(actionSpec.topic, modPayload, actionSpec.options);
			return { transaction, publishResponse: { status: true, payload: actionSpec.payload, ...publishResponse }, actionSpec };
		} else {
			serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
			throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
		}
	} catch (err) {
		throw err;
	}
};

/**
 * Creates MQTT transactions for the specified action and components.
 *
 * @async
 * @function
 * @name createMQTTTransaction
 * @param {string} actionId - The ID of the action for which transactions are created. (required)
 * @param {string} topic - The MQTT topic for the transactions. (required)
 * @param {Object} payload - The payload for the transactions, including componentId (optional) and payload data. (required)
 * @param {Record<string, any>} payload - The payload data for the transaction. (required)
 * @param {string} messagingPolicyId - The ID of the messaging policy associated with the transactions. (required)
 * @param {string | undefined} componentId - An array of components for which transactions are created. (required)
 * @param {number} [qos] - The Quality of Service (QoS) level for the transactions. (optional)
 * @returns {Promise<any>} - A promise that returns the modified payload which contains actionId, actionType and payload with componentId and payload command.
 * @throws {Error} Throws an error if there's an issue creating transactions.
 *   Example: `Error creating MQTT transactions for action '${actionId}'`
 */
const createMQTTTransaction = async (
	actionId: string,
	topic: string,
	payload: Record<string, any>,
	messagingPolicyId: string,
	componentId: string | undefined,
	deviceId: string,
	qos?: number | undefined
): Promise<any> => {
	try {
		const transaction = await srvcTransactionCreate({
			data: {
				deviceId: deviceId,
				topic: topic,
				payload: { componentId: componentId, ...payload },
				QOS: qos,
				messagingPolicyId: messagingPolicyId,
				actionId: actionId,
				componentId: componentId,
			},
		});
		return transaction;
	} catch (err) {
		throw err;
	}
};