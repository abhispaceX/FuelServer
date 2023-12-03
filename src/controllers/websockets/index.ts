"use strict";

export {};
import WebSocket from "ws";

import { Asset, CommunicationPolicy, ConnectionPolicy, Device, MessagingPolicy, Parameter } from "../../data/prisma/generated/mongoClient";
import {
	readManyAction,
	readManyAsset,
	readManyDevice,
	readOneAction,
	readOneDevice,
	updateManyAsset,
	updateManyDevice,
	updateOneAsset,
	updateOneDevice,
} from "../../data/services";

import { isValidMessage } from "../api/ctrl-action";

declare global {
	var wssDict: Record<string, any>;
	var websocketClients: any[];
}

global.wssDict = {};
global.websocketClients = []; // for cleanup only

import { logger } from "wavefuel-utils";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { sendUISocketMessage } from "./socketCommunication";
import { mongo } from "../../data/prisma";
export { sendUISocketMessage };
const kill = require("kill-port");

export function initiateWEBSOCKETServers() {
	readManyDevice({
		device: {
			where: {
				ConnectionPolicy: {
					communicationType: {
						not: "OCPP",
					},
					connectionType: "WEBSOCKET", //! Later make it communictionType
				},
			},
			include: {
				ConnectionPolicy: {
					include: {
						CommunicationPolicy: true,
					},
				},
			},
		},
	})
		.then((devices: (Device & { ConnectionPolicy?: ConnectionPolicy })[]) => {
			serverLogger.info("Available WebSocket Devices: ");
			for (let device of devices) {
				if (device.ConnectionPolicy?.connectionString) {
					let wss = spawnClient(
						device.ConnectionPolicy?.connectionString,
						device as Device & { ConnectionPolicy: ConnectionPolicy },
						pushWebsocketClient,
						popWebsocketClient
					); //!
					let name = device.ConnectionPolicy?.connectionString;
					global.wssDict[name] = wss;
					serverLogger.info("Available Socket Connections: " + name);
					device.deviceStatus = "INACTIVE";
					updateOneDevice({
						device: {
							data: {
								deviceStatus: "INACTIVE",
							},
							where: {
								id: device.id,
							},
						},
					});
				} else {
					serverLogger.error(device.deviceName + " has no Provider, therefore cannot create a Websocket Link.");
				}
			}
		})
		.catch((err) => {
			serverLogger.error(err);
		});
	// ChargingStation.watch().on("change", (change) => { //! To have a watch we need to use apollo-server of graphql.
	// 	if (change.operationType === "insert") {
	// 		Device.findById(change.fullDocument.deviceId)
	// 			.populate("assetId")
	// 			.then((device) => {
	// 				let wss = spawnClient(
	// 					"/websocket/v1.6J/" + device.providerName + "/" + change.fullDocument.boxSerialNumber,
	// 					device.assetId,
	// 					device,
	// 					pushWebsocketClient,
	// 					popWebsocketClient
	// 				);
	// 				let name = "/websocket/v1.6J/" + device.providerName + "/" + change.fullDocument.boxSerialNumber;
	// 				global.wssDict[name] = wss;
	// 				serverLogger.info("Available Socket Connections: " + name);
	// 			})
	// 			.catch((err) => {
	// 				serverLogger.error(err);
	// 			});
	// 	} else if (change.operationType === "update") {
	// 		serverLogger.info("ChargingStation " + change.documentKey._id.toString() + " was updated: " + JSON.stringify(change.updateDescription));
	// 	} else {
	// 		return;
	// 		// serverLogger.info('Reinitiating websocket servers...');
	// 		// let wssKeys = Object.keys(wsDict);
	// 		// cleanup().then(() => {
	// 		//     wssKeys.forEach((key, index) => {
	// 		//         wsDict[key].clients.forEach((socket) => {
	// 		//             socket.close();
	// 		//         });
	// 		//         setTimeout(() => {
	// 		//             // Second sweep, hard close
	// 		//             // for everyone who's left
	// 		//             wsDict[key].clients.forEach((socket) => {
	// 		//                 if ([socket.OPEN, socket.CLOSING].includes(socket.readyState)) {
	// 		//                     socket.terminate();
	// 		//                 }
	// 		//             });
	// 		//         }, 10000);
	// 		//     });
	// 		//     reInitiateWEBSOCKETServers();
	// 		// })
	// 	}
	// });
}

export function reInitiateWEBSOCKETServers() {
	//! Add type for this
	global.wssDict = {};
	global.websocketClients = []; // for cleanup only
	initiateWEBSOCKETServers();
}

function pushWebsocketClient(websocketClient: any) {
	//! Add type for this
	global.websocketClients.push(websocketClient);
}

function popWebsocketClient(websocketClient: any) {
	//! Add type for this
	global.websocketClients = global.websocketClients.filter((ele) => {
		return ele.id.toString() !== websocketClient.id.toString() || ele.isAlive === true;
	});
}

export function getWebsocketClients() {
	return global.websocketClients;
}

function findWebsocketClient(station: Device) {
	return global.websocketClients.find((e) => {
		return e.id.toString() === station?.id.toString();
	});
}

function setWebsocketClientState(station: Device, state: boolean) {
	let client;
	global.websocketClients.forEach((e) => {
		if (e.id.toString() === station?.id.toString()) {
			e.isAlive = state;
			client = e;
		}
	});
	return client;
}

function spawnClient(endpoint: string, device: Device & { ConnectionPolicy: ConnectionPolicy }, pushWebsocketClient: Function, popWebsocketClient: Function) {
	const wss = new WebSocket.Server({ noServer: true });
	const _logger = logger.initiateLogger(device.ConnectionPolicy.connectionString);
	wss.on("connection", (ws: any, req: any) => {
		//! Add datatype here
		try {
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
			}
			if (ws.protocol === "websocket1.6" || ws.protocol === "" || ws.protocol === "websocket2.0" || ws.protocol === "websocket2.1") {
				let wsUI: any, doc: any;
				wss.clients.forEach((e: any) => {
					if (e.protocol === "logger") wsUI = e;
					else {
						return;
					}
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
					updateOneDevice({
						device: {
							data: {
								deviceStatus: "INACTIVE",
							},
							where: {
								id: device.id,
							},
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
				ws.on("message", (raw: any) => {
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
							uiMsg = "Message Received to Server by " + device.id + ": " + msg;
							sendUISocketMessage(wsUI, uiMsg);
							_logger.info("Message Received to Server by " + device.id + ": " + msg);
							isValidMessage(device, JSON.parse(msg))
								.then((obj: any) => {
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
		updateManyDevice({
			device: {
				data: {
					deviceStatus: "UNAVAILABLE", //! Should I put this unavailable or inactive?
				},
			},
		})
			.then((res: { count: number }) => {
				kill(process.env.WEBSOCKETPORT, "tcp").catch((err: any) => serverLogger.error(err));
				resolve(res);
			})
			.catch((err) => reject(err));
	});
}
export let wssDict = global.wssDict;
