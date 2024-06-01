"use strict";

export {};

import {
	Device,
} from "../../data/prisma/generated/mongoClient";
import { fillPayloadTemplateValues, handleActionRouting, processPublishData } from "../api/action";
import {
	ConnectionPolicyRelation,
	srvcCertificateReadById,
	srvcCertificateReadByIdType,
	srvcCommunicationPolicyReadById,
	srvcCommunicationPolicyReadByIdType,
	srvcConnectionPolicyReadById,
	srvcConnectionPolicyReadByIdType,
	srvcDeviceReadById,
	srvcDeviceUpdate,
	srvcDeviceUpdateMany,
} from "../../data/services";

import { IncomingMessage } from "http";
import WebSocket from "ws";
import { sendUISocketMessage } from "./ctrl-socketCommunication";
import { serverLogger } from "../../middleware/logger/serverLogger";
import tls from "tls";
import { handleCacheData } from "../../data/caching/mw-cache";
import { ServerError } from "../../middleware/errors/errorHandler";

global.wssDict = {};
global.webSocketClients = []; // for cleanup only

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

export async function spawnWebsocketClient(
	endpoint: string,
	device: Device & { ConnectionPolicy: ConnectionPolicyRelation },
	pushWebsocketClient: Function,
	popWebsocketClient: Function,
	logger: any
) {
	const connectionPolicy: srvcConnectionPolicyReadByIdType = await srvcConnectionPolicyReadById(device.ConnectionPolicy.id);
	if(!connectionPolicy) throw new ServerError("No ConnectionPolicy Found");
	if(!connectionPolicy?.Certificate) throw new ServerError("No Certificate Found")
	const certificate: srvcCertificateReadByIdType = await srvcCertificateReadById(connectionPolicy.Certificate.id);
	if (!(certificate?.certificatePEM && process.env.CACERT && certificate.privateKey)) throw new ServerError("");
	const wss = new WebSocket.Server({
		noServer: true,
	});
	let disconnectTimeout: Record<string, any> = {
		value: null,
	};
	wss.on("connection", async (ws: WebSocket & { isAlive: Boolean; deviceName: string }, req: IncomingMessage) => {
		try {
			const socket: tls.TLSSocket = req.socket as tls.TLSSocket;
			const ip = socket.remoteAddress;
			ws.isAlive = true;
			ws.deviceName = device.ConnectionPolicy.connectionString;
			if (ws.protocol === "logger") {
				serverLogger.info("WEBSOCKET Server Connected to Logger Socket: " + req.url);
				logger?.deviceLogger?.info("WEBSOCKET Server Connected to Logger Socket: " + req.url);
				logger?.processLogger?.info("WEBSOCKET Server Connected to Logger Socket: " + req.url);
				ws.on("close", () => {
					if (wss.clients.size === 0) {
						clearTimeout(disconnectTimeout.value);
						disconnectTimeout.value = setTimeout(() => {
							if (wss && wss.clients.size === 0) {
								wss.close();
								global.wssDict[device.ConnectionPolicy.connectionString] = undefined;
							}
						}, 20 * 60 * 1000);
					}
					serverLogger.info("Logger Socket " + req.url + " closed");
					logger?.deviceLogger?.info("Logger Socket " + req.url + " closed");
					logger?.processLogger?.info("Logger Socket " + req.url + " closed");
				});
				ws.on("error", (error: any) => {
					serverLogger.error("Logger Socket Error: " + error);
					logger?.deviceLogger?.error("Logger Socket Error: " + error);
					logger?.processLogger?.error("Logger Socket Error: " + error);
				});
				clearTimeout(disconnectTimeout.value);
			} else if (ws.protocol === "FUS") {
				let wsUI: any, doc: any;
				wss.clients.forEach((e: any) => {
					if (e.protocol === "logger") wsUI = e;
				});
				const websocketClient = { id: device.id, doc: device, ws: ws, url: req.url, ip: ip, wsUI: null, isAlive: true };
				pushWebsocketClient(websocketClient);
				let uiMsg = "WEBSOCKET Socket Server Connected to " + req.url;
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
					handleCacheData("Write", [
						{
							key: "connectionPolicy_" + device.ConnectionPolicy.connectionString,
							data: {
								processID: process.pid,
								clusterID: process.ppid,
							},
						},
					]);
				});
				ws.on("close", () => {
					if (wss.clients.size === 0) {
						clearTimeout(disconnectTimeout.value);
						disconnectTimeout.value = setTimeout(() => {
							if (wss && wss.clients.size === 0) {
								wss.close();
								global.wssDict[device.ConnectionPolicy.connectionString] = undefined;
							}
						}, 20 * 60 * 1000);
					}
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
							logger.info(uiMsg);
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
					logger?.deviceLogger?.error(error);
					logger?.processLogger?.error(error);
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
							let freshDevice = await srvcDeviceReadById(device.id);

							processPublishData(msg, freshDevice!).catch((err) => {
								serverLogger.error(err);
							});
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
						handleCacheData("Write", [
							{
								key: "connectionPolicy_" + device.ConnectionPolicy.connectionString,
								data: {
									processID: process.pid,
									clusterID: process.ppid,
								},
							},
						]);
					} catch (err) {
						serverLogger.error(err);
					}
				});
				sendUISocketMessage(wsUI, uiMsg);
				serverLogger.info("WEBSOCKET Socket Server Connected to Client " + req.url);
				logger.info("WEBSOCKET Socket Server Connected to Client " + req.url);
				let freshDevice = await srvcDeviceReadById(device.id);
				let communicationPolicy: srvcCommunicationPolicyReadByIdType = (await srvcCommunicationPolicyReadById(
					freshDevice!.Item!.communicationPolicyId
				))!;

				let syncMessage = communicationPolicy.Messages.find((e) => e.policyType === "SYNC");

				const payloadData: Record<string, any> = {
					// Data to be used for replacing values in the payload template
					device: device,
					deviceId: device.id,
					operation: {
						removeQuotes: (string: any) => {
							return string;
						},
					},
				};

				if (syncMessage) {
					handleActionRouting({
						action: [{ payload: {}, topic: fillPayloadTemplateValues(syncMessage.topic, payloadData).result }],
						isAutomated: true,
						isUserGenerated: false,
					}).catch((err) => {
						serverLogger.error(err);
					});
				}
				clearTimeout(disconnectTimeout.value);
				handleCacheData("Write", [
					{
						key: "connectionPolicy_" + device.ConnectionPolicy.connectionString,
						data: {
							processID: process.pid,
							clusterID: process.ppid,
						},
					},
				]);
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
		serverLogger.info("Socket server is being terminated for device with ID: " + device.id);
		wss.clients.forEach((socket: any) => {
			serverLogger.info("Socket Closing:" + socket.name); //w.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
			socket.close();
		});
		clearTimeout(disconnectTimeout.value);
	});
	return wss;
}

export async function sendWEBSOCKETMessage(ws: any, payload: any, station: Device, wsUI?: any) {
	return new Promise((resolve, reject) => {
		try {
			ws.send(payload, (err: any) => {
				if (err) {
					serverLogger.error("Websocket Error: " + err);
					reject(err);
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
