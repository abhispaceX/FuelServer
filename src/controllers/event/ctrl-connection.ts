import { Application, Request } from "express";
import { Certificate, ConnectionPolicy, Device } from "../../data/prisma/generated/mongoClient";
import { WebSocket, WebSocketServer } from "ws";
import { serverLogger } from "../../middleware/logger/serverLogger";
import jwt from "jsonwebtoken";
import { popWebsocketClient, pushWebsocketClient, spawnWebsocketClient } from "../websockets";
import {
	ConnectionPolicyRelation,
	srvcCertificateReadFirstorThrow,
	srvcDeviceReadById,
	srvcDeviceReadByIdType,
	srvcDeviceReadMany,
	srvcDeviceUpdateMany,
	srvcMessagingPolicyReadFirst,
} from "../../data/services";

import { Server } from "http";
import { mongo } from "../../data/prisma";
import { isMongoId } from "../../middleware/route-validations";
import { getDeviceLogger } from "../../middleware/logger/deviceLogger";
import { CreateActionRequest, fillPayloadTemplateValues, handleActionRouting } from "../api/action";
import { ErrorCodes, ServerError, handleError } from "../../middleware/errors/errorHandler";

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

	let socketServer: Server = server.listen(ocppPort, () => {
		serverLogger.trace(`Socket Server started on port ${ocppPort}`);
	});

	socketServer.on("upgrade", async function upgrade(request: Request, socket: any, head: Buffer) {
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
			const deviceId = pathname
				.replace(/^\/+|\/+$/g, "")
				.split("/")
				.pop();
			if (!isMongoId(deviceId)) {
				throw new ServerError("Invalid DeviceID sent in the URL!", ErrorCodes.UNIQUE_KEY_VALIDATION);
			}
			const device = await srvcDeviceReadById(deviceId!);

			if (device?.Item?.isSecure) {
				if (accessToken) {
					let decoded: string | decodedWSToken = jwt.verify(accessToken, process.env.AUTH_SECRET!);
					if (typeof decoded === "string") throw new ServerError("Unauthorized Connection, Invalid Authorization Token. Structure Invalid.", ErrorCodes.AUTHENTICATION_FAILED, { request: request.url, accessToken: accessToken });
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
						throw new ServerError("Unauthorized Connection, Invalid Authorization Token. Structure Invalid.", ErrorCodes.AUTHENTICATION_FAILED, { request: request.url, accessToken: decoded });
					} else if (decoded.connectionString !== request.url.replace(/\/$/, "")) {
						throw new ServerError(
							"Unauthorized connection, Invalid Authorization Token. Connection String is not associated with this token.",
							ErrorCodes.AUTHENTICATION_FAILED, { request: request.url, accessToken: decoded.connectionString });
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
							throw new ServerError("Unauthorized Connection, Invalid Authorization Token. Certificate could not be authenticated.", ErrorCodes.AUTHENTICATION_FAILED, { request: request.url, accessToken: decoded.certificateId });
						} else if (global.wssDict[pathname] && global.wssDict[pathname].clients.size > 2) {
							throw new ServerError(pathname + " connection is not unauthorized, multiple logger connections tried to be established.", ErrorCodes.ACCESS_DENIED);
						}
					}

				} else {
					socket.destroy();
					throw new ServerError(pathname + " connection is not valid or unauthorized, socket connection destroyed.", ErrorCodes.AUTHENTICATION_FAILED);
				}
			}
			if (!global.wssDict[pathname]) {
				if (!device || !device.ConnectionPolicy?.connectionString) {
					throw new ServerError("Unauthorized Connection, Device is not recognized in the server.", ErrorCodes.ACCESS_DENIED);
				}
				if (device.provisionState !== "COMPLETED") {
					throw new ServerError(
						"Unprovisioned device is trying to connect to the server. First provision the device and then try connecting again.", ErrorCodes.ACCESS_DENIED
					);
				}
				const logger = getDeviceLogger(device);
				serverLogger.trace(`Initializing Websocket Server for Websocket Connection: ${device.ConnectionPolicy?.connectionString}`, { context: { deviceId: device.id } })
				logger?.trace(`Initializing Websocket Server for Websocket Connection: ${device.ConnectionPolicy?.connectionString}`, { deviceId: device.id, organizationId: device.organizationId, projectId: device.projectId })
				let wss: WebSocketServer = await spawnWebsocketClient(
					device.ConnectionPolicy!.connectionString,
					device as Device & { ConnectionPolicy: ConnectionPolicyRelation },
					pushWebsocketClient,
					popWebsocketClient,
					logger
				);
				global.wssDict[pathname] = wss;
			}
			global.wssDict[pathname].handleUpgrade(request, socket, head, async function done(ws: WebSocket) {
				try {
					global.wssDict[pathname].emit("connection", ws, request);
				} catch (err) {
					let msg = err ? err : new ServerError("Something went wrong when connecting to Server. Try reconnecting...", ErrorCodes.BAD_GATEWAY);
					if (typeof msg === "string") {
						ws.send(msg);
					}
					ws.close();
					handleError({ err, metadata: { ref: 'Websocket Connection Emit Failed', connectionString: pathname }, shouldThrow: false })
				}
			});
		} catch (err) {
			handleError({ err, metadata: { headers: request.headers, ip: request.ip, url: request.url }, shouldThrow: false })
		}
	});
}

export async function initiateDeviceConnections() {
	try {
		let devices = await srvcDeviceReadMany({
			where: {
				provisionState: "COMPLETED",
			}
		});
		const deviceIds = devices.map((device) => {
			return device.id;
		});
		const filteredDevices: any = deviceIds.filter((element) => element !== null);
		await srvcDeviceUpdateMany({
			data: {
				deviceStatus: "AVAILABLE",
			},
			where: {
				id: { in: filteredDevices },
				provisionState: "COMPLETED",
			},
		});
	} catch (err) {
		handleError({ err, shouldThrow: false, isFatal: true });
	}
}
export async function deActivateDeviceConnections() {
	try {
		let devices = await srvcDeviceReadMany({
			where: {
				provisionState: "COMPLETED",
			},
			include: {
				ConnectionPolicy: true,
			},
		});
		await mongo.$transaction(
			async (transaction) => {
				const deviceIds = devices.map((e) => e.id);
				const filteredDevices: any = deviceIds.filter((element) => element !== null);
				await srvcDeviceUpdateMany(
					{
						data: {
							deviceStatus: "UNAVAILABLE",
						},
						where: {
							id: { in: filteredDevices },
							provisionState: "COMPLETED",
						},
					},
					transaction
				);
			},
			{ maxWait: 3000, timeout: 20000 }
		);
	} catch (err) {
		handleError({ err, shouldThrow: false, shouldLog: true });
	}
}

export async function registerDevice(device: srvcDeviceReadByIdType, request: Request) {
	try {
		if (!device || !device.id || !device.ConnectionPolicy?.connectionString) {
			throw new ServerError("Device Configuration is invalid, Something went Wrong.");
		}
		serverLogger.info('Registration Request Initiated by device: ' + device.id)
		let messagingPolicy = await srvcMessagingPolicyReadFirst({
			where: { communicationPolicyId: device?.Item?.communicationPolicyId, policyType: "REGISTER" },
			select: {
				topic: true,
			},
		});
		if (!messagingPolicy) throw new ServerError('Invalid Device Configuration, Could not find Appropriate Messaging Policy of type "Register".');
		const payloadData: Record<string, any> = {
			// Data to be used for replacing values in the payload template
			device: device.id,
			deviceId: device.id,
			operation: {
				removeQuotes: (string: any) => {
					return string;
				},
			},
		};
		let topic = messagingPolicy?.topic ? fillPayloadTemplateValues(messagingPolicy?.topic, payloadData).result : null;
		if (!topic) throw new ServerError("Invalid Messaging Policy topic format. Something went Wrong.");
		let actionPayload: CreateActionRequest = {
			action: [
				{
					topic: topic,
					payload: {
						...request.query,
						...request.body,
					},
					options: {
						qos: 1,
						retain: true,
						isForwardPayload: false,
					},
				},
			],
			isUserGenerated: true,
			isAutomated: false,
			actionType: "CONNECTION",
		};
		let action: any = await handleActionRouting(actionPayload);
		if (!action) throw new ServerError("Action Could not be processed, Something went Wrong.");
		serverLogger.info('Registration Action Successful', { context: { confMessage: action[0]?.value[0]?.value?.confMessage, device: { id: device.id, deviceName: device.deviceName, connectionString: device.ConnectionPolicy.connectionString } } })
		return action;
	}
	catch (err) {
		handleError({ err, shouldThrow: true });
	}
}
