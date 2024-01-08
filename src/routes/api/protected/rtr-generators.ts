// import { $Enums, Device } from "../../../data/prisma/generated/mongoClient";
// import express, { NextFunction, Request, Response } from "express";

// import { mongo } from "../../../data/prisma";
// import { serverLogger } from "../../../middleware/logger/serverLogger";

// const router = express.Router();
// router.post("/OcppGenerator", async (req: Request, res: Response, next: NextFunction) => {
// 	try {
// 		await mongo.$transaction(async (prismaTx) => {
// 			let batchSize = 100
// 			let body: {
// 				numberOfDevices: number;
// 				deviceBaseName: string;
// 				itemId: string;
// 				projectId: string;
// 				baseSerialNumber: string;
// 				startIndex?: number;
// 				[key: string]: any;
// 			} = req.body;
// 			serverLogger.info(JSON.stringify(body, null, 2));
// 			let devicePromises: Promise<any>[] = [];
// 			let item = await prismaTx.item.findFirst({
// 				where: {
// 					id: body.itemId,
// 				},
// 				include: {
// 					ItemConfiguration: true,
// 				}
// 			})
// 			if(!item){
// 				throw new Error("Item not found!");
// 			}
// 			let devices: Device[] = [];
// 			serverLogger.info("Device Creation started!")
// 			for (let i = body.startIndex || 1; i < ((body.startIndex || 1) + body.numberOfDevices); ++i) {
// 				serverLogger.info(i);
// 				devicePromises.push(
// 					prismaTx.device.create({
// 						data: {
// 							deviceName: body.deviceBaseName + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
// 							projectId: body.projectId,
// 							serialNumber: body.baseSerialNumber + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
// 							Item: {
// 								connect: {
// 									id: body.itemId,
// 								},
// 							}, //! Add AccessPolicy here!
// 						},
// 					})
// 				);
// 				if(i%batchSize===0){
// 					devices = [...devices, ...(await Promise.all(devicePromises))]
// 					serverLogger.info("Device Batch #" + (i/batchSize) + " has been created");
// 					devicePromises = [];
// 				}
// 			}
// 			if(devicePromises.length){
// 				devices = [...devices, ...(await Promise.all(devicePromises))]
// 			}
// 			serverLogger.info("Devices Successfully created!");
// 			let promises: Promise<any>[] = [];
// 			serverLogger.info("Connection policy and component Creation started!")
// 			for (let index = 0; index<devices.length; index++) {
// 				promises.push(
// 					prismaTx.connectionPolicy.create({
// 						data: {
// 							connectionString: "/ocpp/device/" + devices[index].id,
// 							deviceId: devices[index].id,
// 							communicationPolicyId: item.communicationPolicyId,
// 							communicationType: "OCPP",
// 							connectionType: "WEBSOCKET",
// 						},
// 					})
// 				);
// 				if(item.ItemConfiguration){
// 					for (let j = 1; j <= (item.ItemConfiguration?.componentCount || 1); ++j) {
// 						promises.push(
// 							prismaTx.component.create({
// 								data: {
// 									deviceId: devices[index].id,
// 									componentState: "AVAILABLE",
// 									metadata: {
// 										connectorNumber: j,
// 									},
// 									componentNumber: j
// 								},
// 							})
// 						);
// 					}
// 				}
// 				if(index%batchSize === 0 && index!==0){
// 					await Promise.all(promises);
// 					serverLogger.info("Connection policy and component Batch #" + (index/batchSize) + " has been created");
// 					promises = [];
// 				}
// 			}
// 			if(promises.length){
// 				await Promise.all(promises);
// 			}
// 			serverLogger.info("All Ocpp devices have been generated");
// 			res.status(200).json({ message: "All Ocpp devices have been generated", devices: devices });
// 		}, {
// 			timeout: 30000000,
// 			maxWait: 30000000
// 		});
// 	} catch (err) {
// 		serverLogger.error(err);
// 	}
// });

// router.post("/WebsocketGenerator", async (req: Request, res: Response, next: NextFunction) => {
// 	try {
// 		await mongo.$transaction(async (prismaTx) => {
// 			let batchSize = 100
// 			let body: {
// 				numberOfDevices: number;
// 				deviceBaseName: string;
// 				itemId: string;
// 				projectId: string;
// 				baseSerialNumber: string;
// 				startIndex?: number;
// 				[key: string]: any;
// 			} = req.body;
// 			serverLogger.info(JSON.stringify(body, null, 2));
// 			let devicePromises: Promise<any>[] = [];
// 			let item = await prismaTx.item.findFirst({
// 				where: {
// 					id: body.itemId,
// 				},
// 				include: {
// 					ItemConfiguration: true,
// 				}
// 			})
// 			if(!item){
// 				throw new Error("Item not found!");
// 			}
// 			let devices: Device[] = [];
// 			serverLogger.info("Device Creation started!")
// 			for (let i = body.startIndex || 1; i < ((body.startIndex || 1) + body.numberOfDevices); ++i) {
// 				serverLogger.info(i);
// 				devicePromises.push(
// 					prismaTx.device.create({
// 						data: {
// 							deviceName: body.deviceBaseName + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
// 							projectId: body.projectId,
// 							serialNumber: body.baseSerialNumber + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
// 							Item: {
// 								connect: {
// 									id: body.itemId,
// 								},
// 							}, //! Add AccessPolicy here!
// 						},
// 					})
// 				);
// 				if(i%batchSize===0){
// 					devices = [...devices, ...(await Promise.all(devicePromises))]
// 					serverLogger.info("Device Batch #" + (i/batchSize) + " has been created");
// 					devicePromises = [];
// 				}
// 			}
// 			if(devicePromises.length){
// 				devices = [...devices, ...(await Promise.all(devicePromises))]
// 			}
// 			serverLogger.info("Devices Successfully created!");
// 			let promises: Promise<any>[] = [];
// 			serverLogger.info("Connection policy and component Creation started!")
// 			for (let index = 0; index<devices.length; index++) {
// 				promises.push(
// 					prismaTx.connectionPolicy.create({
// 						data: {
// 							connectionString: "/websocket/device/" + devices[index].id,
// 							deviceId: devices[index].id,
// 							communicationPolicyId: item.communicationPolicyId,
// 							communicationType: "WEBSOCKET",
// 							connectionType: "WEBSOCKET",
// 						},
// 					})
// 				);
// 				if(item.ItemConfiguration){
// 					for (let j = 1; j <= (item.ItemConfiguration?.componentCount || 1); ++j) {
// 						promises.push(
// 							prismaTx.component.create({
// 								data: {
// 									deviceId: devices[index].id,
// 									componentState: "AVAILABLE",
// 									metadata: {
// 										connectorNumber: j,
// 									},
// 									componentNumber: j
// 								},
// 							})
// 						);
// 					}
// 				}
// 				if(index%batchSize === 0 && index!==0){
// 					await Promise.all(promises);
// 					serverLogger.info("Connection policy and component Batch #" + (index/batchSize) + " has been created");
// 					promises = [];
// 				}
// 			}
// 			if(promises.length){
// 				await Promise.all(promises);
// 			}
// 			serverLogger.info("All Ocpp devices have been generated");
// 			res.status(200).json({ message: "All Ocpp devices have been generated", devices: devices });
// 		}, {
// 			timeout: 30000000,
// 			maxWait: 30000000
// 		});
// 	} catch (err) {
// 		serverLogger.error(err);
// 	}
// });

// export default router;
