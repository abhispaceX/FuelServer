import { createManyDevice, createOneDevice, deleteOneDevice, readManyDevice, updateOneDevice } from '../../data/services/srvc-device';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { mongo } from '../../data/prisma';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();

router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item: any = await mongo.item.findFirstOrThrow({
			where: { name: req.body?.item?.id },
		});
		let modDeviceCreate = req.body;
		modDeviceCreate.item = { id: item.id };
		let device = await createOneDevice(modDeviceCreate);
		serverLogger.info("Device Created Successfully: " + device.id);
		res.status(200).json({ message: "Device Created Successfully: " + device.id, cache: false, data: device });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await createManyDevice(req.body);
		serverLogger.info("Device Created Successfully: " + device);
		res.status(200).json({ message: "Device Created Successfully: " + device, cache: false, data: device });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await readManyDevice(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device), 60);
		serverLogger.info("Devices Read Successfully");
		res.status(200).json({ message: "Devices Read Successfully", cache: false, data: device });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/read/one/:deviceId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await mongo.device.findFirst({
			where: {
				id: req.params.deviceId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(device));
		serverLogger.info("Device: " + JSON.stringify(device));
		res.status(200).json({ message: "Device Read Successfully", cache: false, data: device });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:deviceId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device: any = await mongo.device.update({where: {id: req.params.deviceId}, data: {...req.body}});
		serverLogger.info("Device Deleted Successfully: " + device.id);
		res.status(200).json({ message: "Device Updated Successfully: " + device.id, cache: false, data: device });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/one/:deviceId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device: any = await deleteOneDevice(req.body)
		serverLogger.info("Device Deleted Successfully: " + device.id);
		res.status(200).json({ message: "Device Deleted Successfully: " + device.id, cache: false, data: device });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device: any = await mongo.device.updateMany(req.body)
		serverLogger.info(device.count + " Devices Updated Successfully: ");
		res.status(200).json({ message: device.count + " Devices Updated Successfully: ", cache: false, data: device });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device: any = await mongo.device.deleteMany(req.body)
		serverLogger.info(device.count + " Devices Deleted Successfully: ");
		res.status(200).json({ message: device.count + " Devices Deleted Successfully: ", cache: false, data: device });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router