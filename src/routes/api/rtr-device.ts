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

import { $Enums } from "../../data/prisma/generated/mongoClient";
import { basename } from "path";
import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/OcppGenerator", (req: Request, res: Response, next: NextFunction) => {
	try {
		mongo.$transaction(async (mongoTx) => {
			let body: {
				numberOfDevices: number;
				deviceBaseName: string;
				itemId: string;
				projectId: string;
				baseSerialNumber: string;
				startIndex?: number;
				[key: string]: any;
			} = req.body;
			let devicePromises: Promise<any>[] = [];
			for (let i = body.startIndex || 1; i <= body.numberOfDevices; ++i) {
				devicePromises.push(
					mongoTx.device.create({
						data: {
							deviceName: body.deviceBaseName + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
							projectId: body.projectId,
							serialNumber: body.baseSerialNumber + i.toLocaleString(undefined, { minimumIntegerDigits: 3 }).replace(",", ""),
							Item: {
								connect: {
									id: body.itemId,
								},
							},
						},
						include: {
							Item: {
								include: {
									ItemConfiguration: true,
								},
							},
						},
					})
				);
			}
			serverLogger.info("Device Creation started!")
			let devices = await Promise.all(devicePromises);
			serverLogger.info("Devices Successfully created!")
			let promises: Promise<any>[] = [];
			for (let device of devices) {
				promises.push(
					mongoTx.connectionPolicy.create({
						data: {
							connectionString: device.id,
							deviceId: device.id,
							communicationPolicyId: device.Item.communicationPolicyId,
							communicationType: "OCPP",
							connectionType: "WEBSOCKET",
						},
					})
				);
				for (let j = 1; j <= (device.Item.ItemConfiguration.assetCount || 1); ++j) {
					promises.push(
						mongoTx.asset.create({
							data: {
								deviceId: device.id,
								assetState: "AVAILABLE",
								itemConfigurationId: device.Item.itemConfigurationId,
								metadata: {
									connectorNumber: j,
								},
							},
						})
					);
				}
			}
			serverLogger.info("Connection policy and asset Creation started!")
			await Promise.all(promises);
			serverLogger.info("All Ocpp devices have been generated");
			res.status(200).json({ message: "All Ocpp devices have been generated", devices: devices });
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
