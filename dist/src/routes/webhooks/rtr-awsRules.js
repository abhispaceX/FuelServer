"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ctrl_awsRule_1 = require("../../controllers/webhook/ctrl-awsRule");
const express_1 = __importDefault(require("express"));
const services_1 = require("../../data/services");
const action_1 = require("../../controllers/api/action");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router();
router.post("/shadow/:deviceId/reported", async (req, res, next) => {
    try {
        if (req.body.confirmationToken) {
            let resp = await (0, ctrl_awsRule_1.confirmHTTPRule)(req.body);
            res.status(200).json({
                message: `Shadow Successfully Confirmed`,
                data: resp,
            });
        }
        else if (req.body.state && req.params.deviceId) {
            let confTransaction = await (0, ctrl_awsRule_1.handleShadowUpdate)(req.body, req.params.deviceId);
            res.status(200).json({
                message: `${confTransaction} Successfully Created`,
                data: confTransaction,
            });
        }
        else {
            serverLogger_1.serverLogger.error("Invalid Body Parameters");
            throw new Error("Invalid Body Parameters");
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
router.post("/shadow/:deviceId", async (req, res, next) => {
    try {
        if (req.body.confirmationToken) {
            let resp = await (0, ctrl_awsRule_1.confirmHTTPRule)(req.body);
            res.status(200).json({
                message: `Shadow Successfully Confirmed`,
                data: resp,
            });
        }
        else {
            serverLogger_1.serverLogger.error("Invalid Body Parameters");
            throw new Error("Invalid Body Parameters");
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
router.post("/publish/:deviceId", async (req, res, next) => {
    try {
        if (req.body.confirmationToken) {
            let resp = await (0, ctrl_awsRule_1.confirmHTTPRule)(req.body);
            res.status(200).json({
                message: `Shadow Successfully Confirmed`,
                data: resp,
            });
        }
        else {
            serverLogger_1.serverLogger.error("Invalid Body Parameters");
            throw new Error("Invalid Body Parameters");
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
router.post("/publish/:deviceId/:messagingPolicyId", async (req, res, next) => {
    try {
        if (req.body.confirmationToken) {
            let resp = await (0, ctrl_awsRule_1.confirmHTTPRule)(req.body);
            res.status(200).json({
                message: `Shadow Successfully Confirmed`,
                data: resp,
            });
        }
        else {
            let splitTopic = req.messagingPolicy.topic.split("/");
            splitTopic[3] = splitTopic.slice(3).join().replace(/,/g, "/");
            const [protocol, topicType, topicId, topicName] = splitTopic.slice(0, 4);
            if (topicName == "ota/validate") {
                await (0, ctrl_awsRule_1.validateOta)(req.body, req.params.deviceId);
                res.status(200).json({
                    message: `OTA Validation Successfull`,
                });
            }
            else {
                if (!req.device)
                    throw new Error("Could not find Device");
                if (!req.messagingPolicy)
                    throw new Error("Could not find MessagingPolicy");
                let resp = await (0, action_1.processPublishData)(req.body, req.device, req.messagingPolicy); //!
                res.status(200).json({
                    message: `Shadow Successfully Confirmed`,
                    data: resp,
                });
            }
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
router.post("/payloadCentric/publish/:deviceId", async (req, res, next) => {
    try {
        if (req.body.confirmationToken) {
            let resp = await (0, ctrl_awsRule_1.confirmHTTPRule)(req.body);
            res.status(200).json({
                message: `Shadow Successfully Confirmed`,
                data: resp,
            });
        }
        else {
            serverLogger_1.serverLogger.error("Invalid Body Parameters");
            throw new Error("Invalid Body Parameters");
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
router.post("/payloadCentric/publish/:deviceId/:communicationPolicyId", async (req, res, next) => {
    try {
        if (req.body.confirmationToken) {
            let resp = await (0, ctrl_awsRule_1.confirmHTTPRule)(req.body);
            res.status(200).json({
                message: `Shadow Successfully Confirmed`,
                data: resp,
            });
        }
        else {
            if (req.communicationPolicy) {
                let extractedCommunicationPolicyData = {};
                const deviceRegex = /\@\{([^}]+)\}/g;
                if (!req.communicationPolicy.payloadCentricMessageStructure) {
                    serverLogger_1.serverLogger.error("payloadCentricMessageStructure is not defined");
                    throw new Error("payloadCentricMessageStructure is not defined");
                }
                let communicationPolicyTemplate = req.communicationPolicy.payloadCentricMessageStructure //! change it to req.communicationPolicy.baseMessageStructure
                    .replace(action_1.paramRegex, (match) => `"${match}"`)
                    .replace(deviceRegex, (match) => `"${match}"`);
                if (communicationPolicyTemplate.includes('..."@{payload}"')) {
                    extractedCommunicationPolicyData = (0, action_1.processSpreadOfPayload)(communicationPolicyTemplate, req.body, req.communicationPolicy.messageFormat || "JSON");
                }
                else {
                    extractedCommunicationPolicyData = (0, action_1.extractDataFromObjectTemplate)(JSON.parse(communicationPolicyTemplate), JSON.parse(req.body), deviceRegex, action_1.extractData);
                }
                let topicName = extractedCommunicationPolicyData["topicName"][1];
                let messagingPolicy = [];
                req.communicationPolicy.Messages.map((message) => {
                    let splitTopic = message.topic.split("/");
                    const [protocol, topicType, topicId, msgTopicName] = splitTopic.slice(0, 4);
                    if (topicName === msgTopicName) {
                        messagingPolicy = message;
                    }
                });
                if (messagingPolicy) {
                    messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(messagingPolicy.id);
                    if (messagingPolicy) {
                        let resp = await (0, action_1.processPublishData)(req.body, req.device, messagingPolicy);
                        res.status(200).json({
                            message: `Shadow Successfully Confirmed`,
                            data: resp,
                        });
                    }
                }
            }
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ error: err, data: null });
    }
});
router.param("deviceId", async (req, res, next) => {
    try {
        let device = await (0, services_1.srvcDeviceReadById)(req.params.deviceId);
        if (!device)
            throw new Error("Could not find the specified Device. Check your url parameters.");
        else {
            req.device = device;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified Device. Check your url parameters." });
    }
});
router.param("messagingPolicyId", async (req, res, next) => {
    try {
        let messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(req.params.messagingPolicyId);
        if (!messagingPolicy)
            throw new Error("Could not find the Messaging Policy. Check your url parameters.");
        else {
            req.messagingPolicy = messagingPolicy;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified Messaging Policy. Check your url parameters." });
    }
});
router.param("communicationPolicyId", async (req, res, next) => {
    try {
        let communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(req.params.communicationPolicyId);
        if (!communicationPolicy)
            throw new Error("Could not find the communication Policy. Check your url parameters.");
        else {
            req.communicationPolicy = communicationPolicy;
            next();
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        res.status(400).json({ err: err, message: "Could not find the specified communication Policy. Check your url parameters." });
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWF3c1J1bGVzLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL3JvdXRlcy93ZWJob29rcy9ydHItYXdzUnVsZXMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSx5RUFBMEc7QUFDMUcsc0RBQW1FO0FBQ25FLGtEQUF1SDtBQUV2SCx5REFBa0o7QUFDbEosdUVBQW9FO0FBRXBFLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLElBQUksQ0FBQyw0QkFBNEIsRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsRUFBRTtJQUNsRSxJQUFJLENBQUM7UUFDSixJQUFJLEdBQUcsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLEVBQUUsQ0FBQztZQUNoQyxJQUFJLElBQUksR0FBRyxNQUFNLElBQUEsOEJBQWUsRUFBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDM0MsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUM7Z0JBQ3BCLE9BQU8sRUFBRSwrQkFBK0I7Z0JBQ3hDLElBQUksRUFBRSxJQUFJO2FBQ1YsQ0FBQyxDQUFDO1FBQ0osQ0FBQzthQUNJLElBQUksR0FBRyxDQUFDLElBQUksQ0FBQyxLQUFLLElBQUksR0FBRyxDQUFDLE1BQU0sQ0FBQyxRQUFRLEVBQUUsQ0FBQztZQUNoRCxJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsaUNBQWtCLEVBQUMsR0FBRyxDQUFDLElBQUksRUFBRSxHQUFHLENBQUMsTUFBTSxDQUFDLFFBQVEsQ0FBQyxDQUFDO1lBQzlFLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDO2dCQUNwQixPQUFPLEVBQUUsR0FBRyxlQUFlLHVCQUF1QjtnQkFDbEQsSUFBSSxFQUFFLGVBQWU7YUFDckIsQ0FBQyxDQUFDO1FBQ0osQ0FBQzthQUFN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