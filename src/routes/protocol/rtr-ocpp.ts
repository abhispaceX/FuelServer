// /**
//  * This file contains routes related to OCPP protocol router
//  */

// import * as ocppController from "../../controllers/ocpp/messageHandler"

// import { NextFunction, Request, Response } from "express";

// import { Device } from "../../data/prisma/generated/mongoClient";
// import { serverLogger as logger } from "../../middleware/logger/serverLogger";
// import { mongo } from "../../data/prisma";

// export {};
// const router = require("express").Router();
// const { VALID_ACTIONS } = require("../../controllers/ocpp/ocpp");
// const { getOcppClients } = require("../../controllers/ocpp/index");

// /**
//  * This is a router which is used to send a message to ocpp device which contains an ocpp action it can perform
//  *
//  * @function
//  * @name ocppActionHandler
//  * @memberof router
//  * @param {Request} req - Express Request object containing client request information.
//  * @param {Response} res - Express Response object for sending the server response.
//  * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
//  * @throws {Error} If there is an error while handling the action routing.
//  *
//  */
// router.post("/device/:ocppAction/:deviceId", async (req: Request & { ocppAction: string; device: Device | null }, res: Response, next: NextFunction) => {
// 	try {
// 		if (req.ocppAction && req.device) {
// 			let message: [number, string | null, string, Record<string, any>] = [2, null, req.ocppAction, req.body];
// 			let ocppClients = getOcppClients();
// 			let data = await new Promise((resolve, reject) => {
// 				ocppController.messageHandler(req.device as Device, message, ocppClients, null, {resolve, reject});
// 			})
// 			res.status(200).json({data, message: 'OCPP Action Request Sent Successfully.'})
// 		} else res.status(400).send("Invalid URL, check Action and Charging Station ID");
// 	} catch (err) {
// 		res.status(500).send(err);
// 	}
// });

// /**
//  * It contains a function which checks if an action is valid or not. This function runs whenever someone sends ocppAction parameter in the URL.
//  *
//  * @function
//  * @name ocppActionvalidator
//  * @memberof router
//  * @param {Request} req - Express Request object containing client request information.
//  * @param {Response} res - Express Response object for sending the server response.
//  * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
//  * @throws {Error} If there is an error while handling the action routing.
//  *
//  */
// router.param("ocppAction", (req: Request & { ocppAction: string }, res: Response, next: NextFunction, action: string) => {
// 	try {
// 		let ocppAction: string | null = VALID_ACTIONS.find((e: string) => {
// 			return action.toUpperCase() === e.toUpperCase();
// 		});
// 		if (ocppAction) {
// 			req.ocppAction = ocppAction;
// 			next();
// 		} else {
// 			logger.info("Action is not Valid");
// 			next();
// 		}
// 	} catch (err) {
// 		logger.error(err);
// 		next();
// 	}
// });

// /**
//  * It contains a function which gets the required device. This function runs whenever someone sends deviceId parameter in the URL.
//  *
//  * @function
//  * @name fetchDeviceHandler
//  * @memberof router
//  * @param {Request} req - Express Request object containing client request information.
//  * @param {Response} res - Express Response object for sending the server response.
//  * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
//  * @throws {Error} If there is an error while handling the action routing.
//  *
//  */
// router.param("deviceId", (req: Request & { device?: Device | undefined }, res: Response, next: NextFunction, deviceId: string) => {
// 	try {
// 		mongo.device
// 			.findFirst({
// 				//! This should not be just serialNumber, later we need to add another thing to make it into a key.
// 				where: {
// 					id: deviceId,
// 				},
// 				include: {
// 					ConnectionPolicy: true,
// 				}
// 			})
// 			.then((device: Device | null) => {
// 				try{
// 					if (!device) {
// 						throw new Error("No device was found!");
// 					} else {
// 						req.device = device;
// 						next();
// 					}
// 				} catch(err) {
// 					logger.error(err);
// 				}
// 			})
// 			.catch((err) => {
// 				logger.error(err);
// 				throw err;
// 			});
// 	} catch (err) {
// 		logger.error(err);
// 		next();
// 	}
// });

// export default router;
