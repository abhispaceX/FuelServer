import { Action, Component, ConnectionPolicy, Device } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, isValidMessage, processSubscribeData } from ".";
import { getThingShadow, publishMessage, updateThingShadow } from "../../mqtt/ctrl-iot-shadow";

import { serverLogger } from "../../../middleware/logger/serverLogger";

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
            const { message, globalSession, session, components, transaction } = await processSubscribeData(
				device,
				action,
				actionSpec,
				isPayloadValid.messagingPolicy
			);
            let parsedMessage = JSON.parse(message);
			const modPayload = { transactionId: transaction.id, payload: parsedMessage };
			const desiredPayload: any = {
				state: {
					desired: {
						...modPayload,
					},
				},
			};
			updateThingShadow(device.id, {state: {desired: undefined}});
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