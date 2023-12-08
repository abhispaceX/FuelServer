"use strict";

export {};

import { Asset, ConnectionPolicy, Device } from "../../data/prisma/generated/mongoClient";
import { findWebsocketClient, sendUISocketMessage, setWebsocketClientState } from "../websockets";
import {
	readManyAsset,
	readOneDevice,
	updateManyDevice,
	updateOneAsset,
	updateOneDevice,
} from "../../data/services";

import WebSocket from "ws";
import kill from "kill-port";
import { logger } from "wavefuel-utils";
import {messageHandler} from "./messageHandler";
import path from "path";
import { serverLogger } from "../../middleware/logger/serverLogger";

export function spawnOcppClient(endpoint: string, device: Device & { ConnectionPolicy: ConnectionPolicy }, pushOcppClient: Function, popOcppClient: Function) {
	const wss = new WebSocket.Server({ noServer: true });
    const deviceRoot = path.join(__dirname, '../../../logs/' + device.ConnectionPolicy.connectionString)
	const _logger = logger.initiateLogger(deviceRoot);
	wss.on("connection", (ws: any, req: any) => {
		//! Add data type here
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
				messageHandler(device, JSON.parse(bootMsg), global.webSocketClients, wsUI);
				ws.on("pong", () => {
					if (!ws.isAlive) {
						ws.isAlive = true;
						let ocppClient = setWebsocketClientState(device, true);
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
										messageHandler(device, JSON.parse(msg), global.webSocketClients, wsUI);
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
										// 	messageHandler(device, remoteStopMessage, global.ocppClients, wsUI);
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
							setWebsocketClientState(device, false);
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
						messageHandler(device, JSON.parse(msg), global.webSocketClients, wsUI);
					} else {
						ws.isAlive = true;
						let ocppClient = setWebsocketClientState(device, true);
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
									messageHandler(device, JSON.parse(msg), global.webSocketClients, wsUI);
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
			let ocppClient = findWebsocketClient(device);
			if (ocppClient) {
				if (ocppClient.isAlive === false) return ws.close();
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

export function cleanup() {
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
                const ocppPort: number = parseFloat(process.env.OCPPPORT || "3080");
				kill(ocppPort, "tcp").catch((err: any) => serverLogger.error(err));
				resolve(res);
			})
			.catch((err) => reject(err));
	});
}