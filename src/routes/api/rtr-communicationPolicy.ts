import {
	createManyCommunicationPolicy,
	createOneCommunicationPolicy,
	deleteOneCommunicationPolicy,
	readManyCommunicationPolicy,
	updateOneCommunicationPolicy,
} from "../../data/services/srvc-communicationPolicy";
import {
	ctrlCreateCommunicationPolicy,
	ctrlCreateManyCommunicationPolicy,
	ctrlDeleteCommunicationPolicy,
	ctrlDeleteManyCommunicationPolicy,
	ctrlReadCommunicationPolicy,
	ctrlReadManyCommunicationPolicy,
	ctrlUpdateCommunicationPolicy,
	ctrlUpdateManyCommunicationPolicy,
} from "../../controllers/api/ctrl-mongo";
import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { logger } from "wavefuel-utils";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await ctrlCreateCommunicationPolicy(req.body);
		res.status(200).json({
			message: "CommunicationPolicy Successfully Generated",
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await ctrlCreateManyCommunicationPolicy(req.body);
		res.status(200).json({
			message: "CommunicationPolicies Successfully Generated",
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicys = await ctrlReadManyCommunicationPolicy(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicys));
		res.status(200).json({
			message: "CommunicationPolicies Read Successfully",
			cache: false,
			data: communicationPolicys,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/read/one/:communicationPolicyId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			communicationPolicy: {
				where: { id: req.params.communicationPolicyId },
				...req.body.communicationPolicy
			}
		};
		let communicationPolicy = await ctrlReadCommunicationPolicy(readInput);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(communicationPolicy));
		res.status(200).json({
			message: "CommunicationPolicy Read Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:communicationPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.communicationPolicy.where = {
			id: req.params.communicationPolicyId,
		};
		let communicationPolicy = await ctrlUpdateCommunicationPolicy(req.body);
		res.status(200).json({
			message: "CommunicationPolicy Updated Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/delete/one/:communicationPolicyId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			communicationPolicy: {
				where: { id: req.params.communicationPolicyId },
			}
		};
		let communicationPolicy = await ctrlDeleteCommunicationPolicy(deleteInput);
		res.status(200).json({
			message: "CommunicationPolicy Deleted Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await ctrlUpdateManyCommunicationPolicy(req.body);
		res.status(200).json({
			message: "CommunicationPolicies Updated Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let communicationPolicy = await ctrlDeleteManyCommunicationPolicy(req.body);
		res.status(200).json({
			message: "CommunicationPolicies Deleted Successfully",
			cache: false,
			data: communicationPolicy,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router;
