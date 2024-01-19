import express, { NextFunction, Request, Response } from "express";

import axios from "axios";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { srvcVendorAuthTokenRead } from "../../data/services/srvc-vendorAuthToken";
import { srvcVendorReadById } from "../../data/services";

const router = express.Router();

router.get("/fetch/token/:vendorId", async (req, res, next) => {
	try {
		if (!req.vendor) throw new Error("Error: Invalid URL. Invalid Vendor Id Provided");
		if (!req.vendor.VendorAuthToken)
			throw new Error("Error: Vendor does not have any Authentication Details associated with it, configure the Vendor Appropriately.");
		let vendorAuthToken = await srvcVendorAuthTokenRead({
			where: { vendorId: req.vendor.id },
			select: { clientId: true, clientSecret: true, expiresOn: true, refreshToken: true, tokenType: true, requestAccessBodyFormat: true },
		});
		const authorizationCode = req.query.code;
		if (authorizationCode && vendorAuthToken?.clientId && vendorAuthToken.clientSecret && vendorAuthToken.clientId) {
			const requestBody = {
				grant_type: "authorization_code",
				code: authorizationCode,
				redirect_uri: process.env.FUELSERVERURL,
				client_id: vendorAuthToken?.clientId,
				client_secret: vendorAuthToken?.clientSecret,
			};
			let authBody = await axios.post("https://partner.feturtles.com/oauth/token", requestBody, {
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
				},
			});
			serverLogger.info(`Received Authorization Code: ${authorizationCode}`);
		} else {
			throw new Error("Error: No authorization code provided.");
		}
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
