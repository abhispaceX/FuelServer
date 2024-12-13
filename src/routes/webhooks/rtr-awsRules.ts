import {
	communicationPolicyPublish,
	confirmHTTPRule,
	handleShadowUpdate,
	messagingPolicyPublish,
	processTopic,
	validateOta,
} from "../../core/controllers/webhook/ctrl-awsRule";
import express, { NextFunction, Request, Response } from "express";
import {
	srvcCommunicationPolicyReadById,
	srvcDeviceCommunicationPolicyReadFirst,
	srvcDeviceReadById,
	srvcMessagingPolicyCache,
	srvcMessagingPolicyRead,
	srvcMessagingPolicyReadById,
} from "../../core/services";

import {
	parameterDataExtractor,
	extractDataFromObjectTemplate,
	paramRegex,
	processPublishData,
	processSpreadOfPayload,
} from "../../core/controllers/api/action";
import { ServerError } from "../../core/utils/errors/errorHandler";

const router = express.Router();

router.post("/process", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			throw new ServerError("Invalid Body Parameters");
		}
	} catch (err) {
		next(err);
	}
});

router.post("/process/handle", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			if (req.body.topicName) {
				const resp = await processTopic(req.body.topicName, req.body);
				res.status(200).json({ data: resp, message: "Shadow Successfully Confirmed" });
			} else {
				throw new ServerError("Invalid Body Parameters");
			}
		}
	} catch (err) {
		next(err);
	}
});

router.post("/publish", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			throw new ServerError("Invalid Body Parameters");
		}
	} catch (err) {
		next(err);
	}
});

router.post("/publish/handle", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			if (req.body.topicName) {
				const resp = await processTopic(req.body.topicName, req.body);
				res.status(200).json({ data: resp, message: "Shadow Successfully Confirmed" });
			} else {
				throw new ServerError("Invalid Body Parameters");
			}
		}
	} catch (err) {
		next(err);
	}
});

export default router;
