import * as policyController from "../../controllers/mqtt/ctr-iot-policy";
import * as ruleController from "../../controllers/mqtt/ctr-iot-rule";
import * as shadowController from "../../controllers/mqtt/ctr-iot-shadow";
import * as thingController from "../../controllers/mqtt/ctr-iot-thing";

import express, { NextFunction, Request, Response } from "express";

import { cacheMiddleware } from "../../middleware/caching/mw-cache";
import { serverLogger } from "../../middleware/logger/serverLogger";

const router = express.Router();

// --- Things Routes

router.post("/things/list", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let things = await thingController.listThings(req.body);
        res.status(200).json({
			message: `${Object.keys(things).length} Things Successfully Retrieved`,
			data: things,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/things/types/list", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let thingTypes = await thingController.listThingTypes(req.body);
        res.status(200).json({
			message: `${Object.keys(thingTypes).length} Things Successfully Retrieved`,
			data: thingTypes,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/things/groups/list", cacheMiddleware(), async (req: Request, res: Response, next: NextFunction) => {
	try {
		let thingGroups = await thingController.listThingGroups(req.body);
        res.status(200).json({
			message: `${Object.keys(thingGroups).length} Things Successfully Retrieved`,
			data: thingGroups,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/things/groups/dynamic/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let thingGroupARN = await thingController.createDynamicThingGroup(req.body);
        res.status(200).json({
			message: `Successfully Created Dynamic Group, Thing Group: ${thingGroupARN}`,
			data: thingGroupARN,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.get("/things/certificates/create", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let certificate = await thingController.createCertificate();
        res.status(200).json({
			message: `Successfully Created Certificate: ${certificate.certificateId}`,
			data: certificate,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.get("/things/certificates/delete/:certificateId", async (req: Request, res: Response, next: NextFunction) => {
	try {
		await thingController.deleteCertificate(req.params.certificateId);
        res.status(200).json({
			message: `Successfully deleted Certificate: ${req.params.certificateId}`,
			data: null,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});


router.post("/things/certificates/register", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let certificate = await thingController.registerCertificate(req.body);
        res.status(200).json({
			message: `Successfully registered Certificate: ${certificate.certificateId}`,
			data: certificate,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/things/certificates/list", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let certificates = await thingController.listCertificates(...req.body);
        res.status(200).json({
			message: `${Object.keys(certificates).length} Successfully Retrieved.`,
			data: certificates,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/things/certificates/attach", async (req: Request, res: Response, next: NextFunction) => {
	try {
		await thingController.attachThingPrincipal(req.body);
        res.status(200).json({
			message: `Certificate: ${req.body.principal}, Successfully Attached to ${req.body.thingName}`,
			data: null,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

// --- Rule Routes

router.get("/rule/get/:ruleName", async (req: Request, res: Response, next: NextFunction) => {
	try {
		await ruleController.getIoTRule(req.params.ruleName);
        res.status(200).json({
			message: `Certificate: ${req.body.principal}, Successfully Attached to ${req.body.thingName}`,
			data: null,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/rule/get", async (req: Request, res: Response, next: NextFunction) => {
	try {
		await ruleController.createIoTRuleWithHttpAction(req.body);
        res.status(200).json({
			message: `Rule: ${req.body.ruleName}, Successfully Created.`,
			data: null,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/rule/update", async (req: Request, res: Response, next: NextFunction) => {
	try {
		await ruleController.updateIoTRule(req.body.ruleName, req.body.newSql, req.body.newActions);
        res.status(200).json({
			message: `Rule: ${req.body.ruleName}, Successfully Updated.`,
			data: null,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

// --- Policy Routes

router.post("/policy/attach", async (req: Request, res: Response, next: NextFunction) => {
	try {
		await policyController.attachPolicyToDevice(req.body.policyName, req.body.target);
        res.status(200).json({
			message: `${req.body.policyName}, Attached to ${req.body.target}.`,
			data: null,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/policy/update", async (req: Request, res: Response, next: NextFunction) => {
	try {
		await policyController.updatePolicy(req.body);
        res.status(200).json({
			message: `${req.body.policyName}, Successfully Updated.`,
			data: null,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

// --- Shadow Routes

router.get("/getShadow/:thingName", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let shadow = await shadowController.getThingShadow(req.params.thingName);
		res.status(200).json({
			message: `${req.body.thingName} Shadow Successfully Retrieved`,
			data: shadow,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.get("/getRetainedMessages/:topic", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let shadow = await shadowController.getRetainedMessage(req.params.topic);
		res.status(200).json({
			message: `Retained Messages for ${req.params.topic} Retrieved`,
			data: shadow,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

router.post("/publish", async (req: Request, res: Response, next: NextFunction) => {
	try {
		let publish = await shadowController.publishMessage(req.body.action, req.body.devices, req.body.assets, req.body.topic, req.body.payload, req.body.messagingPolicyId, req.body.options);
		res.status(200).json({
			message: `Command for topic: ${req.body.topic} Successfully Published`,
			data: publish,
		});
	} catch (err) {
		serverLogger.error(err);
		res.status(400).json({ error: err, data: null });
	}
});

export default router;
