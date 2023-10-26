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

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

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
				...req.body.device
			}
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
				...req.body.device
			}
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
