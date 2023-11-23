import { confirmShadowHook, handleShadowUpdate } from "../../controllers/webhook/ctr-awsRule";
import express, { NextFunction, Request, Response } from "express";
import { readManyDevice, readOneDevice } from "../../data/services/srvc-device";

import { createOneTransaction } from "../../data/services";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/shadow/:thingId/reported", async (req, res, next) => {
	try {
		if (req.body.state && req.params.thingId) {
			let confTransaction = await handleShadowUpdate(req.body, req.params.thingId);
			res.status(200).json({
				message: `${confTransaction} Successfully Created`,
				data: confTransaction,
			});
		} else {
			throw new Error("Invalid Body Parameters");
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/shadow/:thingId/", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmShadowHook(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			throw new Error("Invalid Body Parameters");
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.param("thingId", (req: Request, res: Response, next: NextFunction) => {
	let device = readOneDevice({
		device: {
			where: { id: req.params.thingId },
			include: { Assets: true, ConnectionHistory: true, ConnectionPolicy: true, Item: { include: { CommunicationPolicy: true } } },
		},
	});
	req.device = device;
	next();
});

export default router;
