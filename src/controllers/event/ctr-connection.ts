import { ConnectionPolicy, Device } from "../../data/prisma/generated/mongoClient";
import { popWebsocketClient, pushWebsocketClient, spawnWebsocketClient } from "../websockets";

import { Application } from "express";
import { WebSocket } from "ws";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { spawnOcppClient } from "../ocpp";
import { updateOneDevice } from "../../data/services";

export function initiateWebsocketServer(server: Application) {
	/**
	 * Websocket Server Initialization
	 **/
	const ocppPort: number = parseFloat(process.env.OCPPPORT || "3080");

	let socketServer = server.listen((ocppPort | 3080), () => {
		serverLogger.info(`Socket Server started on port ${ocppPort}`);
	});

	socketServer.on("upgrade", function upgrade(request: Request, socket: any, head: Buffer) {
		try {
			let pathname = request.url.replace(/\/$/, "");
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

export function initiateDeviceConnections() {
	mongo.device
		.findMany({
			where: {},
			include: {
				ConnectionPolicy: true,
			},
		})
		.then((devices) => {
			for (let device of devices) {
				if (device.ConnectionPolicy?.connectionString) {
					let name = device.ConnectionPolicy?.connectionString;
					if (device.ConnectionPolicy.communicationType === "OCPP" && device.ConnectionPolicy.connectionType === "WEBSOCKET") {
						let wss = spawnOcppClient(
							device.ConnectionPolicy?.connectionString,
							device as Device & { ConnectionPolicy: ConnectionPolicy },
							pushWebsocketClient,
							popWebsocketClient
						);
						global.wssDict[name] = wss;
					} else if (device.ConnectionPolicy.communicationType === "WEBSOCKET" && device.ConnectionPolicy.connectionType === "WEBSOCKET") {
						let wss = spawnWebsocketClient(
							device.ConnectionPolicy?.connectionString,
							device as Device & { ConnectionPolicy: ConnectionPolicy },
							pushWebsocketClient,
							popWebsocketClient
						);
						global.wssDict[name] = wss;
					}
					serverLogger.info(`Available ${device.ConnectionPolicy.communicationType} Connection: ${name}`);
					updateOneDevice({
						device: {
							data: {
								deviceStatus: "AVAILABLE",
							},
							where: {
								id: device.id,
							},
						},
					});
				} else {
					serverLogger.error(device.deviceName + " has no appropriate Connection String, cannot create a Sync Event.");
				}
			}
		})
		.catch((err) => {
			serverLogger.error(err);
		});
}

// export function initiateOCPPServers() {
// 	readManyDevice({
// 		device: {
// 			where: {
// 				ConnectionPolicy: {
// 					communicationType: "OCPP",
// 					connectionType: "WEBSOCKET", //! Later make it communictionType
// 				},
// 			},
// 			include: {
// 				ConnectionPolicy: {
// 					include: {
// 						CommunicationPolicy: true,
// 					},
// 				},
// 			},
// 		},
// 	})
// 		.then((devices: (Device & { ConnectionPolicy?: ConnectionPolicy })[]) => {
// 			for (let device of devices) {
// 				if (device.ConnectionPolicy?.connectionString) {

// 				} else {
// 					serverLogger.error(device.deviceName + " has no Provider, therefore cannot create a Websocket Link.");
// 				}
// 			}
// 		})
// 		.catch((err) => {
// 			serverLogger.error(err);
// 		});
// 	// ChargingStation.watch().on("change", (change) => { //! To have a watch we need to use apollo-server of graphql.
// 	// 	if (change.operationType === "insert") {
// 	// 		Device.findById(change.fullDocument.deviceId)
// 	// 			.populate("assetId")
// 	// 			.then((device) => {
// 	// 				let wss = spawnClient(
// 	// 					"/ocpp/v1.6J/" + device.providerName + "/" + change.fullDocument.boxSerialNumber,
// 	// 					device.assetId,
// 	// 					device,
// 	// 					pushOcppClient,
// 	// 					popOcppClient
// 	// 				);
// 	// 				let name = "/ocpp/v1.6J/" + device.providerName + "/" + change.fullDocument.boxSerialNumber;
// 	// 				global.wssOcppDict[name] = wss;
// 	// 				serverLogger.info("Available Socket Connections: " + name);
// 	// 			})
// 	// 			.catch((err) => {
// 	// 				serverLogger.error(err);
// 	// 			});
// 	// 	} else if (change.operationType === "update") {
// 	// 		serverLogger.info("ChargingStation " + change.documentKey._id.toString() + " was updated: " + JSON.stringify(change.updateDescription));
// 	// 	} else {
// 	// 		return;
// 	// 		// serverLogger.info('Reinitiating ocpp servers...');
// 	// 		// let wssKeys = Object.keys(wsDict);
// 	// 		// cleanup().then(() => {
// 	// 		//     wssKeys.forEach((key, index) => {
// 	// 		//         wsDict[key].clients.forEach((socket) => {
// 	// 		//             socket.close();
// 	// 		//         });
// 	// 		//         setTimeout(() => {
// 	// 		//             // Second sweep, hard close
// 	// 		//             // for everyone who's left
// 	// 		//             wsDict[key].clients.forEach((socket) => {
// 	// 		//                 if ([socket.OPEN, socket.CLOSING].includes(socket.readyState)) {
// 	// 		//                     socket.terminate();
// 	// 		//                 }
// 	// 		//             });
// 	// 		//         }, 10000);
// 	// 		//     });
// 	// 		//     reInitiateOCPPServers();
// 	// 		// })
// 	// 	}
// 	// });
// }
