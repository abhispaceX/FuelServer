import { createManyMessagingPolicy, createOneMessagingPolicy, deleteOneMessagingPolicy, readManyMessagingPolicy, updateOneMessagingPolicy } from '../../data/services/srvc-messagingPolicy';
import { ctrlCreateManyMessagingPolicy, ctrlCreateMessagingPolicy, ctrlDeleteManyMessagingPolicy, ctrlDeleteMessagingPolicy, ctrlReadManyMessagingPolicy, ctrlReadMessagingPolicy, ctrlUpdateManyMessagingPolicy, ctrlUpdateMessagingPolicy } from '../../controllers/api/ctrl-mongo';
import express, { NextFunction, Request, Response } from 'express';

import { cacheMiddleware } from '../../middleware/caching/mw-cache';
import { mongo } from '../../data/prisma';
import { serverLogger } from '../../middleware/logger/serverLogger';

const router = express.Router();
router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await ctrlCreateMessagingPolicy(req.body);
		res.status(200).json({
			message: "MessagingPolicy Successfully Generated",
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await ctrlCreateManyMessagingPolicy(req.body);
		res.status(200).json({
			message: "MessagingPolicies Successfully Generated",
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicys = await ctrlReadManyMessagingPolicy(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicys));
		res.status(200).json({
			message: "MessagingPolicies Read Successfully",
			cache: false,
			data: messagingPolicys,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/read/one/:messagingPolicyId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			messagingPolicy: {
				where: { id: req.params.messagingPolicyId },
				...req.body.messagingPolicy
			}
		};
		let messagingPolicy = await ctrlReadMessagingPolicy(readInput);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(messagingPolicy));
		res.status(200).json({
			message: "MessagingPolicy Read Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:messagingPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.messagingPolicy.where = {
			id: req.params.messagingPolicyId,
		};
		let messagingPolicy = await ctrlUpdateMessagingPolicy(req.body);
		res.status(200).json({
			message: "MessagingPolicy Updated Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/delete/one/:messagingPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			messagingPolicy: {
				where: { id: req.params.messagingPolicyId },
			}
		};
		let messagingPolicy = await ctrlDeleteMessagingPolicy(deleteInput);
		res.status(200).json({
			message: "MessagingPolicy Deleted Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await ctrlUpdateManyMessagingPolicy(req.body);
		res.status(200).json({
			message: "MessagingPolicies Updated Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let messagingPolicy = await ctrlDeleteManyMessagingPolicy(req.body);
		res.status(200).json({
			message: "MessagingPolicies Deleted Successfully",
			cache: false,
			data: messagingPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router;
