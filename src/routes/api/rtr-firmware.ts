/**
 * This file contains routes related to Firmware API router
 */

import * as controller from "../../controllers/mqtt/ctrl-iot-firmware";

import express, { NextFunction, Request, Response } from "express";
import { validateDownloadRecent, validateGenerate } from "../../middleware/route-validations/rvs-firmware";

import authMiddleware from "../../middleware/authentication/mw-auth";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcDeviceReadById } from "../../data/services";

const router = express.Router({mergeParams: true});
/**
 * This is a router which is used to generate a file containing data about required details to generate a firmware that will let device to work with Fuel Server middleware.
 *
 * @function
 * @name generateIno
 * @memberof router
 * @param {Request} req - Express Request object containing client request information.
 * @param {Response} res - Express Response object for sending the server response.
 * @param {NextFunction} next - Express NextFunction to pass control to the next middleware.
 *
 * @throws {Error} If there is an error while handling the action routing.
 *
 */
router.post("/generate/one/:deviceId", [authMiddleware, sanitizeAndValidate(validateGenerate())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		let filepath = await controller.generateArduinoFirmware(req);
		res.status(200).json({ data: "Successfully generated main.ino File." });
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ data: null, error: err });
	}
});

router.get("/download/recent/:deviceId", [authMiddleware, sanitizeAndValidate(validateDownloadRecent())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		if (!req.device) {
			throw new Error("Invalid Device Id");
		}
		let filepath = await controller.downloadRecentFirmware(req.device?.id, res);
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ data: null, error: err });
	}
});

router.param("deviceId", async (req, res, next) => {
	try {
		let device = await srvcDeviceReadById(req.params.deviceId);
		if (!device) throw new Error("Could not find the specified Device. Check your url parameters.");
		else {
			req.device = device;
			next();
		}
	} catch (error) {
		serverLogger.error(error);
		res.status(400).json({ error: error, message: "Could not find the specified Device. Check your url parameters." });
	}
});

export default router;
