import { $Enums, Device } from "../../data/prisma/generated/mongoClient";
import { createManyDevice, createOneDevice, deleteOneDevice, readManyDevice, updateOneDevice } from "../../data/services/srvc-device";
import {
	ctrlCreateDevice,
	ctrlCreateManyDevice,
	ctrlDeleteDevice,
	ctrlDeleteManyDevice,
	ctrlReadDevice,
	ctrlReadManyDevice,
	ctrlUpdateDevice,
	ctrlUpdateManyDevice,
} from "../../controllers/api/ctrl-mongo";
import express, { NextFunction, Request, Response } from "express";

import { basename } from "path";
import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/OcppGenerator", async (req: Request, res: Response, next: NextFunction) => {
	try {
		await mongo.$transaction(async (prismaTx) => {
			let batchSize = 100
			let body: {
				numberOfDevices: number;
				deviceBaseName: string;
				itemId: string;
				projectId: string;
				baseSerialNumber: string;
				startIndex?: number;
				[key: string]: any;
			} = req.body;
			serverLogger.info(JSON.stringify(body, null, 2));
			let devicePromises: Promise<any>[] = [];
			let item = await prismaTx.item.findFirst({
				where: {
					id: body.itemId,
				},
				include: {
					ItemConfiguration: true,
				}
			})
			if(!item){
				throw new Error("Item not found!");
			}
			let devices: Device[] = [];
			serverLogger.info("Device Creation started!")
			for (let i = body.startIndex || 1; i < ((body.startIndex || 1) + body.numberOfDevices); ++i) {
				serverLogger.info(i);
				devicePromises.push(
					prismaTx.device.create({
						data: {
							deviceName: body.deviceBaseName + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
							projectId: body.projectId,
							serialNumber: body.baseSerialNumber + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
							Item: {
								connect: {
									id: body.itemId,
								},
							}, //! Add AccessPolicy here!
						},
					})
				);
				if(i%batchSize===0){
					devices = [...devices, ...(await Promise.all(devicePromises))]
					serverLogger.info("Device Batch #" + (i/batchSize) + " has been created");
					devicePromises = [];
				}
			}
			if(devicePromises.length){
				devices = [...devices, ...(await Promise.all(devicePromises))]
			}
			serverLogger.info("Devices Successfully created!");
			let promises: Promise<any>[] = [];
			serverLogger.info("Connection policy and asset Creation started!")
			for (let index = 0; index<devices.length; index++) {
				promises.push(
					prismaTx.connectionPolicy.create({
						data: {
							connectionString: "/ocpp/device/" + devices[index].id,
							deviceId: devices[index].id,
							communicationPolicyId: item.communicationPolicyId,
							communicationType: "OCPP",
							connectionType: "WEBSOCKET",
						},
					})
				);
				for (let j = 1; j <= (item.ItemConfiguration.assetCount || 1); ++j) {
					promises.push(
						prismaTx.asset.create({
							data: {
								deviceId: devices[index].id,
								assetState: "AVAILABLE",
								itemConfigurationId: item.itemConfigurationId,
								metadata: {
									connectorNumber: j,
								},
							},
						})
					);
				}
				if(index%batchSize === 0 && index!==0){
					await Promise.all(promises);
					serverLogger.info("Connection policy and asset Batch #" + (index/batchSize) + " has been created");
					promises = [];
				}
			}
			if(promises.length){
				await Promise.all(promises);
			}
			serverLogger.info("All Ocpp devices have been generated");
			res.status(200).json({ message: "All Ocpp devices have been generated", devices: devices });
		}, {
			timeout: 30000000,
			maxWait: 30000000
		});
	} catch (err) {
		serverLogger.error(err);
	}
});

router.post("/WebsocketGenerator", async (req: Request, res: Response, next: NextFunction) => {
	try {
		await mongo.$transaction(async (prismaTx) => {
			let batchSize = 100
			let body: {
				numberOfDevices: number;
				deviceBaseName: string;
				itemId: string;
				projectId: string;
				baseSerialNumber: string;
				startIndex?: number;
				[key: string]: any;
			} = req.body;
			serverLogger.info(JSON.stringify(body, null, 2));
			let devicePromises: Promise<any>[] = [];
			let item = await prismaTx.item.findFirst({
				where: {
					id: body.itemId,
				},
				include: {
					ItemConfiguration: true,
				}
			})
			if(!item){
				throw new Error("Item not found!");
			}
			let devices: Device[] = [];
			serverLogger.info("Device Creation started!")
			for (let i = body.startIndex || 1; i < ((body.startIndex || 1) + body.numberOfDevices); ++i) {
				serverLogger.info(i);
				devicePromises.push(
					prismaTx.device.create({
						data: {
							deviceName: body.deviceBaseName + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
							projectId: body.projectId,
							serialNumber: body.baseSerialNumber + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
							Item: {
								connect: {
									id: body.itemId,
								},
							}, //! Add AccessPolicy here!
						},
					})
				);
				if(i%batchSize===0){
					devices = [...devices, ...(await Promise.all(devicePromises))]
					serverLogger.info("Device Batch #" + (i/batchSize) + " has been created");
					devicePromises = [];
				}
			}
			if(devicePromises.length){
				devices = [...devices, ...(await Promise.all(devicePromises))]
			}
			serverLogger.info("Devices Successfully created!");
			let promises: Promise<any>[] = [];
			serverLogger.info("Connection policy and asset Creation started!")
			for (let index = 0; index<devices.length; index++) {
				promises.push(
					prismaTx.connectionPolicy.create({
						data: {
							connectionString: "/websocket/device/" + devices[index].id,
							deviceId: devices[index].id,
							communicationPolicyId: item.communicationPolicyId,
							communicationType: "WEBSOCKET",
							connectionType: "WEBSOCKET",
						},
					})
				);
				for (let j = 1; j <= (item.ItemConfiguration.assetCount || 1); ++j) {
					promises.push(
						prismaTx.asset.create({
							data: {
								deviceId: devices[index].id,
								assetState: "AVAILABLE",
								itemConfigurationId: item.itemConfigurationId,
								metadata: {
									connectorNumber: j,
								},
							},
						})
					);
				}
				if(index%batchSize === 0 && index!==0){
					await Promise.all(promises);
					serverLogger.info("Connection policy and asset Batch #" + (index/batchSize) + " has been created");
					promises = [];
				}
			}
			if(promises.length){
				await Promise.all(promises);
			}
			serverLogger.info("All Ocpp devices have been generated");
			res.status(200).json({ message: "All Ocpp devices have been generated", devices: devices });
		}, {
			timeout: 30000000,
			maxWait: 30000000
		});
	} catch (err) {
		serverLogger.error(err);
	}
});

router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await ctrlCreateDevice(req.body);
		res.status(200).json({
			message: "Device Successfully Generated",
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await ctrlCreateManyDevice(req.body);
		res.status(200).json({
			message: "Devices Successfully Generated",
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let devices = await ctrlReadManyDevice(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(devices));
		res.status(200).json({
			message: "Devices Read Successfully",
			cache: false,
			data: devices,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/read/one/:deviceId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			device: {
				where: { id: req.params.deviceId },
				...req.body.device,
			},
		};
		let device = await ctrlReadDevice(readInput);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device));
		res.status(200).json({
			message: "Device Read Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:deviceId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.device.where = {
			id: req.params.deviceId,
		};
		let device = await ctrlUpdateDevice(req.body);
		res.status(200).json({
			message: "Device Updated Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/one/:deviceId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			device: {
				where: { id: req.params.deviceId },
				...req.body.device,
			},
		};
		let device = await ctrlDeleteDevice(deleteInput);
		res.status(200).json({
			message: "Device Deleted Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await ctrlUpdateManyDevice(req.body);
		res.status(200).json({
			message: "Devices Updated Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await ctrlDeleteManyDevice(req.body);
		res.status(200).json({
			message: "Devices Deleted Successfully",
			cache: false,
			data: device,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router;
