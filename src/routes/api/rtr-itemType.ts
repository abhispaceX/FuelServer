import { createManyItemType, createOneItemType, deleteOneItemType, readManyItemType, updateOneItemType } from '../../data/services/srvc-itemType';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { logger } from 'wavefuel-utils';
import { mongo } from '../../data/prisma';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();

router.post('/create', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let itemType = await createOneItemType(req.body);
        serverLogger.info('Item Type Successfully Generated:' + itemType.id);
        res.status(200).json({message:'Item Type Successfully Generated', data: itemType})
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});

router.post('/create/many', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let itemType = await createManyItemType(req.body);
        serverLogger.info('Item Type Successfully Generated:' + itemType);
        res.status(200).json({message:'Item Type Successfully Generated', data: itemType})
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await readManyItemType(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemType), 60);
		serverLogger.info("ItemTypes Read Successfully");
		res.status(200).json({ message: "ItemTypes Read Successfully", cache: false, data: itemType });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/read/one/:itemTypeId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType = await mongo.itemType.findFirst({
			where: {
				id: req.params.itemTypeId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(itemType));
		serverLogger.info("ItemType: " + JSON.stringify(itemType));
		res.status(200).json({ message: "ItemType Read Successfully", cache: false, data: itemType });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:itemTypeId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType: any = await updateOneItemType(req.body)
		serverLogger.info("ItemType Deleted Successfully: " + itemType.id);
		res.status(200).json({ message: "ItemType Updated Successfully: " + itemType.id, cache: false, data: itemType });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/one/:itemTypeId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType: any = await deleteOneItemType(req.body)
		serverLogger.info("ItemType Deleted Successfully: " + itemType.id);
		res.status(200).json({ message: "ItemType Deleted Successfully: " + itemType.id, cache: false, data: itemType });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType: any = await mongo.itemType.updateMany(req.body)
		serverLogger.info(itemType.count + " ItemTypes Updated Successfully: ");
		res.status(200).json({ message: itemType.count + " ItemTypes Updated Successfully: ", cache: false, data: itemType });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let itemType: any = await mongo.itemType.deleteMany(req.body)
		serverLogger.info(itemType.count + " ItemTypes Deleted Successfully: ");
		res.status(200).json({ message: itemType.count + " ItemTypes Deleted Successfully: ", cache: false, data: itemType });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});
export default router