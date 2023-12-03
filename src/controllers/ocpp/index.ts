"use strict";

export {};
import WebSocket from "ws";

import { Asset, CommunicationPolicy, ConnectionPolicy, Device } from "../../data/prisma/generated/mongoClient";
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

declare global {
	var wssOcppDict: Record<string, any>;
	var ocppClients: any[];
}

global.wssOcppDict = {};
global.ocppClients = []; // for cleanup only

const ocppController = require("./messageHandler.ts");
import { logger } from "wavefuel-utils";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { sendUISocketMessage } from "./socketCommunication";
import { mongo } from "../../data/prisma";
export { sendUISocketMessage };
const kill = require("kill-port");

export function initiateOCPPServers() {
	readManyDevice({
		device: {
			where: {
				ConnectionPolicy: {
					communicationType: "OCPP",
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
			serverLogger.info("Available ChargingStation: ");
			for (let device of devices) {
				if (device.ConnectionPolicy?.connectionString) {
					let wss = spawnClient(
						"/ocpp/device" + device.ConnectionPolicy?.connectionString, //! Remove /ocpp/device after db cleanup
						device as Device & { ConnectionPolicy: ConnectionPolicy },
						pushOcppClient,
						popOcppClient
					); //!
					let name = "/ocpp/device" + device.ConnectionPolicy?.connectionString;
					global.wssOcppDict[name] = wss;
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
	// 					"/ocpp/v1.6J/" + device.providerName + "/" + change.fullDocument.boxSerialNumber,
	// 					device.assetId,
	// 					device,
	// 					pushOcppClient,
	// 					popOcppClient
	// 				);
	// 				let name = "/ocpp/v1.6J/" + device.providerName + "/" + change.fullDocument.boxSerialNumber;
	// 				global.wssOcppDict[name] = wss;
	// 				serverLogger.info("Available Socket Connections: " + name);
	// 			})
	// 			.catch((err) => {
	// 				serverLogger.error(err);
	// 			});
	// 	} else if (change.operationType === "update") {
	// 		serverLogger.info("ChargingStation " + change.documentKey._id.toString() + " was updated: " + JSON.stringify(change.updateDescription));
	// 	} else {
	// 		return;
	// 		// serverLogger.info('Reinitiating ocpp servers...');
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
	// 		//     reInitiateOCPPServers();
	// 		// })
	// 	}
	// });
}

export function reInitiateOCPPServers() {
	//! Add type for this
	global.wssOcppDict = {};
	global.ocppClients = []; // for cleanup only
	initiateOCPPServers();
}

function pushOcppClient(ocppClient: any) {
	//! Add type for this
	global.ocppClients.push(ocppClient);
}

function popOcppClient(ocppClient: any) {
	//! Add type for this
	global.ocppClients = global.ocppClients.filter((ele) => {
		return ele.id.toString() !== ocppClient.id.toString() || ele.isAlive === true;
	});
}

export function getOcppClients() {
	return global.ocppClients;
}

function findOcppClient(station: Device) {
	return global.ocppClients.find((e) => {
		return e.id.toString() === station?.id.toString();
	});
}

function setOcppClientState(station: Device, state: boolean) {
	let client;
	global.ocppClients.forEach((e) => {
		if (e.id.toString() === station?.id.toString()) {
			e.isAlive = state;
			client = e;
		}
	});
	return client;
}

function spawnClient(endpoint: string, device: Device & { ConnectionPolicy: ConnectionPolicy }, pushOcppClient: Function, popOcppClient: Function) {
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
				serverLogger.info("OCPP Server Connected to Logger Socket: " + req.url);
				_logger.info("OCPP Server Connected to Logger Socket: " + req.url);
				ws.on("close", () => {
					serverLogger.info("Logger Socket " + req.url + " closed");
					_logger.info("Logger Socket " + req.url + " closed");
				});
				ws.on("error", (error: any) => {
					serverLogger.error("Logger Socket Error: " + error);
					_logger.error("Logger Socket Error: " + error);
				});
			}
			if (ws.protocol === "ocpp1.6" || ws.protocol === "" || ws.protocol === "ocpp2.0" || ws.protocol === "ocpp2.1") {
				let wsUI: any, doc: any;
				wss.clients.forEach((e: any) => {
					if (e.protocol === "logger") wsUI = e;
					else {
						return;
					}
				});
				const ocppClient = { id: device.id, doc: device, ws: ws, url: req.url, ip: ip, wsUI: null, isAlive: true };
				pushOcppClient(ocppClient);
				let uiMsg = "OCPP Socket Server Connected to " + req.url;
				sendUISocketMessage(wsUI, uiMsg);
				serverLogger.info("OCPP Socket Server Connected to Client " + req.url);
				_logger.info("OCPP Socket Server Connected to Client " + req.url);
				let bootMsg = '[2,"000BOOTTRIG","TriggerMessage",{"requestedMessage":"BootNotification"}]';
				ocppController.messageHandler(device, JSON.parse(bootMsg), global.ocppClients, wsUI);
				ws.on("pong", () => {
					if (!ws.isAlive) {
						ws.isAlive = true;
						let ocppClient = setOcppClientState(device, true);
						if (ocppClient) {
							serverLogger.info("Websocket: " + req.url + " responded with a pong");
							wss.clients.forEach((e: any) => {
								if (e.protocol === "logger") wsUI = e;
								else {
									return;
								}
							});
							readOneDevice({
								device: {
									where: {
										id: device.id,
									},
									include: {
										Assets: true,
									},
								},
							})
								.then(async (freshDevice: (Device & { Assets?: Asset[] | null }) | null) => {
									for (let i of freshDevice?.Assets || []) {
										let metadata = i.metadata as Record<string, any>;
										let msg =
											'[2,"000STATUSTRIG","TriggerMessage",{"requestedMessage":"StatusNotification","connectorId":"' +
											metadata.connectorNumber +
											'"}]';
										ocppController.messageHandler(device, JSON.parse(msg), global.ocppClients, wsUI);
										// let css = ( //! Offline stop transaction handler.
										// 	await mongo.action.findMany({
										// 		where: {
										// 			assetIds: {
										// 				has: i.id,
										// 			},
										// 			isUserGenerated: true,
										// 		},
										// 		orderBy: {
										// 			createdAt: "desc",
										// 		},
										// 	})
										// ).find((e) => (e.metadata as Record<string, any>)?.status === "remoteStop");
										// if (css) {
										// 	let remoteStopMessage = [
										// 		2,
										// 		"000REMOTETRIG",
										// 		"RemoteStopTransaction",
										// 		{ transactionId: css?.transactionIds[css?.transactionIds.length - 1], connectorId: 1 }, //! Gotta change this later
										// 	];
										// 	//Stop transaction request to the charger.
										// 	ocppController.messageHandler(device, remoteStopMessage, global.ocppClients, wsUI);
										// }
									}
								})
								.catch((err) => {
									throw err;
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
					readManyAsset({
						asset: {
							where: {
								deviceId: device.id,
							},
						},
					})
						.then(async (assets: Asset[]) => {
							let promises: Promise<Asset | null>[] = [];
							for (let asset of assets) {
								promises.push(
									updateOneAsset({
										asset: {
											data: {
												metadata: {
													...(asset.metadata as Record<string, any>),
													status: "DISCONNECTED",
												},
											},
											where: {
												id: asset.id,
											},
										},
									})
								);
							}
							await Promise.all(promises);
						})
						.catch((err) => {
							_logger.error("Error occured while performing close operaion on websocket. Error: " + err);
						});
					updateOneDevice({
						device: {
							data: {
								deviceStatus: "INACTIVE", //! Inactive and disconnected at same time what to do?
							},
							where: {
								id: device.id,
							},
						},
					})
						.then(() => {
							serverLogger.info("Charging Station " + device.id + " status updated to Unavailable");
							uiMsg = "OCPP Client " + req.url + " closed";
							sendUISocketMessage(wsUI, uiMsg);
							serverLogger.info("OCPP Client " + req.url + " closed");
							_logger.info("OCPP Client " + req.url + " closed");
							setOcppClientState(device, false);
							popOcppClient(ocppClient);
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
						ocppController.messageHandler(device, JSON.parse(msg), global.ocppClients, wsUI);
					} else {
						ws.isAlive = true;
						let ocppClient = setOcppClientState(device, true);
						if (ocppClient) {
							serverLogger.info("Websocket: " + req.url + " responded with a pong");
							wss.clients.forEach((e: any) => {
								if (e.protocol === "logger") wsUI = e;
								else {
									return;
								}
							});
							readManyAsset({
								asset: {
									where: {
										deviceId: device.id,
									},
								},
							}).then((assets) => {
								for (let i of assets) {
									let msg =
										'[2,"000STATUSTRIG","TriggerMessage",{"requestedMessage":"StatusNotification","connectorId":' +
										(i.metadata as Record<string, any>).connectorNumber +
										"}]";
									ocppController.messageHandler(device, JSON.parse(msg), global.ocppClients, wsUI);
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
				});
			}
		} catch (err) {
			serverLogger.error(err);
		}
	});
	const interval = setInterval(function ping() {
		wss.clients.forEach(function each(ws: any) {
			let ocppClient = findOcppClient(device);
			if (ocppClient) {
				if (ocppClient.isAlive === false) return ws.close();
			}
			if (ws.isAlive === false) return ws.close();
			ws.isAlive = false;
			setOcppClientState(device, false);
			ws.ping();
		});
	}, 300000);
	wss.on("close", function close() {
		clearInterval(interval);
	});
	return wss;
}

export function cleanup() {
	serverLogger.info("Cleaning up before exit...");
	let wssKeys = Object.keys(global.wssOcppDict);
	wssKeys.forEach((wss) => {
		global.wssOcppDict[wss].clients.forEach((socket: any) => {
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
				kill(process.env.OCPPPORT, "tcp").catch((err: any) => serverLogger.error(err));
				resolve(res);
			})
			.catch((err) => reject(err));
	});
}
export let wssOcppDict = global.wssOcppDict;
