import { createManyItem, createOneItem, deleteOneItem, readManyItem, updateOneItem } from "../../data/services/srvc-item";
import { createOneItemType, readManyItemType } from "../../data/services/srvc-itemType";
import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { logger } from "wavefuel-utils";
import { mongo } from "../../data/prisma";
import { readManyCommunicationPolicy } from "../../data/services/srvc-communicationPolicy";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType: any = await mongo.itemType.findFirstOrThrow({
			where: { name: req.body?.itemType?.name },
		});
		let communicationPolicy: any = await mongo.communicationPolicy.findFirstOrThrow({
			where: { name: req.body?.communicationPolicy?.name },
		});
		let modItemCreate = req.body;
		modItemCreate.itemType = { id: itemType.id };
		modItemCreate.communicationPolicy = { id: communicationPolicy.id };
		let item = await createOneItem(modItemCreate);
		serverLogger.info("Item Created Successfully: " + item.id);
		res.status(200).json({ message: "Item Created Successfully: " + item.id, cache: false, data: item });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await createManyItem(req.body);
		serverLogger.info("Item Created Successfully: " + item);
		res.status(200).json({ message: "Item Created Successfully: " + item, cache: false, data: item });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await readManyItem(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(item), 60);
		serverLogger.info("Items Read Successfully");
		res.status(200).json({ message: "Items Read Successfully", cache: false, data: item });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/read/one/:itemId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await mongo.item.findFirst({
			where: {
				id: req.params.itemId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(item));
		serverLogger.info("Item: " + JSON.stringify(item));
		res.status(200).json({ message: "Item Read Successfully", cache: false, data: item });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:itemId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item: any = await updateOneItem(req.body)
		serverLogger.info("Item Deleted Successfully: " + item.id);
		res.status(200).json({ message: "Item Updated Successfully: " + item.id, cache: false, data: item });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/one/:itemId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item: any = await deleteOneItem(req.body)
		serverLogger.info("Item Deleted Successfully: " + item.id);
		res.status(200).json({ message: "Item Deleted Successfully: " + item.id, cache: false, data: item });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item: any = await mongo.item.updateMany(req.body)
		serverLogger.info(item.count + " Items Updated Successfully: ");
		res.status(200).json({ message: item.count + " Items Updated Successfully: ", cache: false, data: item });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item: any = await mongo.item.deleteMany(req.body)
		serverLogger.info(item.count + " Items Deleted Successfully: ");
		res.status(200).json({ message: item.count + " Items Deleted Successfully: ", cache: false, data: item });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router;
