import { ConnectionPolicy, Device } from "../../data/prisma/generated/mongoClient";
import { WebSocket, Server as WsServer } from "ws";
import { popWebsocketClient, pushWebsocketClient, spawnWebsocketClient } from "../websockets";

import { Application } from "express";
import { Server } from "http";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { spawnOcppClient } from "../ocpp";
import { srvcDeviceUpdate } from "../../data/services";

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
		 * @param {any} socket - Express Request object containing client request information.
		 * @param {Application} server - Express Request object containing client request information.
		 *
		 * @throws {Error} If there is an error while initiating websockets, it will throw an error.
		 */
		try {
			let pathname: string = request.url.replace(/\/$/, "");
			serverLogger.info(pathname + " is trying to connect to the server.");
			//wsrateLimit(socket) //!Needs to be Reviewed before Production
			if (Object.keys(global.wssDict).includes(pathname)) {
				global.wssDict[pathname].handleUpgrade(request, socket, head, function done(ws: WebSocket) {
					if (global.wssDict[pathname].clients.size > 2) {
						serverLogger.info(pathname + " connection is not unauthorized, multiple logger connections tried to be established.");
						ws.send(pathname + " connection is not unauthorized, multiple logger connections tried to be established.");
						ws.close();
					} else {
						global.wssDict[pathname].emit("connection", ws, request);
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
export async function generateDeviceSyncLink(device: Device & { ConnectionPolicy: ConnectionPolicy }) {
	if (device.ConnectionPolicy?.connectionString) {
		let name: string = device.ConnectionPolicy?.connectionString;
		// if (device.ConnectionPolicy.communicationType === "OCPP" && device.ConnectionPolicy.connectionType === "WEBSOCKET") {
		// 	let wss: WsServer = spawnOcppClient(
		// 		device.ConnectionPolicy?.connectionString,
		// 		device as Device & { ConnectionPolicy: ConnectionPolicy },
		// 		pushWebsocketClient,
		// 		popWebsocketClient
		// 	);
		// 	global.wssDict[name] = wss;
		// } else if (device.ConnectionPolicy.communicationType === "WEBSOCKET" && device.ConnectionPolicy.connectionType === "WEBSOCKET") {
		// 	let wss: WsServer = spawnWebsocketClient(
		// 		device.ConnectionPolicy?.connectionString,
		// 		device as Device & { ConnectionPolicy: ConnectionPolicy },
		// 		pushWebsocketClient,
		// 		popWebsocketClient
		// 	);
		// 	global.wssDict[name] = wss;
		// }
		srvcDeviceUpdate({
			data: {
				deviceStatus: "AVAILABLE",
			},
			where: {
				id: device.id,
			},
		});
		serverLogger.info(`Available ${device.ConnectionPolicy.communicationType} Connection: ${name}`);
	} else {
		serverLogger.error(device.deviceName + " has no appropriate Connection String, cannot create a Sync Event.");
	}
}

export function initiateDeviceConnections() {
	mongo.device
		.findMany({
			where: {},
			include: {
				ConnectionPolicy: true,
			},
		})
		.then((devices) => {
			Promise.all(
				devices.map(async device => {
					generateDeviceSyncLink(device as Device & { ConnectionPolicy: ConnectionPolicy });
				})
			)
		})
		.catch((err) => {
			serverLogger.error(err);
		});
}
