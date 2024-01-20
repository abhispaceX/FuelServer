import QueryString, { ParsedQs } from "qs";
import express, { NextFunction, Request, Response } from "express";

import { handleVendorOAuth } from "../../controllers/event/ctrl-vendorAuth";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcVendorReadById } from "../../data/services";

const router = express.Router();

router.get("/oauth2/fetch/token/:vendorId", async (req, res, next) => {
	try {
		if (!req.vendor) throw new Error("Error: Invalid URL. Invalid Vendor Id Provided");
		const authorizationCode: string | ParsedQs | string[] | QueryString.ParsedQs[] | undefined = req.query.code;
		let resp = await handleVendorOAuth(req.vendor, "OAUTH2", authorizationCode);
		res.status(200).json({
			message: `Vendor Authorized Successfully`,
			data: resp,
		});
	} catch (err: any) {
		res.status(400).json({ data: null, err: err, message: err.message ? err.message : undefined });
	}
});

router.param("vendorId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let vendor = await srvcVendorReadById(req.params.vendorId);
		if (!vendor) throw new Error("Could not find the specified Vendor. Check your url parameters.");
		else {
			req.vendor = vendor;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified Device. Check your url parameters." });
	}
});

export default router;
