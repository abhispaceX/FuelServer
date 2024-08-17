import QueryString, { ParsedQs } from "qs";
import express, { NextFunction, Request, Response } from "express";

import { handleVendorOAuth } from "../../core/controllers/event/ctrl-vendorAuth";
import { srvcDeviceReadById, srvcMessagingPolicyReadFirst, srvcVendorReadById } from "../../core/services";
import { CreateActionRequest, fillPayloadTemplateValues, handleActionRouting } from "../../core/controllers/api/action";
import { registerDevice } from "../../core/controllers/event/ctrl-connection";
import { ServerError } from "../../core/utils/errors/errorHandler";

const router = express.Router();

router.get("/oauth2/fetch/token/:vendorId", async (req, res, next) => {
	try {
		if (!req.vendor) throw new ServerError("Error: Invalid URL. Invalid Vendor Id Provided");
		const authorizationCode: string | ParsedQs | string[] | QueryString.ParsedQs[] | undefined = req.query.code;
		let resp = await handleVendorOAuth(req.vendor, "OAUTH2", authorizationCode);
		res.status(200).json({
			message: `Vendor Authorized Successfully`,
			data: resp,
		});
	} catch (err: any) {
		next(err)
	}
});

router.post("/register/gateway/:deviceId", async (req, res, next) => {
	try {
		if (!req.device || !req.device.id || !req.device.ConnectionPolicy?.connectionString) {
			throw new ServerError("Device Configuration is invalid, Something went Wrong.");
		}
		let action = await registerDevice(req.device, req);
		res.status(200).json(JSON.parse(action[0]?.value[0]?.value?.confMessage));
	} catch (err) {
		next(err)
	}
});

router.param("vendorId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let vendor = await srvcVendorReadById(req.params.vendorId);
		if (!vendor) throw new ServerError("Could not find the specified Vendor. Check your url parameters.");
		else {
			req.vendor = vendor;
			next();
		}
	} catch (err) {
		next(err)
	}
});

router.param("deviceId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceReadById(req.params.deviceId);
		if (!device) throw new ServerError("Could not find the specified Device. Check your url parameters.");
		else {
			req.device = device;
			next();
		}
	} catch (err) {
		next(err)
	}
});

export default router;
