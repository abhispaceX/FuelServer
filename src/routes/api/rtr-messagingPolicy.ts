import { createManyMessagingPolicy, createOneMessagingPolicy, deleteOneMessagingPolicy, readManyMessagingPolicy, updateOneMessagingPolicy } from '../../data/services/srvc-messagingPolicy';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { mongo } from '../../data/prisma';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();

router.post('/create', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let messagingPolicy = await createOneMessagingPolicy(req.body);
        serverLogger.info('MessagingPolicy Successfully Generated:' + messagingPolicy.id);
        res.status(200).json({message:'MessagingPolicy Successfully Generated', data: messagingPolicy})
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});

router.post('/create/many', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let messagingPolicy = await createManyMessagingPolicy(req.body);
        serverLogger.info('MessagingPolicy Successfully Generated:' + messagingPolicy);
        res.status(200).json({message:'MessagingPolicy Successfully Generated', data: messagingPolicy})
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});


router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await readManyMessagingPolicy(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicy), 60);
		serverLogger.info("MessagingPolicy Read Successfully");
		res.status(200).json({ message: "MessagingPolicy Read Successfully", cache: false, data: messagingPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/read/one/:messagingPolicyId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await mongo.messagingPolicy.findFirst({
			where: {
				id: req.params.messagingPolicyId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicy));
		serverLogger.info("MessagingPolicy: " + JSON.stringify(messagingPolicy));
		res.status(200).json({ message: "MessagingPolicy Read Successfully", cache: false, data: messagingPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:messagingPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy: any = await updateOneMessagingPolicy(req.body)
		serverLogger.info("MessagingPolicy Deleted Successfully: " + messagingPolicy.id);
		res.status(200).json({ message: "MessagingPolicy Updated Successfully: " + messagingPolicy.id, cache: false, data: messagingPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/one/:messagingPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy: any = await deleteOneMessagingPolicy(req.body)
		serverLogger.info("MessagingPolicy Deleted Successfully: " + messagingPolicy.id);
		res.status(200).json({ message: "MessagingPolicy Deleted Successfully: " + messagingPolicy.id, cache: false, data: messagingPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy: any = await mongo.messagingPolicy.updateMany(req.body)
		serverLogger.info(messagingPolicy.count + " MessagingPolicy Updated Successfully: ");
		res.status(200).json({ message: messagingPolicy.count + " MessagingPolicy Updated Successfully: ", cache: false, data: messagingPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy: any = await mongo.messagingPolicy.deleteMany(req.body)
		serverLogger.info(messagingPolicy.count + " MessagingPolicy Deleted Successfully: ");
		res.status(200).json({ message: messagingPolicy.count + " MessagingPolicy Deleted Successfully: ", cache: false, data: messagingPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router