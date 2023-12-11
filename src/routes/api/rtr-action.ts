import * as controller from "../../controllers/mqtt/ctr-iot-firmware";

import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { handleActionRouting } from "../../controllers/api/ctrl-action";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/action/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let action = await handleActionRouting(req, res, next);
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});


export default router;
