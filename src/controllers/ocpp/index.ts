// "use strict";

// export {};

// import { Component, ConnectionPolicy, Device } from "../../data/prisma/generated/mongoClient";
// import WebSocket, { ErrorEvent, Server, WebSocket as wsType } from "ws";
// import { findWebsocketClient, setWebsocketClientState } from "../websockets";
// import { srvcComponentReadMany, srvcComponentUpdate, srvcDeviceReadById, srvcDeviceUpdate, srvcDeviceUpdateMany } from "../../data/services";

// import kill from "kill-port";
// import { logger } from "wavefuel-utils";
// import { messageHandler } from "./messageHandler";
// import path from "path";
// import { sendUISocketMessage } from "../websockets/ctr-socketCommunication";
// import { serverLogger } from "../../middleware/logger/serverLogger";

// /**
//  * This is a function which spawns a websocket client for the respective device to connect in server. It configures function handlers for different websocket events.
//  *
//  * @function
//  * @name spawnOcppClient
//  * @exports
//  * @param {string} endpoint - Endpoint for the device to connect.
//  * @param {Device & { ConnectionPolicy: ConnectionPolicy }} device - Device for which websocket is to be created
//  * @param {Function} pushOcppClient - Express NextFunction to pass control to the next middleware.
//  * @param {Function} popOcppClient - Express NextFunction to pass control to the next middleware.
//  * @throws {Error}
//  *
//  */
// export function spawnOcppClient(
// 	endpoint: string,
// 	device: Device & { ConnectionPolicy: ConnectionPolicy },
// 	pushOcppClient: Function,
// 	popOcppClient: Function
// ) {
// 	const wss: Server = new WebSocket.Server({ noServer: true });
// 	const deviceRoot: string = path.join(__dirname, "../../../logs/" + device.ConnectionPolicy.connectionString);
// 	const _logger = logger.initiateLogger(deviceRoot);
// 	wss.on("connection", (ws: any, req: any) => {
// 		//! Add data type here
// 		try {
// 			let wsUI;
// 			const ip: string = req.socket.remoteAddress;
// 			ws.isAlive = true;
// 			ws.deviceName = device.ConnectionPolicy.connectionString;
// 			if (ws.protocol === "logger") {
// 				serverLogger.info("OCPP Server Connected to Logger Socket: " + req.url);
// 				_logger.info("OCPP Server Connected to Logger Socket: " + req.url);
// 				ws.on("close", () => {
// 					serverLogger.info("Logger Socket " + req.url + " closed");
// 					_logger.info("Logger Socket " + req.url + " closed");
// 				});
// 				ws.on("error", (error: ErrorEvent) => {
// 					serverLogger.error("Logger Socket Error: " + error);
// 					_logger.error("Logger Socket Error: " + error);
// 				});
// 			}
// 			if (ws.protocol === "ocpp1.6" || ws.protocol === "" || ws.protocol === "ocpp2.0" || ws.protocol === "ocpp2.1") {
// 				let wsUI: any;
// 				wss.clients.forEach((e: any) => {
// 					if (e.protocol === "logger") wsUI = e;
// 					else {
// 						return;
// 					}
// 				});
// 				const ocppClient = { id: device.id, doc: device, ws: ws, url: req.url, ip: ip, wsUI: null, isAlive: true };
// 				pushOcppClient(ocppClient);
// 				let uiMsg: string = "OCPP Socket Server Connected to " + req.url;
// 				sendUISocketMessage(wsUI, uiMsg);
// 				serverLogger.info("OCPP Socket Server Connected to Client " + req.url);
// 				_logger.info("OCPP Socket Server Connected to Client " + req.url);
// 				let bootMsg: string = '[2,"000BOOTTRIG","TriggerMessage",{"requestedMessage":"BootNotification"}]';
// 				messageHandler(device, JSON.parse(bootMsg), global.webSocketClients, wsUI);
// 				ws.on("pong", () => {
// 					if (!ws.isAlive) {
// 						ws.isAlive = true;
// 						let ocppClient = setWebsocketClientState(device, true);
// 						if (ocppClient) {
// 							serverLogger.info("Websocket: " + req.url + " responded with a pong");
// 							wss.clients.forEach((e: any) => {
// 								if (e.protocol === "logger") wsUI = e;
// 								else {
// 									return;
// 								}
// 							});
// 							srvcDeviceReadById(device.id)
// 								.then(async (freshDevice: (Device & { Components?: Component[] | null }) | null) => {
// 									let metadata: Record<string, any>;
// 									let msg: string;
// 									for (let i of freshDevice?.Components || []) {
// 										metadata = i.metadata as Record<string, any>;
// 										msg =
// 											'[2,"000STATUSTRIG","TriggerMessage",{"requestedMessage":"StatusNotification","connectorId":"' +
// 											metadata.connectorNumber +
// 											'"}]';
// 										messageHandler(device, JSON.parse(msg), global.webSocketClients, wsUI);
// 									}
// 								})
// 								.catch((err: any) => {
// 									throw err;
// 								});
// 						} else {
// 							serverLogger.info(
// 								"Websocket: " +
// 									req.url +
// 									" responded with a pong, but doesnt exist within the cached client set. Closing Web Socket Connection."
// 							);
// 							ws.close();
// 						}
// 					} else {
// 						serverLogger.info("Websocket: " + req.url + " responded with a pong.");
// 					}
// 				});
// 				ws.on("close", () => {
// 					wss.clients.forEach((e: any) => {
// 						if (e.protocol === "logger") wsUI = e;
// 					});
// 					srvcComponentReadMany({
// 						where: {
// 							deviceId: device.id,
// 						},
// 					})
// 						.then(async (components: Component[]) => {
// 							let promises: Promise<Component | null>[] = [];
// 							for (let component of components) {
// 								promises.push(
// 									srvcComponentUpdate({
// 										data: {
// 											metadata: {
// 												...(component.metadata as Record<string, any>),
// 												status: "DISCONNECTED",
// 											},
// 										},
// 										where: {
// 											id: component.id,
// 										},
// 									})
// 								);
// 							}
// 							await Promise.all(promises);
// 						})
// 						.catch((err: any) => {
// 							_logger.error("Error occured while performing close operaion on websocket. Error: " + err);
// 						});
// 					srvcDeviceUpdate({
// 						data: {
// 							deviceStatus: "INACTIVE",
// 						},
// 						where: {
// 							id: device.id,
// 						},
// 					})
// 						.then(() => {
// 							serverLogger.info("Charging Station " + device.id + " status updated to Unavailable");
// 							uiMsg = "OCPP Client " + req.url + " closed";
// 							sendUISocketMessage(wsUI, uiMsg);
// 							serverLogger.info("OCPP Client " + req.url + " closed");
// 							_logger.info("OCPP Client " + req.url + " closed");
// 							setWebsocketClientState(device, false);
// 							popOcppClient(ocppClient);
// 							ws.terminate();
// 						})
// 						.catch((err) => {
// 							serverLogger.error(err);
// 						});
// 				});
// 				ws.on("error", (error: any) => {
// 					wss.clients.forEach((e: any) => {
// 						if (e.protocol === "logger") {
// 							wsUI = e;
// 						}
// 					});
// 					uiMsg = JSON.stringify(error);
// 					sendUISocketMessage(wsUI, uiMsg);
// 					serverLogger.error(error);
// 					_logger.error(error);
// 					ws.close();
// 				});
// 				ws.on("message", (raw: Buffer | string) => {
// 					wss.clients.forEach((e: any) => {
// 						if (e.protocol === "logger") {
// 							wsUI = e;
// 						}
// 					});
// 					let msg: string;
// 					if (Buffer.isBuffer(raw)) {
// 						msg = raw.toString();
// 					} else {
// 						msg = raw;
// 					}
// 					if (ws.isAlive) {
// 						uiMsg = "Message Received to Server by " + device.id + ": " + msg;
// 						sendUISocketMessage(wsUI, uiMsg);
// 						_logger.info("Message Received to Server by " + device.id + ": " + msg);
// 						messageHandler(device, JSON.parse(msg), global.webSocketClients, wsUI);
// 					} else {
// 						ws.isAlive = true;
// 						let ocppClient = setWebsocketClientState(device, true);
// 						if (ocppClient) {
// 							serverLogger.info("Websocket: " + req.url + " responded with a pong");
// 							wss.clients.forEach((e: any) => {
// 								if (e.protocol === "logger") wsUI = e;
// 								else {
// 									return;
// 								}
// 							});
// 							srvcComponentReadMany({
// 								where: {
// 									deviceId: device.id,
// 								},
// 							}).then((components) => {
// 								let msg: string;
// 								for (let i of components) {
// 									msg =
// 										'[2,"000STATUSTRIG","TriggerMessage",{"requestedMessage":"StatusNotification","connectorId":' +
// 										(i.metadata as Record<string, any>).connectorNumber +
// 										"}]";
// 									messageHandler(device, JSON.parse(msg), global.webSocketClients, wsUI);
// 								}
// 							});
// 						} else {
// 							serverLogger.warn(
// 								"Websocket: " +
// 									req.url +
// 									" responded with a pong, but doesnt exist within the cached client set. Closing Web Socket Connection."
// 							);
// 							ws.close();
// 						}
// 					}
// 				});
// 			}
// 		} catch (err) {
// 			serverLogger.error(err);
// 		}
// 	});

// 	const interval = setInterval(function ping() {
// 		wss.clients.forEach(function each(ws: any) {
// 			let ocppClient: any = findWebsocketClient(device);
// 			if (ocppClient) {
// 				if (ocppClient.isAlive === false) return ws.close();
// 			}
// 			if (ws.isAlive === false) return ws.close();
// 			ws.isAlive = false;
// 			setWebsocketClientState(device, false);
// 			ws.ping();
// 		});
// 	}, 300000);
// 	wss.on("close", function close() {
// 		clearInterval(interval);
// 	});
// 	return wss;
// }

// /**
//  * Cleanup function to cleanup the websockets.
//  *
//  * @function
//  * @name spawnOcppClient
//  * @exports
//  *
//  * @throws {Error}
//  *
//  */
// export function cleanup() {
// 	serverLogger.info("Cleaning up before exit...");
// 	let wssKeys: string[] = Object.keys(global.wssDict);
// 	wssKeys.forEach((wss) => {
// 		global.wssDict[wss].clients.forEach((socket: any) => {
// 			serverLogger.info("Socket Closing:" + socket.name); //w.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
// 			socket.close();
// 		});
// 	});
// 	return new Promise((resolve, reject) => {
// 		srvcDeviceUpdateMany({
// 			data: {
// 				deviceStatus: "UNAVAILABLE", //! Should I put this unavailable or inactive?
// 			},
// 		})
// 			.then((res) => {
// 				const ocppPort: number = parseFloat(process.env.OCPPPORT || "3080");
// 				kill(ocppPort, "tcp").catch((err: any) => serverLogger.error(err));
// 				resolve(res);
// 			})
// 			.catch((err) => reject(err));
// 	});
// }
