import { Action, Component, ConnectionPolicy, Device, Prisma, Session } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, isValidMessage, processSubscribeData } from ".";
import { getThingShadow, publishMessage, updateThingShadow } from "../../mqtt/ctrl-iot-shadow";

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
            const { message, globalSession, session, components } = await processSubscribeData(
				device,
				action,
				actionSpec,
				isPayloadValid.messagingPolicy
			);
            let parsedMessage = JSON.parse(message);
			const transaction = await createMQTTTransaction(
				action.id,
				actionSpec.topic,
                parsedMessage,
				isPayloadValid.messagingPolicy.id,
				components.map(e => e.id), //actionSpec.componentId,
				device.id,
				actionSpec.options?.qos || 1,
                session, 
                globalSession
			);
			const modPayload = { transactionId: transaction.id, actionType: actionSpec.actionType, payload: parsedMessage };
			const desiredPayload: any = {
				state: {
					desired: {
						...modPayload,
					},
				},
			};
			updateThingShadow(device.id, desiredPayload);
			const publishResponse = await publishMessage(actionSpec.topic, modPayload, actionSpec.options);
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
	componentIds: string[],
	deviceId: string,
	qos?: number | undefined,
	globalSession?: Session | null,
	session?: Session | null
): Promise<any> => {
	try {
		let sessionIds: Prisma.SessionWhereUniqueInput[] = [];
		if (session) {
			sessionIds.push({
				id: session.id,
			});
		}
		if (globalSession) {
			sessionIds.push({
				id: globalSession.id,
			});
		}
		const transactions: Record<string, any> = await Promise.all(
			componentIds.map(async (e) => {
				const transaction = await srvcTransactionCreate({
					data: {
						deviceId: deviceId,
						topic: topic,
						payload: payload,
						QOS: qos,
						messagingPolicyId: messagingPolicyId,
						actionId: actionId,
						componentId: e,
						Sessions: {
							connect: sessionIds,
						},
					},
				});
				return transaction;
			})
		);
		return { transactions };
	} catch (err) {
		throw err;
	}
};