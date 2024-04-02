import {
	Action,
	CommunicationPolicy,
	Component,
	ConnectionPolicy,
	Device,
	Item,
	MessagingPolicy,
} from "../../../data/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, isValidMessage, processSubscribeData } from ".";
import { findWebsocketClient, sendWEBSOCKETMessage } from "../../websockets";

import { serverLogger } from "../../../middleware/logger/serverLogger";

export const handleWEBSOCKETAction = async (
	device: Device & {
		Item: Item,
		Components?: Component[];
		ConnectionPolicy?: ConnectionPolicy | null;
		CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicy[] };
	},
	actionSpec: ActionSpec,
	action: Action
) => {
	try {
		const isPayloadValid: PayloadValidation = await isValidMessage(device, {
			topic: actionSpec.topicTemplate,
			payload: actionSpec.payload,
		});
		if (isPayloadValid.status) {
			const wsClient = findWebsocketClient(device);
			const { message, globalSession, session, components, transaction } = await processSubscribeData(
				device,
				action,
				actionSpec,
				isPayloadValid.messagingPolicy
			);
			const publishResponse = await sendWEBSOCKETMessage(wsClient.ws, message, device);
			return { transaction, publishResponse, actionSpec };
		} else {
			serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
			throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
		}
	} catch (err) {
		serverLogger.error(err);
		throw err;
	}
};