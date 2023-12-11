import * as controller from "../../controllers/mqtt/ctr-iot-firmware";

import express from "express";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/generate/config", async (req, res, next) => {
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
