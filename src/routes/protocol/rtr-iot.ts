import * as shadowController from "../../controllers/mqtt/ctr-iot-shadow";
import * as thingController from "../../controllers/mqtt/ctr-iot-thing";

import express, { NextFunction, Request, Response } from "express";

import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

/**
 * Publish A Message to a Device
 */
router.post("/things/list", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let things = await thingController.listThings(req.body);
	} catch {}
});

/**
 * Publish A Message to a Device
 */
router.post("/getShadow", (req: Request, res: Response, next: NextFunction) => {
	shadowController.getThingShadow(req.body.thingName);
});

/**
 * Publish A Message to a Device
 */
router.post("/publish", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let publish = await shadowController.publishMessage(req.body.topic, req.body.message, req.body.options);
		res.status(200).json({ 
            message: `Command for topic: ${req.body.topic} Successfully Published`, 
            data: publish 
        });
	} catch (err) {
        serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
    }
});

export default router;
