import * as ocppController from "../../controllers/ocpp/messageHandler"

import { NextFunction, Request, Response } from "express";

import { Device } from "../../data/prisma/generated/mongoClient";
import { serverLogger as logger } from "../../middleware/logger/serverLogger";
import { mongo } from "../../data/prisma";
import { readOneDevice } from "../../data/services";

export {};
const router = require("express").Router();
const { VALID_ACTIONS } = require("../../controllers/ocpp/ocpp");
const { getOcppClients } = require("../../controllers/ocpp/index");

router.post("/device/:ocppAction/:deviceId", (req: Request & { ocppAction: string; device: Device | null }, res: Response, next: NextFunction) => {
	try {
		if (req.ocppAction && req.device) {
			let message: [number, string | null, string, Record<string, any>] = [2, null, req.ocppAction, req.body];
			let ocppClients = getOcppClients();
			ocppController.messageHandler(req.device, message, ocppClients, null, req, res as Response, next);
		} else res.status(400).send("Invalid URL, check Action and Charging Station ID");
	} catch (err) {
		res.status(500).send(err);
	}
});

router.param("ocppAction", (req: Request & { ocppAction: string }, res: Response, next: NextFunction, action: string) => {
	try {
		let ocppAction: string | null = VALID_ACTIONS.find((e: string) => {
			return action.toUpperCase() === e.toUpperCase();
		});
		if (ocppAction) {
			req.ocppAction = ocppAction;
			next();
		} else {
			logger.info("Action is not Valid");
			next();
		}
	} catch (err) {
		logger.error(err);
		next();
	}
});

router.param("deviceId", (req: Request & { device?: Device | undefined }, res: Response, next: NextFunction, deviceId: string) => {
	try {
		mongo.device
			.findFirst({
				//! This should not be just serialNumber, later we need to add another thing to make it into a key.
				where: {
					id: deviceId,
				},
				include: {
					ConnectionPolicy: true,
				}
			})
			.then((device: Device | null) => {
				try{
					if (!device) {
						throw new Error("No device was found!");
					} else {
						req.device = device;
						next();
					}
				} catch(err) {
					logger.error(err);
				}
			})
			.catch((err) => {
				logger.error(err);
				throw err;
			});
	} catch (err) {
		logger.error(err);
		next();
	}
});

export default router;
