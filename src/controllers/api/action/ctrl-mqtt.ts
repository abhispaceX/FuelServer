import { Action, Component, ConnectionPolicy, Device, Item } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, isValidMessage, processSubscribeData } from ".";
import { getThingShadow, publishMessage, updateThingShadow } from "../../mqtt/ctrl-iot-shadow";

import { serverLogger } from "../../../middleware/logger/serverLogger";

export const handleMQTTAction = async (
	device: Device & { Components?: Component[]; ConnectionPolicy?: ConnectionPolicy | null; Item: Item },
	actionSpec: ActionSpec,
	action: Action
) => {
	try {
		const isPayloadValid: PayloadValidation = await isValidMessage(device, {
			topic: actionSpec.topicTemplate,
			payload: actionSpec.payload,
		});
		if (isPayloadValid.status) {
            const { message, globalSession, session, components, transaction, modifiedValues, parameters } = await processSubscribeData(
				device,
				action,
				actionSpec,
				isPayloadValid.messagingPolicy
			);
            let parsedMessage = JSON.parse(message);
			//! Make sure the transaction should be present always. Else the code will throw an error.
			const modPayload = { transactionId: transaction!.id, actionType: actionSpec.actionType, payload: parsedMessage[1].payload};
			const desiredModPayload: Record<string, any> = {}
			Object.keys(modifiedValues).map((key) => {
				if(transaction!.componentIds.includes(modifiedValues[key])){
					desiredModPayload[modifiedValues[key]] = parameters
				}
			})
			const desiredPayload: any = {
				state: {
					desired: {
						payload: desiredModPayload,
						shadowMismatchCount: 0 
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