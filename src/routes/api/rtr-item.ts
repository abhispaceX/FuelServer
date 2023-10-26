import { createManyItem, createOneItem, deleteOneItem, readManyItem, updateOneItem } from "../../data/services/srvc-item";
import { createOneItemType, readManyItemType } from "../../data/services/srvc-itemType";
import { ctrlCreateItem, ctrlCreateManyItem, ctrlDeleteItem, ctrlDeleteManyItem, ctrlReadItem, ctrlReadManyItem, ctrlUpdateItem, ctrlUpdateManyItem } from "../../controllers/api/ctrl-mongo";
import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { logger } from "wavefuel-utils";
import { mongo } from "../../data/prisma";
import { readManyCommunicationPolicy } from "../../data/services/srvc-communicationPolicy";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();
router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await ctrlCreateItem(req.body);
		res.status(200).json({
			message: "Item Successfully Generated",
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await ctrlCreateManyItem(req.body);
		res.status(200).json({
			message: "Items Successfully Generated",
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let items = await ctrlReadManyItem(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(items));
		res.status(200).json({
			message: "Items Read Successfully",
			cache: false,
			data: items,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/read/one/:itemId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			item: {
				where: { id: req.params.itemId },
				...req.body.item
			}
		};
		let item = await ctrlReadItem(readInput);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(item));
		res.status(200).json({
			message: "Item Read Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:itemId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.item.where = {
			id: req.params.itemId,
		};
		let item = await ctrlUpdateItem(req.body);
		res.status(200).json({
			message: "Item Updated Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/delete/one/:itemId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			item: {
				where: { id: req.params.itemId },
			}
		};
		let item = await ctrlDeleteItem(deleteInput);
		res.status(200).json({
			message: "Item Deleted Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await ctrlUpdateManyItem(req.body);
		res.status(200).json({
			message: "Items Updated Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let item = await ctrlDeleteManyItem(req.body);
		res.status(200).json({
			message: "Items Deleted Successfully",
			cache: false,
			data: item,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router;
