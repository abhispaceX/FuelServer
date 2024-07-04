"use strict";

export { };

import {
	Device,
} from "../../core/prisma/generated/mongoClient";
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
} from "../../core/services";

import { IncomingMessage } from "http";
import WebSocket from "ws";
import { serverLogger } from "../../core/utils/logger/serverLogger";
import tls from "tls";
import { handleCacheData } from "../../core/caching/mw-cache";
import { ErrorCodes, ServerError, handleError } from "../../core/utils/errors/errorHandler";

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
	if (!connectionPolicy) throw new ServerError("No ConnectionPolicy Found", ErrorCodes.FAILED_TO_READ_DOCUMENT);
	if (!connectionPolicy?.Certificate) throw new ServerError("No Certificate Found", ErrorCodes.FAILED_TO_READ_DOCUMENT)
	const certificate: srvcCertificateReadByIdType = await srvcCertificateReadById(connectionPolicy.Certificate.id);
	if (!(certificate?.certificatePEM && process.env.CACERT && certificate.privateKey)) throw new ServerError("Invalid Certificate, could not validate Certificate Data.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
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
			if (ws.protocol === "FUS") {
				let wsUI: any, doc: any;
				wss.clients.forEach((e: any) => {
					if (e.protocol === "logger") wsUI = e;
				});
				const websocketClient = { id: device.id, doc: device, ws: ws, url: req.url, ip: ip, wsUI: null, isAlive: true };
				pushWebsocketClient(websocketClient);
				ws.on("pong", () => {
					if (!ws.isAlive) {
						ws.isAlive = true;
						let websocketClient = setWebsocketClientState(device, true);
						if (websocketClient) {
							serverLogger.info("Websocket Connection: " + device.ConnectionPolicy.connectionString + " responded with a pong", { operation: 'Connection', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
							logger?.connection(`Websocket Connection: ${device.ConnectionPolicy.connectionString} responded with a pong`);
							wss.clients.forEach((e: any) => {
								if (e.protocol === "logger") wsUI = e;
								else {
									return;
								}
							});
						} else {
							serverLogger.warn(`Websocket Connection: ${device.ConnectionPolicy.connectionString} responded with a pong, but doesn't exist within the cached client set. Closing Web Socket Connection.`, { operation: 'Pong', connectionType: '', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
							logger?.connection(`Websocket Connection: ${device.ConnectionPolicy.connectionString} responded with a pong, but doesn't exist within the cached client set. Closing Web Socket Connection.`);
							ws.close();
						}
					} else {
						serverLogger.info(`Websocket Connection for device ${device.ConnectionPolicy.connectionString}: " + req.url + " responded with a pong.`, { operation: 'Pong', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
						logger?.connection(`Websocket Connection for device ${device.ConnectionPolicy.connectionString}: " + req.url + " responded with a pong.`);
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
							serverLogger.warn("Device " + device.id + " status updated to Inactive", { operation: 'State', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
							logger?.state("Device " + device.id + " status updated to Inactive");
							serverLogger.warn("Websocket Client " + device.ConnectionPolicy.connectionString + " closed", { operation: 'Connection', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
							logger?.connection("Websocket Client " + device.ConnectionPolicy.connectionString + " closed");
							setWebsocketClientState(device, false);
							popWebsocketClient(websocketClient);
							ws.terminate();
						})
						.catch((err) => {
							handleError({ err: err, metadata: { device: { id: device.id, connectionString: device.ConnectionPolicy.connectionString } }, shouldThrow: false, deviceLogger: logger })
						});
				});
				ws.on("error", (error: any) => {
					wss.clients.forEach((e: any) => {
						if (e.protocol === "logger") {
							wsUI = e;
						}
					});
					handleError({ err: error, metadata: { device: { id: device.id, connectionString: device.ConnectionPolicy.connectionString } }, shouldThrow: false, deviceLogger: logger })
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
							let freshDevice = await srvcDeviceReadById(device.id);
							processPublishData(msg, freshDevice!);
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
						handleError({ err, metadata: { device: { id: device.id, connectionString: device.ConnectionPolicy.connectionString } }, shouldLog: true, shouldThrow: false, deviceLogger: logger })
					}
				});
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
			else {
				new ServerError('Invalid Websocket Protocol, Secure Network Breach.', ErrorCodes.BAD_GATEWAY)
			}
		} catch (err) {
			handleError({ err, isFatal: true, shouldThrow: false });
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
		serverLogger.warn("Socket Server is being terminated for device with ID: " + device.ConnectionPolicy.connectionString, { operation: 'Connection', context: { device: { id: device.id, deviceName: device.deviceName, serialNumber: device.serialNumber } } });
		wss.clients.forEach((socket: any) => {
			serverLogger.warn("Socket Client Closing:" + socket.name); //w.station + ' Connection Closed Securely with the following payload: ' + JSON.stringify(pendingReq));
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
					serverLogger.error("Websocket Error: " + err, { operation: 'Message', context: { payload, device: { id: station.id, deviceName: station.deviceName } } });
					reject(err);
				} else {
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
