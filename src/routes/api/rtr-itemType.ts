import { createManyItemType, createOneItemType, deleteOneItemType, readManyItemType, updateOneItemType } from '../../data/services/srvc-itemType';
import { ctrlCreateItemType, ctrlCreateManyItemType, ctrlDeleteItemType, ctrlDeleteManyItemType, ctrlReadItemType, ctrlReadManyItemType, ctrlUpdateItemType, ctrlUpdateManyItemType } from '../../controllers/api/ctrl-mongo';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { logger } from 'wavefuel-utils';
import { mongo } from '../../data/prisma';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();
router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await ctrlCreateItemType(req.body);
		res.status(200).json({
			message: "ItemType Successfully Generated",
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await ctrlCreateManyItemType(req.body);
		res.status(200).json({
			message: "ItemTypes Successfully Generated",
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemTypes = await ctrlReadManyItemType(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemTypes));
		res.status(200).json({
			message: "ItemTypes Read Successfully",
			cache: false,
			data: itemTypes,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/read/one/:itemTypeId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			itemType: {
				where: { id: req.params.itemTypeId },
				...req.body.itemType
			}
		};
		let itemType = await ctrlReadItemType(readInput);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemType));
		res.status(200).json({
			message: "ItemType Read Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:itemTypeId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.itemType.where = {
			id: req.params.itemTypeId,
		};
		let itemType = await ctrlUpdateItemType(req.body);
		res.status(200).json({
			message: "ItemType Updated Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/delete/one/:itemTypeId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			itemType: {
				where: { id: req.params.itemTypeId },
			}
		};
		let itemType = await ctrlDeleteItemType(deleteInput);
		res.status(200).json({
			message: "ItemType Deleted Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await ctrlUpdateManyItemType(req.body);
		res.status(200).json({
			message: "ItemTypes Updated Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await ctrlDeleteManyItemType(req.body);
		res.status(200).json({
			message: "ItemTypes Deleted Successfully",
			cache: false,
			data: itemType,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router;
