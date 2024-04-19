import { CreateActionRequest, handleActionRouting } from "../../controllers/api/action";
import express, { NextFunction, Request, Response } from "express";
import { srvcDeviceReadById, srvcMessagingPolicyReadFirst } from "../../data/services";

import { MessageType } from "../../data/prisma/generated/mongoClient";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { fillPayloadTemplateValues } from '../../controllers/api/action/index';

const router = express.Router();

router.post("/gateway/registration/:deviceId", async (req, res, next) => {
	try {
		if (!req.device || !req.device.id || !req.device.ConnectionPolicy?.connectionString) {
			throw new Error("Device Configuration is invalid, Something went Wrong.");
		}
		serverLogger.info('Gate Registration Request Initiated by device: ' + req.device.id)
		let connectionString = req.device?.ConnectionPolicy?.connectionString;
		let messagingPolicy = await srvcMessagingPolicyReadFirst({
			where: { communicationPolicyId: req.device?.ConnectionPolicy?.communicationPolicyId, policyType: "REGISTER" },
			select: {
				topic: true,
			},
		});
		if (!messagingPolicy) throw new Error('Invalid Device Configuration, Could not find Appropriate Messaging Policy of type "Register".');
		const payloadData: Record<string, any> = {
			// Data to be used for replacing values in the payload template
			device: { id: req.device.id, deviceName: req.device.deviceName, metadata: req.device.metadata, serialNumber: req.device.serialNumber },
			deviceId: req.device.id,
			operation: {
				removeQuotes: (string: any) => {
					return string;
				},
			},
		};
		let topic = messagingPolicy?.topic ? fillPayloadTemplateValues(messagingPolicy?.topic, payloadData).result : null;
		if (!topic) throw new Error("Invalid Messaging Policy topic format. Something went Wrong.");
		let actionPayload: CreateActionRequest = {
			action: [
				{
					topic: topic,
					payload: {
						...req.query,
						...req.body,
					},
					options: {
						qos: 1,
						retain: true,
						isForwardPayload: false,
					},
				},
			],
			isUserGenerated: true,
			isAutomated: false,
			actionType: "CONNECTION",
		};
		let action: any = await handleActionRouting(actionPayload);
		if (!action) throw new Error("Action Could not be processed, Something went Wrong.");
		serverLogger.info('Registration Action Success: ' + JSON.stringify(action[0]?.value[0]?.value?.confMessage))
		res.status(200).json(JSON.parse(action[0]?.value[0]?.value?.confMessage));
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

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

export default router;
