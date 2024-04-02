/**
 * This file contains routes related to Firmware API router
 */

import * as controller from "../../controllers/mqtt/ctrl-iot-firmware";

import express, { NextFunction, Request, Response } from "express";
import { validateDownloadRecent, validateGenerate, validateUpload } from "../../middleware/route-validations/rvs-firmware";

import authMiddleware from "../../middleware/authentication/mw-auth";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcDeviceReadById } from "../../data/services";

const router = express.Router({ mergeParams: true });

/**
 * This is a router which is used to generate a firmware / firmware template that will let device to work with Fuel Server middleware.
 *
 * :deviceId should be replaced with the Id of the Device.
 *
 * @function
 * @name POST /api/generate/one/:deviceId
 *
 * @property {string} wifiPassword - The password of the wifi to which devive going to be connected. Must be a non-empty string.
 * @property {string} ssid - The ssid of the wifi to which devive going to be connected. Must be a non-empty string.
 *
 * @throws {Error} If there is an error while handling the action routing.
 */
router.post(
	"/generate/one/:deviceId",
	[authMiddleware, sanitizeAndValidate(validateGenerate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let filepath = await controller.generateArduinoFirmware(req.body, req.params.deviceId);
			res.status(200).json({ data: "Successfully generated main.ino File." });
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ data: null, error: err });
		}
	}
);

/**
 * This is a router which is used to download a firmware / firmware template that will let device to work with Fuel Server middleware.
 *
 * :deviceId should be replaced with the Id of the Device.
 *
 * @function
 * @name POST /api/generate/one/:deviceId
 *
 *
 * @throws {Error} If there is an error while handling the action routing.
 */

router.get(
	"/download/recent/code/:deviceId",
	[authMiddleware, sanitizeAndValidate(validateDownloadRecent())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) {
				throw new Error("Invalid Device Id");
			}
			await controller.downloadRecentFirmwareCode(req.device?.id, res);
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ data: null, error: err });
		}
	}
);

router.get(
	"/download/recent/bin/:deviceId",
	[authMiddleware, sanitizeAndValidate(validateDownloadRecent())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) {
				throw new Error("Invalid Device Id");
			}
			await controller.downloadRecentBinFirmware(req.device?.id, res);
		} catch (err) {
			serverLogger.error(err);
			res.status(400).json({ data: null, error: err });
		}
	}
);

router.post("/upload/bin/:deviceId", [authMiddleware, sanitizeAndValidate(validateUpload())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		if (!req.device) {
			throw new Error("Invalid Device Id");
		}
		let filepath = await controller.uploadBinFirmwareToS3(req.body.filePath, req.params.deviceId);
		res.status(200).json({ data: { url: filepath?.url, message: "Use URL to OTA update firmware" } });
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
