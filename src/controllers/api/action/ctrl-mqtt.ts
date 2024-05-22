import { Action, Device } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, fillPayloadTemplateValues, isValidMessage, processSubscribeData } from ".";
import { publishMessage, updateThingShadow } from "../../mqtt/ctrl-iot-shadow";

import { getDeviceLogger, serverLogger } from "../../../middleware/logger/serverLogger";
import { ComponentRelation, ConnectionPolicyRelation, ItemRelation } from "../../../data/services";

export const handleMQTTAction = async (
	device: Device & { Components?: ComponentRelation[]; ConnectionPolicy?: ConnectionPolicyRelation | null; Item: ItemRelation },
	actionSpec: ActionSpec,
	action: Action
) => {
	try {
		const isPayloadValid: PayloadValidation = await isValidMessage(device, {
			topic: actionSpec.topicTemplate,
			payload: actionSpec.payload,
		});
		const data: Record<string, any> = {
			// Data to be used for replacing values in the payload template
			device: device,
			deviceId: device.id,
			operation: {
				removeQuotes: (string: any) => {
					return string;
				},
			},
		};
		if (isPayloadValid.status) {
			const { message, globalSession, session, components, transaction, modifiedValues, parameters, confMessage } = await processSubscribeData(
				device,
				action,
				actionSpec,
				isPayloadValid.messagingPolicy
			);
			// it is better to modify before processing msg topic qwerty
			if (isPayloadValid.messagingPolicy && !isPayloadValid.messagingPolicy.isTopicUnique && isPayloadValid.messagingPolicy.payloadCentricTopic) {
				actionSpec.topic = fillPayloadTemplateValues(isPayloadValid.messagingPolicy.payloadCentricTopic, data).result;
			}
			if (!actionSpec.options?.isForwardPayload) {
				return { transaction, confMessage, actionSpec };
			}
			let parsedMessage = JSON.parse(message);
			//! Make sure the transaction should be present always. Else the device state wont get updated.
			const modPayload = parsedMessage;
			const desiredModPayload: Record<string, any> = {};
			if (transaction) {
				Object.keys(modifiedValues).map((key) => {
					if (transaction?.componentIds && transaction?.componentIds?.includes(modifiedValues[key])) {
						desiredModPayload[modifiedValues[key]] = parameters;
					}
				});
				const desiredPayload: any = {
					state: {
						desired: {
							payload: desiredModPayload,
							shadowMismatchCount: 0,
						},
					},
				};
				updateThingShadow(device.id, desiredPayload);
			}
			const publishResponse = await publishMessage(actionSpec.topic, modPayload, actionSpec.options);
			
			let modTransaction = {
				...transaction,
				Action: {
					...transaction?.Action,
					metadata: undefined
				},
				Components: undefined,
				Device: undefined,
				MessagingPolicy: undefined,
				QOS: undefined,
				Sessions: undefined,
			}
			return { modTransaction, publishResponse: { status: true, payload: modPayload, ...publishResponse }, actionSpec };
		} else {
			serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
			if (device.ConnectionPolicy?.connectionString)
				getDeviceLogger(device.ConnectionPolicy?.connectionString).error(
					`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`
				);
			throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
		}
	} catch (err) {
		serverLogger.error(`Error occured while creating the MQTT Action for ${device.id} : ${err}`);
		if (device.ConnectionPolicy?.connectionString)
			getDeviceLogger(device.ConnectionPolicy?.connectionString).error(
				`Error occured while creating the MQTT Action for ${device.id} : ${err}`
			);
		throw err;
	}
};
