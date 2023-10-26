import * as controller from "../../controllers/mqtt/ctr-iot-firmware";

import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { mongo } from "../../data/prisma";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/generate/ino", async (req, res, next) => {
	try {
		let filepath = await controller.generateInoFile(req);
		res.status(200).download(filepath, async (err) => {
			if (err) {
				console.error("An error occurred:", err);
				res.status(500).send("An error occurred while sending the file");
			} else {
				// Optionally, delete the file after sending it
				// await fs.unlink(fileName);
			}
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ data: null, error: err });
	}
});

export default router;
