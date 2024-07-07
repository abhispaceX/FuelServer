import { Action, Device } from "../../../core/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, fillPayloadTemplateValues, isValidMessage, processSubscribeData } from ".";

import { serverLogger } from "../../../core/utils/logger/serverLogger";
import { ComponentRelation, ConnectionPolicyRelation, ItemRelation } from "../../../core/services";
import { getDeviceLogger } from "../../../core/utils/logger/deviceLogger";
import { ServerError, handleError } from "../../../core/utils/errors/errorHandler";

export const handleBLEMESHAction = async (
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
			return { message, transaction, confMessage, actionSpec };
		} else {
			serverLogger.error(`Invalid Payload, Review the Request Body.`);
			if (device.ConnectionPolicy?.connectionString)
				getDeviceLogger(device)?.error(
					`Invalid Payload, Review the Request Body.`
				);
			throw new ServerError(`Invalid Payload, Review the Request Body.`);
		}
	} catch (err) {
		serverLogger.error(`Error occured while creating the BLEMESH Action for ${device.id} : ${err}`);
		if (device.ConnectionPolicy?.connectionString)
			getDeviceLogger(device)?.error(
				`Error occured while creating the BLEMESH Action for ${device.id} : ${err}`
			);

		throw err;
	}
};
