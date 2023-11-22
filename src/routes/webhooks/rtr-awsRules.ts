import express, { NextFunction, Request, Response } from "express";

import { readManyDevice, readOneDevice } from "../../data/services/srvc-device";

const router = express.Router();

router.post('/shadow/reported/:thingId', (req, res, next) => {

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
