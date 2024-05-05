import { confirmHTTPRule, handleShadowUpdate, validateOta } from "../../controllers/webhook/ctrl-awsRule";
import express, { NextFunction, Request, Response } from "express";
import { srvcDeviceReadById, srvcDeviceReadFirstorThrow, srvcMessagingPolicyReadById } from "../../data/services";

import { ExpressAdapter } from "ask-sdk-express-adapter";
import { SkillBuilders } from "ask-sdk-core";
// import { handleAlexaResponse } from "../../controllers/webhook/ctrl-alexa-intent";
import { processPublishData } from "../../controllers/api/action";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

// Define your skill's logic
const skill = SkillBuilders.custom()
	.addRequestHandlers({
		canHandle(handlerInput) {
			return handlerInput.requestEnvelope.request.type === "LaunchRequest";
		},
		handle(handlerInput) {
			return handlerInput.responseBuilder.speak("Hello from your IoT server via the ASK SDK Express Adapter!").getResponse();
		},
	})
	.create();

const adapter = new ExpressAdapter(skill, true, true);

router.post("/alexa/skills/handler", adapter.getRequestHandlers());

router.param("deviceId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let device = await srvcDeviceReadById(req.params.deviceId);
		if (!device) throw new Error("Could not find the specified Device. Check your url parameters.");
		else {
			req.device = device;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified Device. Check your url parameters." });
	}
});

router.param("messagingPolicyId", async (req, res, next) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyReadById(req.params.messagingPolicyId);
		if (!messagingPolicy) throw new Error("Could not find the Messaging Policy. Check your url parameters.");
		else {
			req.messagingPolicy = messagingPolicy;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified Messaging Policy. Check your url parameters." });
	}
});

export default router;
