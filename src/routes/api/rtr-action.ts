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

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await ctrlCreateAction(req, res, next);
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
		let action = await ctrlCreateManyAction(req, res, next);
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
		let action = await ctrlReadManyAction(req, res, next);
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

router.get("/read/one/:actionId", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await ctrlReadAction(req, res, next);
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
	ctrlUpdateAction(req, res, next);
});

router.post("/delete/one/:actionId", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteAction(req, res, next);
});

router.post("/update/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlUpdateManyAction(req, res, next);
});

router.post("/delete/many", async (req: Request, res: Response, next: NextFunction) => {
	ctrlDeleteManyAction(req, res, next);
});

export default router;
