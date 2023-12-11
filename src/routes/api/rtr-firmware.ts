/**
 * This file contains routes related to Firmware API router
 */

import * as controller from "../../controllers/mqtt/ctr-iot-firmware";

import express, { NextFunction, Request, Response } from "express";

import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();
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
router.post("/generate/ino", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let filepath = await controller.generateInoFile(req);
		res.status(200).download(filepath, async (err) => {
			if (err) {
				res.status(500).json({err: err, data: null});
			}
			else {
				res.status(200).json({data: 'Successfully generated INO File.'});
			}
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ data: null, error: err });
	}
});

export default router;
