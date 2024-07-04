import { Action, CommunicationPolicy, Device } from "../../../core/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, isValidMessage, processSubscribeData } from ".";
import { findWebsocketClient, sendWEBSOCKETMessage } from "../../websockets";

import { handleCacheData } from "../../../core/caching/mw-cache";
import { serverLogger } from "../../../core/utils/logger/serverLogger";
import { ComponentRelation, ConnectionPolicyRelation, ItemRelation, MessagingPolicyRelation, srvcDeviceReadByIdType } from "../../../core/services";
import { sendAndAwaitForResponseFromSingleProcess } from "../../../..";
import { getDeviceLogger } from "../../../core/utils/logger/deviceLogger";
import { ServerError, handleError } from "../../../core/utils/errors/errorHandler";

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
			serverLogger.error(`Invalid Payload, Review the Request Body.`);
			if (device) getDeviceLogger(device)?.error(`Invalid Payload, Review the Request Body.`);
			throw new ServerError(`Invalid Payload, Review the Request Body.`);
		}
	} catch (err: any) {
		let deviceLogger = getDeviceLogger(device);
		handleError({ err, metadata: { deviceId: device.id, actionSpec: actionSpec }, shouldThrow: true, isFatal: false, deviceLogger: deviceLogger })
	}
};
