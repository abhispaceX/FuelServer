/**
 * This file contains routes related to Firmware API router
 */

import * as controller from "../../core/controllers/mqtt/ctrl-iot-firmware";

import express, { NextFunction, Request, Response } from "express";
import { validateDownloadRecent, validateGenerate, validateUpload } from "../../middleware/route-validations/rvs-firmware";

import handleAuthRouting from "../../middleware/authentication/mw-auth-old";
import { sanitizeAndValidate } from "../../middleware/route-validations";
import { srvcDeviceReadById } from "../../core/services";
import { ErrorCodes, ServerError, handleError } from "../../core/utils/errors/errorHandler";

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
	[handleAuthRouting, sanitizeAndValidate(validateGenerate())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			let filepath = await controller.generateArduinoFirmware(req.body, req.params.deviceId);
			res.status(200).json({ data: "Successfully generated main.ino File." });
		} catch (err) {
			next(err)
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
	[handleAuthRouting, sanitizeAndValidate(validateDownloadRecent())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) {
				throw new ServerError("Invalid Device Id", ErrorCodes.FAILED_TO_DOWNLOAD_FILE_FROM_AWS);
			}
			await controller.downloadRecentFirmwareCode(req.device?.id, res);
		} catch (err) {
			next(err)
		}
	}
);

router.get(
	"/download/recent/bin/:deviceId",
	[handleAuthRouting, sanitizeAndValidate(validateDownloadRecent())],
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			if (!req.device) {
				throw new ServerError("Invalid Device Id", ErrorCodes.FAILED_TO_DOWNLOAD_FILE_FROM_AWS);
			}
			await controller.downloadRecentBinFirmware(req.device?.id, res);
		} catch (err) {
			next(err)
		}
	}
);

router.post("/upload/bin/:deviceId", [handleAuthRouting, sanitizeAndValidate(validateUpload())], async (req: Request, res: Response, next: NextFunction) => {
	try {
		if (!req.device) {
			throw new ServerError("Invalid Device Id", ErrorCodes.FAILED_TO_UPLOAD_FILE_TO_AWS);
		}
		let filepath = await controller.uploadBinFirmwareToS3(req.body.filePath, req.params.deviceId);
		res.status(200).json({ data: { url: filepath?.url, message: "Use URL to OTA update firmware" } });
	} catch (err) {
		next(err)
	}
});

router.param("deviceId", async (req, res, next) => {
	try {
		let device = await srvcDeviceReadById(req.params.deviceId);
		if (!device) throw new ServerError("Could not find the specified Device. Check your url parameters.", ErrorCodes.FAILED_TO_READ_DOCUMENT);
		else {
			req.device = device;
			next();
		}
	} catch (err) {
		next(err)
	}
});

export default router;
