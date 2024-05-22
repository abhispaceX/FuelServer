import { Action, CommunicationPolicy, Device } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, isValidMessage, processSubscribeData } from ".";
import { findWebsocketClient, sendWEBSOCKETMessage } from "../../websockets";
import { sendAndAwaitForResponseFromSingleProcess } from "../../../server";

import { handleCacheData } from "../../../data/caching/mw-cache";
import { getDeviceLogger, serverLogger } from "../../../middleware/logger/serverLogger";
import { ComponentRelation, ConnectionPolicyRelation, ItemRelation, MessagingPolicyRelation } from "../../../data/services";

export const handleWEBSOCKETAction = async (
	device: Device & {
		Item: ItemRelation;
		Components?: ComponentRelation[];
		ConnectionPolicy?: ConnectionPolicyRelation | null;
		CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicyRelation[] };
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
			const { message, globalSession, session, components, transaction, confMessage } = await processSubscribeData(
				device,
				action,
				actionSpec,
				isPayloadValid.messagingPolicy
			);
			if (!actionSpec.options?.isForwardPayload) {
				return { transaction, confMessage, actionSpec };
			}
			const wsClient = findWebsocketClient(device);
			let publishResponse: any;
			if (!wsClient) {
				let deviceConnection = await handleCacheData("Read", [
					{
						key: "connectionPolicy_" + device.ConnectionPolicy!.connectionString,
					},
				]);
				if (!(deviceConnection && deviceConnection[0]?.processID)) {
					return {
						transaction,
						publishResponse: { payload: "No Device was found connected to the WebSocket.", status: false },
						actionSpec,
					};
				}
				publishResponse = await sendAndAwaitForResponseFromSingleProcess(
					{
						message,
						device,
					},
					deviceConnection[0].processID
				);
				if (publishResponse.message.status === "success") {
					return { transaction, publishResponse: { payload: publishResponse.message.response, status: true }, actionSpec };
				} else {
					return { transaction, publishResponse: { payload: "Failed", status: false }, actionSpec };
				}
			} else {
				publishResponse = await sendWEBSOCKETMessage(wsClient.ws, message, device);
				return { transaction, publishResponse, actionSpec };
			}
		} else {
			serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
			if(device.ConnectionPolicy?.connectionString) getDeviceLogger(device.ConnectionPolicy.connectionString).error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
			throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
		}
	} catch (err) {
		serverLogger.error(err);
		if(device.ConnectionPolicy?.connectionString) getDeviceLogger(device.ConnectionPolicy.connectionString).error(err);
		throw err;
	}
};
