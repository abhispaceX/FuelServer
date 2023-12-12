import * as ocppController from "../../controllers/ocpp/messageHandler";
import * as shadowController from "../../controllers/mqtt/ctr-iot-shadow";

import { $Enums, Action, Asset, ConnectionPolicy, Device, MessagingPolicy, Parameter, MessagingParameter } from "../../data/prisma/generated/mongoClient";
import { NextFunction, Request, Response } from "express";
import { listThingGroups, listThingsInThingGroup } from "../mqtt/ctr-iot-thing";

import { SERVER_INIT_ACTIONS } from "../../controllers/ocpp/ocpp";
import { getWebsocketClients } from "../websockets";
import { mongo } from "../../data/prisma";

/**
 * Checks whether the payload format matches its respective Device's messaging policy parameters.
 *
 * @function
 * @name isValidMessage
 * @param {Device} device - The device object.
 * @param { topicName: string; payload: Record<string, any> } message - message - The message to be validated, including the topic name and payload.
 * @returns {Promise<{ messagingPolicy: (MessagingPolicy & {Parameters?: Parameter[]}); payload: Record<string, any>; parameters: Parameter[] }>} - A promise that resolves to an object containing messaging policy, payload, and parameters if the message is valid.
 *
 * @throws {Error} Throws an error with a descriptive message in case of validation failure.
 *   The error message indicates the invalid parameter, expected rules, and received value.
 *   Example: `Error: Invalid Parameter Value sent! Parameter Name: paramName. Expected parameter rules: Parameter Type: STRING. Parameter Value: "receivedValue".`
 *
 */

export async function isValidMessage(
	device: Device,
	message: { topicName: string; payload: Record<string, any> }
): Promise<{ messagingPolicy: MessagingPolicy & { Parameters?: Parameter[] }; payload: Record<string, any>; messagingParameters: MessagingParameter[] }> {
	try {
		let freshDevice = await mongo.device.findUnique({
			where: {
				id: device.id,
			},
			include: {
				ConnectionPolicy: true,
			},
		});
		let messagingPolicy = await mongo.messagingPolicy.findFirst({
			where: {
				OR: [
					{
						bootMessageId: freshDevice?.ConnectionPolicy?.communicationPolicyId,
					},
					{
						customMessageId: freshDevice?.ConnectionPolicy?.communicationPolicyId,
					},
					{
						statusValidateMessageId: freshDevice?.ConnectionPolicy?.communicationPolicyId,
					},
					{
						bootMessageId: freshDevice?.ConnectionPolicy?.communicationPolicyId,
					},
				],
				topic: message.topicName,
			},
			include: {
				MessagingParameters: {
					include: {
						Parameter: true,
					}
				},
			},
		});
		if (messagingPolicy) {
			let messagingParameters = messagingPolicy?.MessagingParameters;
			for (let messagingParameter of messagingParameters || []) {
				if (
					!(
						(messagingParameter.Parameter.type === "STRING" && typeof message.payload[messagingParameter.Parameter.name] === "string") ||
						(messagingParameter.Parameter.type === "BOOLEAN" && typeof message.payload[messagingParameter.Parameter.name] === "boolean") ||
						(messagingParameter.Parameter.type === "FLOAT" &&
							typeof message.payload[messagingParameter.Parameter.name] === "number" &&
							message.payload[messagingParameter.Parameter.name] % 1 !== 0) ||
						(messagingParameter.Parameter.type === "INTEGER" &&
							typeof message.payload[messagingParameter.Parameter.name] !== "number" &&
							message.payload[messagingParameter.Parameter.name] % 1 === 0) ||
						(messagingParameter.Parameter.type === "JSON" && typeof message.payload[messagingParameter.Parameter.name] !== "object") ||
						(messagingParameter.Parameter.type === "ENUM" && (messagingParameter.Parameter.value as Record<string, any>).values.includes(message.payload[messagingParameter.Parameter.name])) ||
						(messagingParameter.Parameter.type === "FLOAT_RANGE" &&
							typeof message.payload[messagingParameter.Parameter.name] === "number" &&
							message.payload[messagingParameter.Parameter.name] % 1 !== 0 &&
							(messagingParameter.Parameter.value as Record<string, any>).minimumValue <= message.payload[messagingParameter.Parameter.name] &&
							(messagingParameter.Parameter.value as Record<string, any>).maximumValue >= message.payload[messagingParameter.Parameter.name]) ||
						(messagingParameter.Parameter.type === "INTEGER_RANGE" &&
							typeof message.payload[messagingParameter.Parameter.name] === "number" &&
							message.payload[messagingParameter.Parameter.name] % 1 !== 0 &&
							(messagingParameter.Parameter.value as Record<string, any>).minimumValue <= message.payload[messagingParameter.Parameter.name] &&
							(messagingParameter.Parameter.value as Record<string, any>).maximumValue >= message.payload[messagingParameter.Parameter.name]) ||
						(messagingParameter.Parameter.type === "STRING_ARRAY" &&
							Array.isArray(message.payload[messagingParameter.Parameter.name]) &&
							message.payload[messagingParameter.Parameter.name].every((e: any): e is string => typeof e === "string"))
					)
				) {
					throw new Error(
						`Invalid Parameter Value sent! Parameter Name:${messagingParameter.Parameter.name}. Expected parameter rules:\nParameter Type: ${
							messagingParameter.Parameter.type
						}.\nParameter Value: ${JSON.stringify(messagingParameter.Parameter.value, null, 2)}.`
					);
				}
			}
			return { messagingPolicy: messagingPolicy, payload: message.payload, messagingParameters: messagingParameters };
		} else {
			throw new Error(
				`No messaging policy was found for Topic Name: ${message.topicName} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`
			);
		}
	} catch (err: any) {
		throw new Error(err);
	}
}

/**
 * Retrieves context data for performing an action based on the provided request.
 *
 * @async
 * @function
 * @name retrieveActionContextData
 * @param {Request} req - The request object containing information about the devices, assets, or group topic.
 * @returns {Promise<{ assets: (Asset & { Device?: Device })[]; connectionPolicies: ConnectionPolicy[]; devices: (Device & { Assets?: Asset[] } & { ConnectionPolicy?: ConnectionPolicy | null })[] }>} - A promise that resolves to an object containing assets, connection policies, and devices relevant to the action.
 * @throws {Error} Throws an error with a descriptive message in case of invalid request structures or unavailable data.
 *   Example: `Error: Request Body Invalid Structure, please add Asset or Device Ids, to create an Action.`
 *   Example: `Error: Thing Groups Not Available.`
 *   Example: `Error: Thing Group Name is Invalid.`
 */
export async function retrieveActionContextData(req: Request) {
	let assets: (Asset & { Device?: Device & { Assets?: Asset[] } & { ConnectionPolicy?: ConnectionPolicy | null } })[] = [],
		devices: (Device & { Assets?: Asset[] } & { ConnectionPolicy?: ConnectionPolicy | null })[] = [],
		connectionPolicies: (ConnectionPolicy | null | undefined)[] = [];
	if (req.body.deviceIds && req.body.deviceIds.length > 0) {
		let deviceIds = req.body.deviceIds;
		if (typeof req.body.deviceIds[0] == "object") {
			deviceIds = Object.keys(req.body.deviceIds[0]);
		}
		devices = await mongo.device.findMany({
			where: { id: { in: deviceIds } },
			include: {
				Assets: true,
				ConnectionPolicy: true,
			},
		});
		for (let device of devices) {
			if (device.Assets) {
				for (let asset of device.Assets) {
					assets.push(asset);
				}
			}
		}
		connectionPolicies = devices.map((e) => {
			return e.ConnectionPolicy;
		});
		return { assets, connectionPolicies, devices };
	} else if (req.body.assetIds && req.body.assetIds.length > 0) {
		let assetIds = req.body.assetIds;
		if (typeof req.body.assetIds[0] == "object") {
			assetIds = Object.keys(req.body.assetIds[0]);
		}
		assets = await mongo.asset.findMany({
			where: { id: { in: assetIds } },
			include: {
				Device: {
					include: {
						Assets: true,
						ConnectionPolicy: true,
					},
				},
			},
		});
		let deviceIds: string[] = [];
		devices = [];
		for (let asset of assets) {
			if (asset?.Device?.id && !deviceIds.includes(asset?.Device?.id)) {
				deviceIds.push(asset?.Device?.id);
				devices.push(asset?.Device);
			}
		}
		connectionPolicies = assets.map((e) => {
			if (e.Device?.ConnectionPolicy) {
				return e.Device.ConnectionPolicy;
			}
		});
		return { assets, connectionPolicies, devices };
	} else if (req.body.groupTopic) {
		let { thingGroups } = await listThingGroups({ maxResults: 250 });
		if (thingGroups) {
			let thingGroup = thingGroups.find((e) => {
				return e.groupName === req.body.groupTopic;
			});
			if (thingGroup) {
				let { things } = await listThingsInThingGroup(req.body.groupTopic, 250);
				if (things) {
					devices = await mongo.device.findMany({
						where: { id: { in: things } },
						include: {
							Assets: true,
							ConnectionPolicy: true,
						},
					});
					for (let device of devices) {
						if (device.Assets) {
							for (let asset of device.Assets) {
								assets.push(asset);
							}
						}
					}
					connectionPolicies = devices.map((e) => {
						return e.ConnectionPolicy;
					});
				}
			} else {
				throw new Error("Thing Group Name is Invalid");
			}
			return { assets, connectionPolicies, devices };
		} else {
			throw new Error("Thing Groups Not Available.");
		}
	} else {
		throw new Error("Request Body Invalid Structure, please add Asset or Device Ids, to create an Action.");
	}
}

type CreateActionRequest = {
	deviceIds?: string[];
	assetIds?: string[];
	topic?: string;
	groupTopic?: string;
	payload: Record<string, any>;
	actionType?: $Enums.ActionType;
	options?: {
		qos?: number;
		retain?: boolean;
		userProperties?: string;
		contentType?: string;
		responseTopic?: string;
		correlationData?: string;
		messageExpiry?: number;
	};
	isUserGenerated?: Boolean;
	isAutomated?: Boolean;
};

/**
 * Creates action and handles routing and processing according to its communication policy.
 *
 * @async
 * @function
 * @name handleActionRouting
 * @param {Request} req - The request object containing information about the devices, assets, or group topic.
 * @param {Response} res - The response object to send back to the client.
 * @param {NextFunction} next - The next middleware function in the request-response cycle.
 * @returns {Promise<void>} - A promise that resolves once the action routing and processing are completed.
 * @throws {Error} Throws an error with a descriptive message in case of failures during action routing or processing.
 *   Example: `Error: Request Body Invalid Structure, please add Asset or Device Ids, to create an Action.`
 *   Example: `Error: Thing Groups Not Available.`
 *   Example: `Error: ThingGroupName is Invalid.`
 *   Example: `Error: Ocpp Action sent is invalid`
 *   Example: `Error: Device sent is invalid!`
 */
export async function handleActionRouting(req: Request, res: Response, next: NextFunction) {
	try {
		let { assets, connectionPolicies, devices } = await retrieveActionContextData(req);
		if (
			assets &&
			devices &&
			connectionPolicies &&
			(req.body.payload ||
				(req.body.deviceIds && typeof req.body.deviceIds[0] == "object") ||
				(req.body.assetIds && typeof req.body.assetIds[0] == "object")) &&
			(req.body.isUserGenerated || req.body.isAutomated)
		) {
			let assetIds: string[] = [];
			assets.forEach((asset: Asset & { Device?: Device }) => {
				assetIds.push(asset.id);
			});
			let action: Action | null | undefined;
			if (req.body.topic !== "RemoteStopTransaction") {
				action = await mongo.action.create({
					data: {
						assetIds: assetIds,
						isValid: false,
						isAutomated: req.body.isAutomated || null,
						isUserGenerated: req.body.isUserGenerated || null,
						status: true,
						actionType: req.body.actionType || "COMMAND",
					},
				});
			}
			if (req.body.groupTopic && req.body.topic !== "RemoteStopTransaction") {
				req.body.topic = `mqtt/group/${req.body.groupTopic}`;
				let payload: { assetId?: string; execution: Record<string, any> };
				let isPayloadValid: {
					messagingPolicy: MessagingPolicy & { Parameters?: Parameter[] };
					payload: Record<string, any>;
					messagingParameters: MessagingParameter[];
				};
				let groupDevices: (Device & { Assets?: Asset[] } & { ConnectionPolicy?: ConnectionPolicy | null } & {
					messagingPolicyId?: string;
				})[] = [];
				for (let i = 0; i < devices.length; i++) {
					isPayloadValid = await isValidMessage(devices[i], { topicName: "mqtt/group/{groupName}", payload: req.body.payload });
					groupDevices.push(devices[i]);
					groupDevices[i].messagingPolicyId = isPayloadValid.messagingPolicy.id;
				}
				payload = { execution: req.body.payload };
				let publish = await shadowController.publishMessage(
					action,
					req.body.topic,
					payload,
					undefined,
					req.body.options,
					req.body.groupTopic,
					req.body.assetIds,
					assetIds,
					groupDevices,
					assets
				);
				res.status(200).json({
					message: `Command for topic: ${req.body.topic} Successfully Published`,
					data: publish,
				});
			} else {
				let publish;
				for (let device of devices) {
					let communicationType = device?.ConnectionPolicy?.communicationType;
					let isPayloadValid: {
						messagingPolicy: MessagingPolicy & { Parameters?: Parameter[] };
						payload: Record<string, any>;
						messagingParameters: MessagingParameter[];
					};
					if (communicationType === "MQTT" && req.body.topic !== "RemoteStopTransaction") {
						let payload: { assetId?: string; execution: Record<string, any> } = { execution: {} };
						if (req.body.deviceIds && req.body.deviceIds.length > 0) {
							if (typeof req.body.deviceIds[0] == "object") {
								isPayloadValid = await isValidMessage(device, {
									topicName: "mqtt/device/{deviceId}",
									payload: req.body.deviceIds[0][device.id],
								});
								req.body.topic = `mqtt/device/${device.id}`;
								payload = { execution: req.body.deviceIds[0][device.id] };
								req.body.assetIds = [];
							} else if (typeof req.body.deviceIds[0] == "string") {
								req.body.topic = `mqtt/device/${device.id}`;
								isPayloadValid = await isValidMessage(device, { topicName: "mqtt/device/{deviceId}", payload: req.body.payload });
								payload = { execution: req.body.payload };
								req.body.assetIds = [];
							} else {
								throw new Error("Invalid format of device field");
							}
							publish = await shadowController.publishMessage(
								action,
								req.body.topic,
								payload,
								isPayloadValid.messagingPolicy.id,
								req.body.options,
								undefined,
								req.body.assetIds,
								assetIds,
								[device],
								assets
							);
						}
						if (req.body.assetIds && req.body.assetIds.length > 0) {
							if (req.body.assetIds && typeof req.body.assetIds[0] == "object" && device.Assets) {
								for (let asset of device.Assets) {
									if (assetIds.includes(asset.id)) {
										isPayloadValid = await isValidMessage(device, {
											topicName: "mqtt/device/{deviceId}/{assetId}",
											payload: req.body.assetIds[0][asset.id],
										});
										req.body.topic = `mqtt/device/${device.id}/${asset.id}`;
										payload = { assetId: asset.id, execution: req.body.assetIds[0][asset.id] };
										publish = await shadowController.publishMessage(
											action,
											req.body.topic,
											payload,
											isPayloadValid.messagingPolicy.id,
											req.body.options,
											undefined,
											req.body.assetIds,
											assetIds,
											undefined,
											assets
										);
									}
								}
							} else if (req.body.assetIds && typeof req.body.assetIds[0] == "string" && device.Assets) {
								for (let asset of device.Assets) {
									if (assetIds.includes(asset.id)) {
										isPayloadValid = await isValidMessage(device, {
											topicName: "mqtt/device/{deviceId}/{assetId}",
											payload: req.body.payload,
										});
										req.body.topic = `mqtt/device/${device.id}/${asset.id}`;
										payload = { assetId: asset.id, execution: req.body.payload };
										publish = await shadowController.publishMessage(
											action,
											req.body.topic,
											payload,
											isPayloadValid.messagingPolicy.id,
											req.body.options,
											undefined,
											req.body.assetIds,
											assetIds,
											undefined,
											assets
										);
									}
								}
							}
						}
					}
					if (communicationType === "OCPP") {
						let ocppAction: string | undefined = SERVER_INIT_ACTIONS.find((e: string) => {
							return (req.body.topic ? req.body.topic : req.body.deviceIds[0][device.id].topicName).toUpperCase() === e.toUpperCase();
						});
						if (ocppAction && device) {
							let payload;
							if (req.body.deviceIds && req.body.deviceIds.length > 0) {
								if (!req.body.topic) {
									payload = req.body.deviceIds[0][device.id].payload;
								} else if (typeof req.body.deviceIds[0] == "object") {
									payload = req.body.deviceIds[0][device.id];
								} else {
									payload = req.body.payload;
								}
								if (ocppAction === "RemoteStopTransaction") {
									action = await mongo.action.findFirst({
										where: {
											createdAt: new Date(payload.transactionId),
										},
									});
								}
								let message: [number, string | null, string, Record<string, any>] = [2, null, ocppAction, payload];
								let ocppClients = getWebsocketClients();
								if (action) {
									ocppController.messageHandler(device, message, ocppClients, null, true, true, undefined, action);
								}
							} else {
								for (let asset of device.Assets as Asset[]) {
									if (assetIds.includes(asset.id)) {
										if (typeof req.body.assetIds[0] == "object") {
											payload = {
												...req.body.assetIds[0][asset.id],
												connectorId: (asset.metadata as Record<string, any>).connectorNumber,
											};
										} else {
											payload = { ...req.body.payload, connectorId: (asset.metadata as Record<string, any>).connectorNumber };
										}
										let message: [number, string | null, string, Record<string, any>] = [2, null, ocppAction, req.body.payload];
										let ocppClients = getWebsocketClients();
										if (action) {
											ocppController.messageHandler(device, message, ocppClients, null, true, true, undefined, action);
										}
									}
								}
							}
						} else {
							throw new Error(ocppAction ? "Ocpp Action sent is invalid" : "Device sent is invalid!");
						}
					}
				}
				res.status(200).json({
					message: `Command for topic: ${req.body.topic} Successfully Published`, //! Change when topic is not sent scenario
					data: publish,
				});
			}
		}
	} catch (err: any) {
		res.status(400).json({ error: err, data: false });
	}
}
