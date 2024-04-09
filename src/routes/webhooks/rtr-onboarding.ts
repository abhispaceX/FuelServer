import express, { NextFunction, Request, Response } from "express";

import { MessageType } from "../../data/prisma/generated/mongoClient";
import { handleActionRouting } from "../../controllers/api/action";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcDeviceReadById } from "../../data/services";

const router = express.Router();

router.post("/gateway/registration/:deviceId", async (req, res, next) => {
	try {
		let connectionString = req.device?.ConnectionPolicy?.connectionString;
		let actionPayload = {
			action: [
				{
					topic: `${connectionString}/`,
					forwardPayload: false,
					payload: {
						...req.query,
						...req.body,
					},
				},
			],
			isUserGenerated: true,
			isAutomated: false,
			actionType: MessageType.CONNECTION,
		};
		let action = await handleActionRouting(actionPayload);
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.param("deviceId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceReadById(req.params.deviceId);
		if (!device) throw new Error("Could not find the specified Device. Check your url parameters.");
		else {
			req.device = device;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified Device. Check your url parameters." });
	}
});

export default router;
