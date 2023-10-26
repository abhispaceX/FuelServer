import { createManyCommunicationPolicy, createOneCommunicationPolicy, deleteOneCommunicationPolicy, readManyCommunicationPolicy, updateOneCommunicationPolicy } from '../../data/services/srvc-communicationPolicy';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { logger } from 'wavefuel-utils';
import { mongo } from '../../data/prisma';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();

router.post('/create', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let communicationPolicy = await createOneCommunicationPolicy(req.body);
        serverLogger.info('Communication Policy Successfully Generated:' + communicationPolicy.id);
        res.status(200).json({message:'Communication Policy Successfully Generated', data: communicationPolicy})
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});

router.post('/create/many', async (req: Request, res: Response, next: NextFunction) => {
    try {
        let communicationPolicy = await createManyCommunicationPolicy(req.body);
        serverLogger.info('Communication Policy Successfully Generated:' + communicationPolicy);
        res.status(200).json({message:'Communication Policy Successfully Generated', data: communicationPolicy})
    }
    catch(err) {
        serverLogger.error(err);
        res.status(400).json({error: err, data: null});
    }
});


router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await readManyCommunicationPolicy(req.body);
		if (res.locals.cacheKey) await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicy), 60);
		serverLogger.info("CommunicationPolicies Read Successfully");
		res.status(200).json({ message: "CommunicationPolicies Read Successfully", cache: false, data: communicationPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/read/one/:communicationPolicyId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await mongo.communicationPolicy.findFirst({
			where: {
				id: req.params.communicationPolicyId,
			},
		});
		await res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicy));
		serverLogger.info("CommunicationPolicy: " + JSON.stringify(communicationPolicy));
		res.status(200).json({ message: "CommunicationPolicy Read Successfully", cache: false, data: communicationPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:communicationPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy: any = await updateOneCommunicationPolicy(req.body)
		serverLogger.info("CommunicationPolicy Deleted Successfully: " + communicationPolicy.id);
		res.status(200).json({ message: "CommunicationPolicy Updated Successfully: " + communicationPolicy.id, cache: false, data: communicationPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/one/:communicationPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy: any = await deleteOneCommunicationPolicy(req.body)
		serverLogger.info("CommunicationPolicy Deleted Successfully: " + communicationPolicy.id);
		res.status(200).json({ message: "CommunicationPolicy Deleted Successfully: " + communicationPolicy.id, cache: false, data: communicationPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy: any = await mongo.communicationPolicy.updateMany(req.body)
		serverLogger.info(communicationPolicy.count + " CommunicationPolicies Updated Successfully: ");
		res.status(200).json({ message: communicationPolicy.count + " CommunicationPolicies Updated Successfully: ", cache: false, data: communicationPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy: any = await mongo.communicationPolicy.deleteMany(req.body)
		serverLogger.info(communicationPolicy.count + " CommunicationPolicies Deleted Successfully: ");
		res.status(200).json({ message: communicationPolicy.count + " CommunicationPolicies Deleted Successfully: ", cache: false, data: communicationPolicy });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router