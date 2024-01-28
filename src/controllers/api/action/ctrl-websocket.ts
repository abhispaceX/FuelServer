import {
	Action,
	CommunicationPolicy,
	Component,
	ConnectionPolicy,
	Device,
	MessagingPolicy,
	Prisma,
	Session,
} from "../../../data/prisma/generated/mongoClient";
import { ActionSpec, PayloadValidation, isValidMessage, processSubscribeData } from ".";
import { findWebsocketClient, sendWEBSOCKETMessage } from "../../websockets";

import { serverLogger } from "../../../middleware/logger/serverLogger";
import { srvcTransactionCreate } from "../../../data/services";

export const handleWEBSOCKETAction = async (
	device: Device & {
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
			let componentList: string[] = [];
			if (false) {
				// actionSpec.componentId && typeof actionSpec.componentId === "string" //! Change this component later.
				// componentList = [actionSpec.componentId];
			} else if (device.Components && device.Components.length > 0) {
				componentList = device?.Components?.map((e) => {
					return e.id;
				});
			}
			
			const wsClient = findWebsocketClient(device);
			const { message, globalSession, session, components } = await processSubscribeData(
				device,
				action,
				actionSpec,
				isPayloadValid.messagingPolicy
			);
			const publishResponse = await sendWEBSOCKETMessage(wsClient.ws, message, device);
			const { transactions } = await createWEBSOCKETTransaction(
				action.id,
				actionSpec.topic,
				actionSpec.payload,
				isPayloadValid.messagingPolicy.id,
				componentList,
				device.id,
				actionSpec.options?.qos || 1,
				session,
				globalSession
			);
			return { transactions, publishResponse, actionSpec };
		} else {
			serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
			throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
		}
	} catch (err) {
		throw err;
	}
};

const createWEBSOCKETTransaction = async (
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
