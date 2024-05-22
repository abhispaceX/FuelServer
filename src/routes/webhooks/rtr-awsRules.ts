import { confirmHTTPRule, handleShadowUpdate, validateOta } from "../../controllers/webhook/ctrl-awsRule";
import express, { NextFunction, Request, Response } from "express";
import { srvcCommunicationPolicyReadById, srvcDeviceReadById, srvcMessagingPolicyReadById } from "../../data/services";

import { extractData, extractDataFromObjectTemplate, paramRegex, processPublishData, processSpreadOfPayload } from "../../controllers/api/action";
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
			serverLogger.error("Invalid Body Parameters");
			throw new Error("Invalid Body Parameters");
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/shadow/:deviceId", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			serverLogger.error("Invalid Body Parameters");
			throw new Error("Invalid Body Parameters");
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/publish/:deviceId", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			serverLogger.error("Invalid Body Parameters");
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
			else {
				if (!req.device) throw new Error("Could not find Device");
				if (!req.messagingPolicy) throw new Error("Could not find MessagingPolicy");
				let resp = await processPublishData(req.body, req.device, req.messagingPolicy); //!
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

router.post("/payloadCentric/publish/:deviceId", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			serverLogger.error("Invalid Body Parameters");
			throw new Error("Invalid Body Parameters");
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/payloadCentric/publish/:deviceId/:communicationPolicyId", async (req, res, next) => {
	try {
		if (req.body.confirmationToken) {
			let resp = await confirmHTTPRule(req.body);
			res.status(200).json({
				message: `Shadow Successfully Confirmed`,
				data: resp,
			});
		} else {
			if(req.communicationPolicy) {
				let extractedCommunicationPolicyData: Record<string, [any, any]> = {};
				const deviceRegex = /\@\{([^}]+)\}/g;
				if(!req.communicationPolicy.payloadCentricMessageStructure) {
					serverLogger.error("payloadCentricMessageStructure is not defined");
					throw new Error("payloadCentricMessageStructure is not defined");
				}
				let communicationPolicyTemplate = req.communicationPolicy.payloadCentricMessageStructure//! change it to req.communicationPolicy.baseMessageStructure
				.replace(paramRegex, (match) => `"${match}"`)
				.replace(deviceRegex, (match) => `"${match}"`);
				if (communicationPolicyTemplate.includes('..."@{payload}"')) {
					extractedCommunicationPolicyData = processSpreadOfPayload(
						communicationPolicyTemplate,
						req.body,
						req.communicationPolicy.messageFormat || "JSON"
					);
				} else {
					extractedCommunicationPolicyData = extractDataFromObjectTemplate(
						JSON.parse(communicationPolicyTemplate),
						JSON.parse(req.body),
						deviceRegex,
						extractData
					);
				}
				let topicName = extractedCommunicationPolicyData["topicName"][1];
				let messagingPolicy: any = []
				req.communicationPolicy.Messages.map((message) => {
					let splitTopic = message.topic.split("/");
					const [protocol, topicType, topicId, msgTopicName] = splitTopic.slice(0, 4);
					if(topicName === msgTopicName) {
						messagingPolicy = message
					}
				})
				if(messagingPolicy) {
					messagingPolicy = await srvcMessagingPolicyReadById(messagingPolicy.id)
					if(messagingPolicy) {
						let resp = await processPublishData(req.body, req.device!, messagingPolicy);
						res.status(200).json({
							message: `Shadow Successfully Confirmed`,
							data: resp,
						});
					}
				}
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

router.param("communicationPolicyId", async (req, res, next) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyReadById(req.params.communicationPolicyId);
		if (!communicationPolicy) throw new Error("Could not find the communication Policy. Check your url parameters.");
		else {
			req.communicationPolicy = communicationPolicy;
			next();
		}
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ err: err, message: "Could not find the specified communication Policy. Check your url parameters." });
	}
});

export default router;
