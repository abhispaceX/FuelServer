import * as ocppController from "../../controllers/ocpp/messageHandler";
import * as shadowController from "../../controllers/mqtt/ctr-iot-shadow";

import { NextFunction, Request, Response } from "express";
import { listThingGroups, listThingsInThingGroup } from "../mqtt/ctr-iot-thing";

import { $Enums } from "../../data/prisma/generated/mongoClient";
import { VALID_ACTIONS } from "../../controllers/ocpp/ocpp";
import { getOcppClients } from "../../controllers/ocpp/index";
import { mongo } from "../../data/prisma";

export async function retrieveActionContextData(req: Request) {
	let assets: any, devices: any, connectionPolicies: any;
	if (req.body.deviceIds.length > 0) {
		devices = await mongo.device.findMany({
			where: { id: { in: req.body.deviceIds } },
			include: {
				Assets: true,
				ConnectionPolicy: true,
			},
		});
		assets = devices.map((e:any) => {
			return e.Assets;
		});
		connectionPolicies = devices.map((e:any) => {
			return e.ConnectionPolicy;
		});
		return { assets, connectionPolicies, devices };
	} else if (req.body.assetIds.length > 0) {
		assets = await mongo.asset.findMany({
			where: { id: { in: req.body.assetIds } },
			include: {
				Device: {
					include: {
						Assets: true,
						ConnectionPolicy: true,
					},
				},
			},
		});
		devices = assets.forEach((e:any) => {
			return e.Device;
		});
		connectionPolicies = assets.forEach((e:any) => {
			return e.Device.ConnectionPolicy;
		});
		return { assets, connectionPolicies, devices };
	} else if (req.body.topic) {
		let { thingGroups } = await listThingGroups({});
		if (thingGroups) {
			let assets: string[] = [];
			let thingGroup = thingGroups.find((e:any) => {
				return e.groupName === req.body.topic;
			});
			if (thingGroup) {
				let { things } = await listThingsInThingGroup(req.body.topic, 100);
				if (things) {
					devices = await mongo.device.findMany({
						where: { id: { in: things } },
						include: {
							Assets: true,
							ConnectionPolicy: true,
						},
					});
					assets = devices.map((e:any) => {
						return e.Assets;
					});
					connectionPolicies = devices.map((e:any) => {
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
	let { assets, connectionPolicies, devices } = await retrieveActionContextData(req);
	if (assets && devices && connectionPolicies && req.body.payload && (req.body.isUserGenerated || req.body.isAutomated)) {
		let assetIds = assets.map((e:any) => {
			return e.id;
		});
		let action = mongo.action.create({
			data: {
				assetIds: assetIds,
				isValid: false,
				isAutomated: req.body.isAutomated || null,
				isUserGenerated: req.body.isUserGenerated || null,
				status: true,
				actionType: req.body.actionType || "COMMAND",
			},
		});
		devices.forEach(async (device:any) => {
			let communicationType = device.ConnectionPolicy.communicationType;
			if (communicationType === "MQTT") {
				let publish = await shadowController.publishMessage(action, device, device.ConnectionPolicy.connectionString, req.body.payload, req.body.options);
				res.status(200).json({
					message: `Command for topic: ${req.body.topic} Successfully Published`,
					data: publish,
				});
			}
			if (communicationType === "OCPP" && req.body.topic) {
				let ocppAction: string | undefined = VALID_ACTIONS.find((e: string) => {
					return req.body.topic.toUpperCase() === e.toUpperCase();
				});
				if (ocppAction && device) {
					let message: [number, string | null, string, Record<string, any>] = [2, null, ocppAction, req.body.payload];
					let ocppClients = getOcppClients();
					ocppController.messageHandler(device, req.body.payload, ocppClients, null, action, req, res, next);
				} else res.status(400).send("Invalid URL, check Action and Charging Station ID");
			}
		});
	}
}
