import * as shadowController from "../../controllers/mqtt/ctr-iot-shadow";
import * as thingController from "../../controllers/mqtt/ctr-iot-thing";

import express, { NextFunction, Request, Response } from "express";

import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();


router.post("/things/list", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let things = await thingController.listThings(req.body);
        res.status(200).json({
			message: `${Object.keys(things).length} Things Successfully Retrieved`,
			data: things,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

// --- Shadow Routes

router.post("/getShadow/:thingName", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let shadow = await shadowController.getThingShadow(req.params.thingName);
		res.status(200).json({
			message: `${req.body.thingName} Shadow Successfully Retrieved`,
			data: shadow,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/getRetainedMessages/:thingName", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let shadow = await shadowController.getThingShadow(req.params.thingName);
		res.status(200).json({
			message: `${req.body.thingName} Shadow Successfully Retrieved`,
			data: shadow,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/publish", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let publish = await shadowController.publishMessage(req.body.topic, req.body.message, req.body.options);
		res.status(200).json({
			message: `Command for topic: ${req.body.topic} Successfully Published`,
			data: publish,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

export default router;
