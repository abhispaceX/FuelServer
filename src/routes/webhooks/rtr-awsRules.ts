import { confirmHTTPRule, handleShadowUpdate, validateOta } from "../../controllers/webhook/ctrl-awsRule";
import express, { NextFunction, Request, Response } from "express";
import { srvcDeviceReadById, srvcDeviceReadFirstorThrow, srvcMessagingPolicyReadById } from "../../data/services";

import { mongo } from "../../data/prisma";
import { processPublishData } from "../../controllers/api/ctrl-action";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

router.post("/shadow/:deviceId/reported", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		}
		else if (req.body.state && req.params.deviceId) {
			let confTransaction = await handleShadowUpdate(req.body, req.params.deviceId);
			res.status(200).json({
				message: `${confTransaction} Successfully Created`,
				data: confTransaction,
			});
		} else {
			throw new Error("Invalid Body Parameters");
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/shadow/:deviceId/", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			throw new Error("Invalid Body Parameters");
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/publish/:deviceId/", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			throw new Error("Invalid Body Parameters");
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/publish/:deviceId/:messagingPolicyId", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			let splitTopic = req.messagingPolicy!.topic.split("/");
			splitTopic[3] = splitTopic.slice(3).join().replace(/,/g, "/");
			const [protocol, topicType, topicId, topicName] = splitTopic.slice(0, 4);
			if(topicName=="ota/validate") {
				await validateOta(req.body, req.params.deviceId);
				res.status(200).json({
					message: `OTA Validation Successfull`,
				});
			}
			else if(topicName=="publish/boot") {
				let confTransaction = await handleShadowUpdate(req.body, req.params.deviceId);
				res.status(200).json({
					message: `${confTransaction} Successfully Created`,
					data: confTransaction,
				});
			}
			else {
				let resp = await processPublishData(req.body.state.reported, req.device!, req.messagingPolicy!); //!
				res.status(200).json({
					message: `Shadow Successfully Confirmed`,
					data: resp,
				});
			}
		}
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
