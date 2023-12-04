"use strict";

import { Action, Asset, ConnectionPolicy, Device, Prisma } from "../../data/prisma/generated/mongoClient/index";
import { NextFunction, Request, Response } from "express";

import { logger } from "wavefuel-utils";
import { readOneDevice } from "../../data/services/srvc-device";
import { sendUISocketMessage } from "./socketCommunication";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { updateOneAction } from "../../data/services/srvc-action";

export {};
const requestHandler = require("./requestHandler");
const responseHandler = require("./responseHandler");
const { VALID_ACTIONS, SERVER_INIT_ACTIONS, MESSAGE_TYPE } = require("./ocpp");

export function messageHandler(
	device: Device & { ConnectionPolicy: ConnectionPolicy },
	message: [number, string | null, string, Record<string, any>],
	ocppClients: any[],
	wsUI: any,
	req?: Request | boolean,
	res?: Response | boolean,
	next?: NextFunction,
	Action?: Action,
) {
	try {
		const _logger: Record<string, Function> = logger.initiateLogger(device.ConnectionPolicy.connectionString);
		const ocppClient: Record<string, any> = ocppClients.find((e) => {
			return e.id.toString() === device.id.toString();
		});
		if (ocppClient) {
			let [messageType, messageId, action, payload]: [number, string | null, string, any] = message; // client to server
			//if(messageId === null)
			let isValidAction: boolean = VALID_ACTIONS.includes(action);
			let isServerAction: boolean = SERVER_INIT_ACTIONS.includes(action);
			// let payload = getPayload(station, action, request, { transactionId, meter });
			let isServerRequest: boolean = (messageType === 2 &&
				isValidAction &&
				isServerAction &&
				((req && res) || messageId === "000STATUSTRIG" || messageId === "000BOOTTRIG" || messageId === "000REMOTETRIG")) as boolean;
			let messageTypeText: string | undefined = MESSAGE_TYPE[`${messageType}`] || undefined;
			let isValidPayload: boolean = true; //validatePayload(payload, action, messageTypeText); // TODO: add validator
			let isValidRequest: boolean = isValidAction && isValidPayload;
			// handle incoming messages
			switch (messageTypeText) {
				case "CALL":
					if (isValidRequest) {
						// handle requests from the server, e.g. SetChargingProfile
						requestHandler(ocppClient.ws, device, message, isServerRequest, wsUI, _logger, Action)
							.then((resp: Record<string, any>) => {
								if (res && typeof res !== "boolean") res.status(resp.status).json({ resp });
							})
							.catch((err: any) => {
								_logger.error(err);
								if (res && typeof res !== "boolean") res.status(500).json({ err });
							});
					} else {
						sendUISocketMessage(wsUI, "Invalid Request, check the Request Logs");
						_logger.error("Invalid Request, check the Request Logs");
						if (res && typeof res !== "boolean") res.status(503).json({ status: 503, message: "Invalid Request, check the Request Logs" });
					}
					break;
				case "CALLRESULT":
					// handle responses from the server, e.g. StartTransaction
					responseHandler(ocppClient.ws, device, message, wsUI, _logger)
						.then((resp: Record<string, any>) => {
							if (res && typeof res !== "boolean") res.status(resp.status).json({ resp });
						})
						.catch((err: any) => {
							_logger.error(err);
							if (res && typeof res !== "boolean") res.status(500).json({ err });
						});
					break;
				case "CALLERROR":
					_logger.error("Error: " + message);
					break;
				//errorHandler(ws, station, message,req, res, next)
				default:
					sendUISocketMessage(wsUI, "Unknown Message Type");
					_logger.warn("Unknown Message Type");
					if (res && typeof res !== "boolean") res.status(503).json({ status: 503, message: "Unknown Message Type" });
					break;
			}
		} else {
			// if (message[2] === "RemoteStopTransaction") {
			// 	readOneDevice({
			// 		device: {
			// 			where: { id: device.id },
			// 			select: {
			// 				Assets: true,
			// 			},
			// 		},
			// 	}).then(async (cs: (Device & { Assets?: Asset[] }) | null) => {
			// 		let activeConnector = cs?.Assets?.find((e) => {
			// 			return e.id === message[3].connectorId + ""; //! Change this.
			// 		});
			// 		if (activeConnector?.activeActionId) { //! Remove remoteStop logic now.
			// 			await updateOneAction({
			// 				action: {
			// 					where: {
			// 						id: activeConnector?.activeActionId,
			// 					},
			//                     data: {
			//                         status: false,
			//                         actionType: "SESSION",
			//                         isUserGenerated: true, //"remoteStop"
			//                     }
			// 				},
			// 			});
			// 			// await User.updateOne({ activeSession: activeConnector?.activeActionId }, { $unset: { activeSession: 1 } });
			// 			if (res) res.status(202).json({ status: 202, message: "Device is offline, hence changed session status to Remote Stop" });
			// 		} else {
			// 			sendUISocketMessage(wsUI, "OCPP Client is offline, and has no Active Sessions to the associated connector");
			// 			_logger.info("OCPP Client is offline, and has no Active Sessions to the associated connector.");
			// 			if (res)
			// 				res.status(503).json({ status: 503, message: "OCPP Client is offline, and has no Active Sessions to the associated connector" });
			// 		}
			// 	});
			// } else {
			// 	sendUISocketMessage(wsUI, "OCPP Client is offline, and is not connected to the Network.");
			// 	_logger.info("OCPP Client is offline, and is not connected to the Network.");
			// 	if (res) res.status(503).json({ status: 503, message: "OCPP Client is offline, and is not connected to the Network." });
			// }
			sendUISocketMessage(wsUI, "OCPP Client is offline, and is not connected to the Network.");
			_logger.info("OCPP Client is offline, and is not connected to the Network.");
			if (res && typeof res !== "boolean") res.status(503).json({ status: 503, message: "OCPP Client is offline, and is not connected to the Network." });
		}
	} catch (err) {
		serverLogger.error({ status: 500, message: err });
		if (res && typeof res !== "boolean") res.status(500).json({ status: 500, message: err });
	}
}

function validatePayload(payload: any, action: string, messageTypeText: string) {
	switch (messageTypeText) {
		case "CALL":
			validateReqPayload(payload, action);
		case "CALLRESULT":
			validateResPayload(payload, action);
			return true;
		case "CALLERROR":
			payload = { ...payload };
			return true;
		default:
			serverLogger.error("Unknown Message Type");
	}
}

function validateReqPayload(payload: any, action: string) {
	let _pl = JSON.parse(payload);
	switch (action) {
		case "Authorize":
			if (typeof _pl.idTag === "string" && _pl.idTag.length <= 20) return true;
			else return false;
		case "BootNotification":
	}
}

function validateResPayload(payload: any, action: any) {}
