"use strict";

export {};
import WebSocket from "ws";

import {
	Component,
	CommunicationPolicy,
	ConnectionPolicy,
	Device,
	MessagingPolicy,
	Parameter,
	Certificate,
} from "../../data/prisma/generated/mongoClient";
import { isValidMessage, processPublishData } from "../api/ctrl-action";
const https = require('https');

declare global {
	var wssDict: Record<string, any>;
	var webSocketClients: any[];
}

global.wssDict = {};
global.webSocketClients = []; // for cleanup only

import { logger } from "wavefuel-utils";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { mongo } from "../../data/prisma";
import path from "path";
import { sendUISocketMessage } from "./ctr-socketCommunication";
import {
	srvcCertificateReadById,
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyReadByIdType,
	srvcConnectionPolicyReadById,
	srvcDeviceReadById,
	srvcDeviceUpdate,
	srvcDeviceUpdateMany,
	srvcMessagingPolicyReadById,
} from "../../data/services";
import { IncomingMessage } from "http";
const kill = require("kill-port");

export function pushWebsocketClient(websocketClient: any) {
	//! Add type for this
	global.webSocketClients.push(websocketClient);
}

export function popWebsocketClient(websocketClient: any) {
	//! Add type for this
	global.webSocketClients = global.webSocketClients.filter((ele) => {
		return ele.id.toString() !== websocketClient.id.toString() || ele.isAlive === true;
	});
}

export function getWebsocketClients() {
	return global.webSocketClients;
}

export function findWebsocketClient(station: Device) {
	return global.webSocketClients.find((e: any) => {
		return e.id.toString() === station?.id.toString();
	});
}

export function setWebsocketClientState(station: Device, state: boolean) {
	let client;
	global.webSocketClients.forEach((e: any) => {
		if (e.id.toString() === station?.id.toString()) {
			e.isAlive = state;
			client = e;
		}
	});
	return client;
}

// export function validateCertificate(info, connectionPolicy) {
// 	serverLogger.info(info.req.client.authorized);
// 	return true;
// 	// let connectionPolicy: ConnectionPolicy & { Certificate: Certificate } = await srvcConnectionPolicyReadById(device.ConnectionPolicy.id);
// 	// let deviceCert = connectionPolicy.Certificate.certificatePEM;
// 	// if (clientCert === deviceCert) return true;
// 	// 	return true;
// 	// else return false;
// }

export async function spawnWebsocketClient(
	endpoint: string,
	device: Device & { ConnectionPolicy: ConnectionPolicy },
	pushWebsocketClient: Function,
	popWebsocketClient: Function
) {
	const connectionPolicy: ConnectionPolicy & {Certificate: Certificate} = await srvcConnectionPolicyReadById(device.ConnectionPolicy.id);
	const server = https.createServer({
        cert: connectionPolicy.Certificate.certificatePEM,
        ca: [process.env.CACERT],
        key: connectionPolicy.Certificate.privateKey,
        requestCert: true
      });
	const wss = new WebSocket.Server({
		noServer: true,
		verifyClient: (info: any) => {
			serverLogger.info(info.req.client.authorized);
			return true;
		},
	});
	const deviceRoot = path.join(__dirname, "../../../logs/" + device.ConnectionPolicy.connectionString);
	const _logger = logger.initiateLogger(deviceRoot);
	wss.on("connection", async (ws: WebSocket & { isAlive: Boolean; deviceName: string }, req: IncomingMessage) => {
		//! Add datatype here
		try {
			// const clientCert = (req.socket as any).getPeerCertificate();
			// // Implement certificate validation and client authentication logic
			// if (await validateCertificate(clientCert, device)) {
			// 	// Allow the WebSocket connection
			// 	console.log("WebSocket connection authenticated");
			// } else {
			// 	// Reject the connection
			// 	console.error("WebSocket connection rejected");
			// 	ws.terminate();
			// }
			let wsUI;
			const ip = req.socket.remoteAddress;
			ws.isAlive = true;
			ws.deviceName = device.ConnectionPolicy.connectionString;
			if (ws.protocol === "logger") {
				serverLogger.info("WEBSOCKET Server Connected to Logger Socket: " + req.url);
				_logger.info("WEBSOCKET Server Connected to Logger Socket: " + req.url);
				ws.on("close", () => {
					serverLogger.info("Logger Socket " + req.url + " closed");
					_logger.info("Logger Socket " + req.url + " closed");
				});
				ws.on("error", (error: any) => {
					serverLogger.error("Logger Socket Error: " + error);
					_logger.error("Logger Socket Error: " + error);
				});
			} else if (ws.protocol === "FUS") {
				let wsUI: any, doc: any;
				wss.clients.forEach((e: any) => {
					if (e.protocol === "logger") wsUI = e;
				});
				const websocketClient = { id: device.id, doc: device, ws: ws, url: req.url, ip: ip, wsUI: null, isAlive: true };
				pushWebsocketClient(websocketClient);
				let uiMsg = "WEBSOCKET Socket Server Connected to " + req.url;
				sendUISocketMessage(wsUI, uiMsg);
				serverLogger.info("WEBSOCKET Socket Server Connected to Client " + req.url);
				_logger.info("WEBSOCKET Socket Server Connected to Client " + req.url);
				let bootMsg = '[2,"000BOOTTRIG","TriggerMessage",{"requestedMessage":"BootNotification"}]';
				ws.on("pong", () => {
					if (!ws.isAlive) {
						ws.isAlive = true;
						let websocketClient = setWebsocketClientState(device, true);
						if (websocketClient) {
							serverLogger.info("Websocket: " + req.url + " responded with a pong");
							wss.clients.forEach((e: any) => {
								if (e.protocol === "logger") wsUI = e;
								else {
									return;
								}
							});
						} else {
							serverLogger.info(
								"Websocket: " +
									req.url +
									" responded with a pong, but doesnt exist within the cached client set. Closing Web Socket Connection."
							);
							ws.close();
						}
					} else {
						serverLogger.info("Websocket: " + req.url + " responded with a pong.");
					}
				});
				ws.on("close", () => {
					wss.clients.forEach((e: any) => {
						if (e.protocol === "logger") wsUI = e;
						else {
							return;
						}
					});
					srvcDeviceUpdate({
						data: {
							deviceStatus: "INACTIVE",
						},
						where: {
							id: device.id,
						},
					})
						.then(() => {
							serverLogger.info("Device " + device.id + " status updated to Inactive");
							uiMsg = "WEBSOCKET Client " + req.url + " closed";
							sendUISocketMessage(wsUI, uiMsg);
							serverLogger.info(uiMsg);
							_logger.info(uiMsg);
							setWebsocketClientState(device, false);
							popWebsocketClient(websocketClient);
							ws.terminate();
						})
						.catch((err) => {
							serverLogger.error(err);
						});
				});
				ws.on("error", (error: any) => {
					wss.clients.forEach((e: any) => {
						if (e.protocol === "logger") {
							wsUI = e;
						}
					});
					uiMsg = JSON.stringify(error);
					sendUISocketMessage(wsUI, uiMsg);
					serverLogger.error(error);
					_logger.error(error);
					ws.close();
				});
				ws.on("message", async (raw: any) => {
					try {
						wss.clients.forEach((e: any) => {
							if (e.protocol === "logger") {
								wsUI = e;
							}
						});
						let msg: any;
						if (Buffer.isBuffer(raw)) {
							msg = raw.toString();
						} else {
							msg = raw;
						}
						if (ws.isAlive) {
							//! This if else is sketchy.
							uiMsg = "Message Received to Server by " + device.id + ": " + msg;
							sendUISocketMessage(wsUI, uiMsg);
							_logger.info("Message Received to Server by " + device.id + ": " + msg);
							let freshDevice = await srvcDeviceReadById(device.id);
							let communicationPolicy: srvcCommunicationPolicyReadByIdType = (await srvcCommunicationPolicyReadById(
								freshDevice!.ConnectionPolicy!.communicationPolicyId
							))!;
							let messagingPolicy;
							if (!communicationPolicy) {
								throw new Error("Communication Policy not found!");
							}
							let message = JSON.parse(msg);
							if (communicationPolicy.topicKey) {
								if (communicationPolicy.messageStructure === "JSON" && typeof message === "object") {
									let _messagingPolicy = communicationPolicy.Messages.find(
										(messagingPolicy) => messagingPolicy.topic === message[communicationPolicy!.topicKey!]
									);
									if (!_messagingPolicy) {
										throw new Error("No messaging Policy was found");
									}
									messagingPolicy = await srvcMessagingPolicyReadById(_messagingPolicy.id);
									if (!messagingPolicy) {
										throw new Error("No messaging Policy was found");
									}
								} else if (communicationPolicy.messageStructure === "ARRAY" && message instanceof Array) {
									let _messagingPolicy = communicationPolicy.Messages.find(
										(messagingPolicy) => messagingPolicy.topic === message[parseInt(communicationPolicy!.topicKey!)]
									);
									if (!_messagingPolicy) {
										throw new Error("No messaging Policy was found");
									}
									messagingPolicy = await srvcMessagingPolicyReadById(_messagingPolicy.id);
									if (!messagingPolicy) {
										throw new Error("No messaging Policy was found");
									}
								} else {
									throw new Error("Invalid Message Structure! Change message structure of this communiaction policy.");
								}
							}
							isValidMessage(device, message)
								.then(async (obj: any) => {
									await processPublishData(message, freshDevice!, messagingPolicy!);
									ws.send(JSON.stringify(obj, null, 2));
								})
								.catch((err) => {
									ws.send(err.message);
									serverLogger.error(err);
								}); //! Add validator here!
						} else {
							ws.isAlive = true;
							let websocketClient = setWebsocketClientState(device, true);
							if (websocketClient) {
								serverLogger.info("Websocket: " + req.url + " responded with a pong");
								wss.clients.forEach((e: any) => {
									if (e.protocol === "logger") wsUI = e;
									else {
										return;
									}
								});
							} else {
								serverLogger.warn(
									"Websocket: " +
										req.url +
										" responded with a pong, but doesnt exist within the cached client set. Closing Web Socket Connection."
								);
								ws.close();
							}
						}
					} catch (err) {
						serverLogger.error(err);
					}
				});
			}
		} catch (err) {
			serverLogger.error(err);
		}
	});

	const interval = setInterval(function ping() {
		wss.clients.forEach(function each(ws: any) {
			let websocketClient = findWebsocketClient(device);
			if (websocketClient) {
				if (websocketClient.isAlive === false) return ws.close();
			}
			if (ws.isAlive === false) return ws.close();
			ws.isAlive = false;
			setWebsocketClientState(device, false);
			ws.ping();
		});
	}, 300000);
	wss.on("close", function close() {
		clearInterval(interval);
	});
	return wss;
}

export async function sendWEBSOCKETMessage(ws: any, payload: any, station: Device, wsUI?: any) {
	return new Promise((resolve, reject) => {
		try {
			ws.send(payload, (err: any) => {
				if (err) {
					throw err;
				} else {
					if (wsUI) sendUISocketMessage(wsUI, "Request sent to " + station.id + " with the following payload: " + payload);
					serverLogger.info("Request sent to " + station.id + " with the following payload: " + payload);
					resolve({ payload, status: true });
				}
			});
		} catch (err) {
			serverLogger.error("Websocket Error: " + err);
			reject(err);
		}
	});
}

export function cleanupWebsocket() {
	serverLogger.info("Cleaning up before exit...");
	let wssKeys = Object.keys(global.wssDict);
	wssKeys.forEach((wss) => {
		global.wssDict[wss].clients.forEach((socket: any) => {
			serverLogger.info("Socket Closing:" + socket.name); //w.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
			socket.close();
		});
	});
	return new Promise((resolve, reject) => {
		srvcDeviceUpdateMany({
			data: {
				deviceStatus: "UNAVAILABLE", //! Should I put this unavailable or inactive?
			},
		})
			.then((res) => {
				kill(process.env.WEBSOCKETPORT, "tcp").catch((err: any) => serverLogger.error(err));
				resolve(res);
			})
			.catch((err) => reject(err));
	});
}
export let wssDict = global.wssDict;
