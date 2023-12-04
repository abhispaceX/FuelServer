import * as ocppController from "../../controllers/ocpp/messageHandler";
import * as shadowController from "../../controllers/mqtt/ctr-iot-shadow";

import { $Enums, Action, Asset, Device, MessagingPolicy, Parameter } from "../../data/prisma/generated/mongoClient";
import { NextFunction, Request, Response } from "express";
import { listThingGroups, listThingsInThingGroup } from "../mqtt/ctr-iot-thing";

import { SERVER_INIT_ACTIONS } from "../../controllers/ocpp/ocpp";
import { getOcppClients } from "../../controllers/ocpp/index";
import { mongo } from "../../data/prisma";

export async function isValidMessage(
	device: Device,
	message: { topicName: string; payload: Record<string, any> }
): Promise<{ messagingPolicy: MessagingPolicy; payload: Record<string, any>; parameters: Parameter[] }> {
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
		});
		if (messagingPolicy) {
			let keys = Object.keys(message.payload);
			let parameters = await mongo.parameter.findMany({
				where: {
					id: {
						in: messagingPolicy?.parameterIds,
					},
					name: {
						in: keys,
					},
				},
			});
			for (let parameter of parameters || []) {
				if (
					!(
						(parameter.type === "STRING" && typeof message.payload[parameter.name] === "string") ||
						(parameter.type === "BOOLEAN" && typeof message.payload[parameter.name] === "boolean") ||
						(parameter.type === "FLOAT" && typeof message.payload[parameter.name] === "number" && message.payload[parameter.name] % 1 !== 0) ||
						(parameter.type === "INTEGER" && typeof message.payload[parameter.name] !== "number" && message.payload[parameter.name] % 1 === 0) ||
						(parameter.type === "JSON" && typeof message.payload[parameter.name] !== "object") ||
						(parameter.type === "ENUM" && (parameter.value as Record<string, any>).values.includes(message.payload[parameter.name])) ||
						(parameter.type === "FLOAT_RANGE" &&
							typeof message.payload[parameter.name] === "number" &&
							message.payload[parameter.name] % 1 !== 0 &&
							(parameter.value as Record<string, any>).minimumValue <= message.payload[parameter.name] &&
							(parameter.value as Record<string, any>).maximumValue >= message.payload[parameter.name]) ||
						(parameter.type === "INTEGER_RANGE" &&
							typeof message.payload[parameter.name] === "number" &&
							message.payload[parameter.name] % 1 !== 0 &&
							(parameter.value as Record<string, any>).minimumValue <= message.payload[parameter.name] &&
							(parameter.value as Record<string, any>).maximumValue >= message.payload[parameter.name]) ||
						(parameter.type === "STRING_ARRAY" &&
							Array.isArray(message.payload[parameter.name]) &&
							message.payload[parameter.name].every((e: any): e is string => typeof e === "string"))
					)
				) {
					throw new Error(
						`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${
							parameter.type
						}.\nParameter Value: ${JSON.stringify(parameter.value, null, 2)}.`
					);
				}
			}
			return { messagingPolicy: messagingPolicy, payload: message.payload, parameters: parameters };
		} else {
			throw new Error(
				`No messaging policy was found for Topic Name: ${message.topicName} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`
			);
		}
	} catch (err: any) {
		throw new Error(err);
	}
}

export async function retrieveActionContextData(req: Request) {
	let assets: any, devices: any, connectionPolicies: any;
	if (req.body.deviceIds.length > 0) {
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
		assets = [];
		for (let device of devices) {
			for (let asset of device.Assets) {
				assets.push(asset);
			}
		}
		connectionPolicies = devices.map((e: any) => {
			return e.ConnectionPolicy;
		});
		return { assets, connectionPolicies, devices };
	} else if (req.body.assetIds.length > 0) {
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
		let devices: any = [];
		for (let asset of assets) {
			if (!deviceIds.includes(asset.Device.id)) {
				deviceIds.push(asset.Device.id);
				devices.push(asset.Device);
			}
		}
		connectionPolicies = assets.map((e: any) => {
			return e.Device.ConnectionPolicy;
		});
		return { assets, connectionPolicies, devices };
	} else if (req.body.groupTopic) {
		let { thingGroups } = await listThingGroups({ maxResults: 250 });
		if (thingGroups) {
			let assets: string[] = [];
			let thingGroup = thingGroups.find((e: any) => {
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
					assets = [];
					for (let device of devices) {
						for (let asset of device.Assets) {
							assets.push(asset);
						}
					}
					connectionPolicies = devices.map((e: any) => {
						return e.ConnectionPolicy;
					});
				}
			} else {
				throw new Error("ThingGroupName is Invalid");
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

type CreateManyActionsRequest = {
	actions: {
		deviceIds?: string[];
		assetIds?: string[];
		topic?: string;
		groupTopic?: string[];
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
	}[];
};

export async function handleActionRouting(req: Request, res: Response, next: NextFunction) {
	try {
		let { assets, connectionPolicies, devices } = await retrieveActionContextData(req);
		if (assets && devices && connectionPolicies && req.body.payload && (req.body.isUserGenerated || req.body.isAutomated)) {
			let assetIds: string[] = [];
			assets.forEach((asset: any) => {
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
				let isPayloadValid: any = {};
				for (let i = 0; i < devices.length; i++) {
					isPayloadValid = await isValidMessage(devices[i], { topicName: "mqtt/group/{groupName}", payload: req.body.payload });
					devices[i].messagingPolicyId = isPayloadValid.messagingPolicy.id;
				}
				payload = { execution: req.body.payload };
				let publish = await shadowController.publishMessage(
					action,
					req.body.topic,
					payload,
					isPayloadValid.messagingPolicy.id,
					req.body.options,
					req.body.groupTopic,
					req.body.assetIds,
					assetIds,
					devices,
					assets
				);
				res.status(200).json({
					message: `Command for topic: ${req.body.topic} Successfully Published`,
					data: publish,
				});
			} else {
				let publish;
				for (let device of devices) {
					let communicationType = device.ConnectionPolicy.communicationType;
					let isPayloadValid: any = {};
					if (communicationType === "MQTT" && req.body.topic !== "RemoteStopTransaction") {
						let payload: { assetId?: string; execution: Record<string, any> } = { execution: {} };
						if (req.body.deviceIds.length > 0) {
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
						if (req.body.assetIds.length > 0) {
							if (req.body.assetIds && typeof req.body.assetIds[0] == "object") {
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
							} else if (req.body.assetIds && typeof req.body.assetIds[0] == "string") {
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
							if (req.body.deviceIds.length > 0) {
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
								let ocppClients = getOcppClients();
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
										let ocppClients = getOcppClients();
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
