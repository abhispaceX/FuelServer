import { Application, Request } from "express";
import { Certificate, ConnectionPolicy, Device } from "../../data/prisma/generated/mongoClient";
import { WebSocket, Server as WsServer } from "ws";
import jwt, { JwtPayload } from "jsonwebtoken";
import { popWebsocketClient, pushWebsocketClient, spawnWebsocketClient } from "../websockets";
import {
	srvcCertificateRead,
	srvcCertificateReadById,
	srvcCertificateReadFirstorThrow,
	srvcDeviceReadById,
	srvcDeviceReadMany,
	srvcDeviceUpdate,
	srvcDeviceUpdateMany,
} from "../../data/services";

import { Server } from "http";
import { logger } from "wavefuel-utils";
import { mongo } from "../../data/prisma";
import path from "path";
import { serverLogger } from "../../middleware/logger/serverLogger";

type decodedWSToken = {
	deviceId?: string;
	connectionString?: string;
	certificateARN?: string;
	certificateId?: string;
	certificatePEM?: string;
	privateKey?: string;
	publicKey?: string;
	connectionPolicyId?: string;
	[key: string]: any;
	iss?: string | undefined;
	sub?: string | undefined;
	aud?: string | string[] | undefined;
	exp?: number | undefined;
	nbf?: number | undefined;
	iat?: number | undefined;
	jti?: string | undefined;
};

/**
 * It initiates websocket server based on the port specified in the environment variable OCPPPORT. Else, it is defaulted to port 3080.
 *
 * @function
 * @exports
 * @param {Application} server - Express Server Application.
 *
 * @throws {Error} If there is an error while initiating websockets, it will throw an error.
 */
export function initiateWebsocketServer(server: Application) {
	/**
	 * Websocket Server Initialization
	 **/
	const ocppPort: number = parseFloat(process.env.OCPPPORT || "3080");

	let socketServer: Server = server.listen(ocppPort | 3080, () => {
		serverLogger.info(`Socket Server started on port ${ocppPort}`);
	});

	socketServer.on("upgrade", function upgrade(request: Request, socket: any, head: Buffer) {
		/**
		 * Whenever a websocket connects to server, this function will verify if the connection is valid or not. If valid, it will connect the websocket to its respective server.
		 *
		 * @function
		 * @param {Request} request - Express Request object containing client request information.
		 * @param {any} socket - Express Request object containing client reqveruest information.
		 * @param {Application} server - Express Request object containing client request information.
		 *
		 * @throws {Error} If there is an error while initiating websockets, it will throw an error.
		 */
		try {
			const accessToken = request.headers["authorization"];
			// Verifying the token
			let pathname: string = request.url.replace(/\/$/, "");
			serverLogger.info(pathname + " is trying to connect to the server.");
			//wsrateLimit(socket) //!Needs to be Reviewed before Production
			if (global.wssDict[pathname] && accessToken) {
				global.wssDict[pathname].handleUpgrade(request, socket, head, async function done(ws: WebSocket) {
					try {
						let decoded: string | decodedWSToken = jwt.verify(accessToken, process.env.AUTH_SECRET!);
						if (typeof decoded === "string") throw new Error("Unauthorized Connection, Invalid Authorization Token. Structure Invalid.");
						if (
							!(
								decoded.deviceId &&
								decoded.certificateARN &&
								decoded.certificateId &&
								decoded.certificatePEM &&
								decoded.connectionString &&
								decoded.deviceId &&
								decoded.connectionPolicyId &&
								decoded.privateKey &&
								decoded.publicKey
							)
						) {
							throw new Error("Unauthorized Connection, Invalid Authorization Token. Structure Invalid.");
						} else if (decoded.connectionString !== request.url.replace(/\/$/, "")) {
							throw new Error(
								"Unauthorized connection, Invalid Authorization Token. Connection String is not associated with this token."
							);
						} else {
							let certificate: Certificate = await srvcCertificateReadFirstorThrow({ where: { certificateId: decoded.certificateId } });
							if (
								!(
									certificate &&
									certificate.accessToken === accessToken &&
									decoded.privateKey === certificate.privateKey &&
									decoded.certificatePEM === certificate.certificatePEM &&
									decoded.publicKey === certificate.publicKey
								)
							) {
								throw new Error("Unauthorized Connection, Invalid Authorization Token.");
							} else if (global.wssDict[pathname].clients.size > 2) {
								throw new Error(pathname + " connection is not unauthorized, multiple logger connections tried to be established.");
							} else {
								global.wssDict[pathname].emit("connection", ws, request);
							}
						}
					} catch (err: any) {
						let msg = err ? err : "Something went wrong when connecting to Server. Try reconnecting...";
						if (typeof msg === "string") {
							ws.send(msg);
						}
						ws.close();
						serverLogger.error(err);
					}
				});
			} else {
				socket.destroy();
				serverLogger.info(pathname + " connection is not valid or unauthorized, socket connection destroyed.");
			}
		} catch (err) {
			serverLogger.error(err);
		}
	});
}

/**
 * It spawns various types of connection means through which devices can connect to the server.
 * Example: Websockets
 *
 * @function
 * @exports
 *
 * @throws {Error} If there is an error while initiating websockets, it will throw an error.
 */
export async function generateDeviceConnections(device: Device & { ConnectionPolicy: ConnectionPolicy }, transaction: any) {
	if (device.ConnectionPolicy?.connectionString) {
		let name: string = device.ConnectionPolicy?.connectionString;
		const deviceRoot = path.join(__dirname, "../../../logs/" + device.ConnectionPolicy.connectionString);
		const deviceLogger = logger.initiateLogger(deviceRoot, true);
		if (device.ConnectionPolicy.communicationType === "WEBSOCKET" && device.ConnectionPolicy.connectionType === "WEBSOCKET") {
			let wss: WsServer = await spawnWebsocketClient(
				device.ConnectionPolicy?.connectionString,
				device as Device & { ConnectionPolicy: ConnectionPolicy },
				pushWebsocketClient,
				popWebsocketClient,
				deviceLogger
			);
			global.wssDict[name] = wss;
		}
		serverLogger.info(`Available ${device.ConnectionPolicy.communicationType} Connection: ${name}`);
		deviceLogger.info(`Connection Initiated ${device.ConnectionPolicy.communicationType} Connection: ${name}`);
		return device.id;
	} else {
		serverLogger.error(device.deviceName + " has no appropriate Connection String, cannot create a Sync Event.");
		return null;
	}
}

export async function initiateDeviceConnections() {
	try {
		let devices = await srvcDeviceReadMany({
			where: {},
			include: {
				ConnectionPolicy: true,
			},
		});
		await mongo.$transaction(
			async (transaction) => {
				const deviceIds = await Promise.all(
					devices.map(async (device) => {
						return await generateDeviceConnections(device as Device & { ConnectionPolicy: ConnectionPolicy }, transaction);
					})
				);
				const filteredDevices: any = deviceIds.filter((element) => element !== null);
				await srvcDeviceUpdateMany(
					{
						data: {
							deviceStatus: "AVAILABLE",
						},
						where: {
							id: { in: filteredDevices },
						},
					},
					transaction
				);
			},
			{ maxWait: 3000, timeout: 20000 }
		);
	} catch (err) {
		serverLogger.error(err);
	}
}
export async function deActivateDeviceConnections() {
	try {
		let devices = await srvcDeviceReadMany({
			where: {},
			include: {
				ConnectionPolicy: true,
			},
		});
		await mongo.$transaction(
			async (transaction) => {
				const deviceIds = devices.map(e => e.id);
				const filteredDevices: any = deviceIds.filter((element) => element !== null);
				await srvcDeviceUpdateMany(
					{
						data: {
							deviceStatus: "UNAVAILABLE",
						},
						where: {
							id: { in: filteredDevices },
						},
					},
					transaction
				);
			},
			{ maxWait: 3000, timeout: 20000 }
		);
	} catch (err) {
		serverLogger.error(err);
	}
}
