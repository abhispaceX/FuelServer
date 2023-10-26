import { createManyAction, createOneAction, deleteOneAction, readManyAction, updateOneAction } from '../../data/services/srvc-action';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { mongo } from '../../data/prisma';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();

router.post('/create', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let action = await createOneAction(req.body);
        serverLogger.info('Action Successfully Generated:' + action.id);
        res.status(200).json({message:'Action Successfully Generated', data: action})
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});


router.post('/create/many', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let action = await createManyAction(req.body);
        serverLogger.info('Action Successfully Generated:' + action);
        res.status(200).json({message:'Action Successfully Generated', data: action})
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});


router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await readManyAction(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(action), 60);
		serverLogger.info("Action Read Successfully");
		res.status(200).json({ message: "Action Read Successfully", cache: false, data: action });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/read/one/:actionId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await mongo.action.findFirst({
			where: {
				id: req.params.actionId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(action));
		serverLogger.info("Action: " + JSON.stringify(action));
		res.status(200).json({ message: "Action Read Successfully", cache: false, data: action });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:actionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action: any = await updateOneAction(req.body)
		serverLogger.info("Action Deleted Successfully: " + action.id);
		res.status(200).json({ message: "Action Updated Successfully: " + action.id, cache: false, data: action });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/one/:actionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action: any = await deleteOneAction(req.body)
		serverLogger.info("Action Deleted Successfully: " + action.id);
		res.status(200).json({ message: "Action Deleted Successfully: " + action.id, cache: false, data: action });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action: any = await mongo.action.updateMany(req.body)
		serverLogger.info(action.count + " Action Updated Successfully: ");
		res.status(200).json({ message: action.count + " Action Updated Successfully: ", cache: false, data: action });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action: any = await mongo.action.deleteMany(req.body)
		serverLogger.info(action.count + " Action Deleted Successfully: ");
		res.status(200).json({ message: action.count + " Action Deleted Successfully: ", cache: false, data: action });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router