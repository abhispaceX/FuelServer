import {
	ctrlCreateAction,
	ctrlCreateManyAction,
	ctrlDeleteAction,
	ctrlDeleteManyAction,
	ctrlReadAction,
	ctrlReadManyAction,
	ctrlUpdateAction,
	ctrlUpdateManyAction,
} from "../../controllers/api/ctrl-mongo";
import express, { NextFunction, Request, Response } from "express";

import { DeleteOneAction } from "../../data/services/srvc-action";
import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await ctrlCreateAction(req.body);
		res.status(200).json({
			message: "Action Successfully Generated",
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/create/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await ctrlCreateManyAction(req.body);
		res.status(200).json({
			message: "Actions Successfully Generated",
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/read/many", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let actions = await ctrlReadManyAction(req.body);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(actions));
		res.status(200).json({
			message: "Actions Read Successfully",
			cache: false,
			data: actions,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/read/one/:actionId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let readInput = {
			action: {
				where: { id: req.params.actionId },
				...req.body.action
			}
		};
		let action = await ctrlReadAction(readInput);
		res.locals.cacheModule.addToCache(res.locals.cacheKey, Date.now(), JSON.stringify(action));
		res.status(200).json({
			message: "Action Read Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/one/:actionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		req.body.action.where = {
			id: req.params.actionId,
		};
		let action = await ctrlUpdateAction(req.body);
		res.status(200).json({
			message: "Action Updated Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.get("/delete/one/:actionId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let deleteInput = {
			action: {
				where: { id: req.params.actionId },
			}
		};
		let action = await ctrlDeleteAction(deleteInput);
		res.status(200).json({
			message: "Action Deleted Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await ctrlUpdateManyAction(req.body);
		res.status(200).json({
			message: "Actions Updated Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await ctrlDeleteManyAction(req.body);
		res.status(200).json({
			message: "Actions Deleted Successfully",
			cache: false,
			data: action,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null, cache: false });
	}
});

export default router;
