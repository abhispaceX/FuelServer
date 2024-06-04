"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ctrl_awsRule_1 = require("../../controllers/webhook/ctrl-awsRule");
const express_1 = __importDefault(require("express"));
const services_1 = require("../../data/services");
const action_1 = require("../../controllers/api/action");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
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
            throw new errorHandler_1.ServerError("Invalid Body Parameters");
        }
    }
    catch (err) {
        next(err);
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
            throw new errorHandler_1.ServerError("Invalid Body Parameters");
        }
    }
    catch (err) {
        next(err);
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
            throw new errorHandler_1.ServerError("Invalid Body Parameters");
        }
    }
    catch (err) {
        next(err);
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
                    throw new errorHandler_1.ServerError("Could not find Device");
                if (!req.messagingPolicy)
                    throw new errorHandler_1.ServerError("Could not find MessagingPolicy");
                let resp = await (0, action_1.processPublishData)(req.body, req.device, req.messagingPolicy); //!
                res.status(200).json({
                    message: `Shadow Successfully Confirmed`,
                    data: resp,
                });
            }
        }
    }
    catch (err) {
        next(err);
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
            throw new errorHandler_1.ServerError("Invalid Body Parameters");
        }
    }
    catch (err) {
        next(err);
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
                    throw new errorHandler_1.ServerError("Payload Centric Message Structure is not Defined");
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
        next(err);
    }
});
router.param("deviceId", async (req, res, next) => {
    try {
        let device = await (0, services_1.srvcDeviceReadById)(req.params.deviceId);
        if (!device)
            throw new errorHandler_1.ServerError("Could not find the specified Device. Check your url parameters.");
        else {
            req.device = device;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
router.param("messagingPolicyId", async (req, res, next) => {
    try {
        let messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(req.params.messagingPolicyId);
        if (!messagingPolicy)
            throw new errorHandler_1.ServerError("Could not find the Messaging Policy. Check your url parameters.");
        else {
            req.messagingPolicy = messagingPolicy;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
router.param("communicationPolicyId", async (req, res, next) => {
    try {
        let communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(req.params.communicationPolicyId);
        if (!communicationPolicy)
            throw new errorHandler_1.ServerError("Could not find the communication Policy. Check your url parameters.");
        else {
            req.communicationPolicy = communicationPolicy;
            next();
        }
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLWF3c1J1bGVzLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL3JvdXRlcy93ZWJob29rcy9ydHItYXdzUnVsZXMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSx5RUFBMEc7QUFDMUcsc0RBQW1FO0FBQ25FLGtEQUF1SDtBQUV2SCx5REFBa0o7QUFDbEosdUVBQW1FO0FBRW5FLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLElBQUksQ0FBQyw0QkFBNEIsRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsRUFBRTtJQUNsRSxJQUFJLENBQUM7UUFDSixJQUFJLEdBQUcsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLEVBQUUsQ0FBQztZQUNoQyxJQUFJLElBQUksR0FBRyxNQUFNLElBQUEsOEJBQWUsRUFBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDM0MsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUM7Z0JBQ3BCLE9BQU8sRUFBRSwrQkFBK0I7Z0JBQ3hDLElBQUksRUFBRSxJQUFJO2FBQ1YsQ0FBQyxDQUFDO1FBQ0osQ0FBQzthQUNJLElBQUksR0FBRyxDQUFDLElBQUksQ0FBQyxLQUFLLElBQUksR0FBRyxDQUFDLE1BQU0sQ0FBQyxRQUFRLEVBQUUsQ0FBQztZQUNoRCxJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsaUNBQWtCLEVBQUMsR0FBRyxDQUFDLElBQUksRUFBRSxHQUFHLENBQUMsTUFBTSxDQUFDLFFBQVEsQ0FBQyxDQUFDO1lBQzlFLEdBQUcsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDO2dCQUNwQixPQUFPLEVBQUUsR0FBRyxlQUFlLHVCQUF1QjtnQkFDbEQsSUFBSSxFQUFFLGVBQWU7YUFDckIsQ0FBQyxDQUFDO1FBQ0osQ0FBQzthQUFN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