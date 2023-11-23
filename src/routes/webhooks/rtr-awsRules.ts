import express, { NextFunction, Request, Response } from "express";

import { readManyDevice, readOneDevice } from "../../data/services/srvc-device";
import { createOneTransaction } from "../../data/services";
import { confirmationTransaction } from "../../controllers/webhook/ctr-awsRule";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post('/shadow/reported/:thingId', async (req, res, next) => {
	try {
		if(req.body.state && req.params.thingId){
			let confTransaction = await confirmationTransaction(req.body, req.params.thingId)
			res.status(200).json({
				message: `${confTransaction.id} Successfully Created`,
				data: confTransaction,
			});
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
})	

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
