import { confirmHTTPRule, handleShadowUpdate, validateOta } from "../../core/controllers/webhook/ctrl-awsRule";
import express, { NextFunction, Request, Response } from "express";
import { srvcCommunicationPolicyReadById, srvcDeviceReadById, srvcMessagingPolicyReadById } from "../../core/services";

import { parameterDataExtractor, extractDataFromObjectTemplate, paramRegex, processPublishData, processSpreadOfPayload } from "../../core/controllers/api/action";
import { ServerError } from "../../core/utils/errors/errorHandler";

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
			if(!req.device) throw new ServerError("No Device Found");
			let confTransaction = "confTransaction"//await handleShadowUpdate(req.body, req.device);
			res.status(200).json({
				message: `${confTransaction} Successfully Created`,
				data: confTransaction,
			});
		} else {
			throw new ServerError("Invalid Body Parameters");
		}
	} catch (err) {
		next(err)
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
			throw new ServerError("Invalid Body Parameters");
		}
	} catch (err) {
		next(err)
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
			throw new ServerError("Invalid Body Parameters");
		}
	} catch (err) {
		next(err)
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
			if (topicName == "ota/validate") {
				await validateOta(req.body, req.params.deviceId);
				res.status(200).json({
					message: `OTA Validation Successfull`,
				});
			}
			else {
				if (!req.device) throw new ServerError("Could not find Device");
				if (!req.messagingPolicy) throw new ServerError("Could not find MessagingPolicy");
				let resp = await processPublishData(req.body, req.device, req.messagingPolicy); //!
				res.status(200).json({
					message: `Shadow Successfully Confirmed`,
					data: resp,
				});
			}
		}
	} catch (err) {
		next(err)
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
			throw new ServerError("Invalid Body Parameters");
		}
	} catch (err) {
		next(err)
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
			if (req.communicationPolicy) {
				let extractedCommunicationPolicyData: Record<string, [any, any]> = {};
				const deviceRegex = /\@\{([^}]+)\}/g;
				if (!req.communicationPolicy.payloadCentricMessageStructure) {
					throw new ServerError("Payload Centric Message Structure is not Defined");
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
						parameterDataExtractor
					);
				}
				let topicName = extractedCommunicationPolicyData["topicName"][1];
				let messagingPolicy: any = []
				req.communicationPolicy.Messages.map((message) => {
					let splitTopic = message.topic.split("/");
					const [protocol, topicType, topicId, msgTopicName] = splitTopic.slice(0, 4);
					if (topicName === msgTopicName) {
						messagingPolicy = message
					}
				})
				if (messagingPolicy) {
					messagingPolicy = await srvcMessagingPolicyReadById(messagingPolicy.id)
					if (messagingPolicy) {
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

router.param("messagingPolicyId", async (req, res, next) => {
	try {
		let messagingPolicy = await srvcMessagingPolicyReadById(req.params.messagingPolicyId);
		if (!messagingPolicy) throw new ServerError("Could not find the Messaging Policy. Check your url parameters.");
		else {
			req.messagingPolicy = messagingPolicy;
			next();
		}
	} catch (err) {
		next(err)
	}
});

router.param("communicationPolicyId", async (req, res, next) => {
	try {
		let communicationPolicy = await srvcCommunicationPolicyReadById(req.params.communicationPolicyId);
		if (!communicationPolicy) throw new ServerError("Could not find the communication Policy. Check your url parameters.");
		else {
			req.communicationPolicy = communicationPolicy;
			next();
		}
	} catch (err) {
		next(err)
	}
});

export default router;
