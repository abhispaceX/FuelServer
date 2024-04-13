"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const action_1 = require("../../controllers/api/action");
const express_1 = __importDefault(require("express"));
const services_1 = require("../../data/services");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const router = express_1.default.Router();
router.post("/gateway/registration/:deviceId", async (req, res, next) => {
    try {
        if (!req.device || !req.device.id || !req.device.ConnectionPolicy?.connectionString) {
            throw new Error("Device Configuration is invalid, Something went Wrong.");
        }
        serverLogger_1.serverLogger.info('Gate Registration Request Initiated by device: ' + req.device.id);
        let connectionString = req.device?.ConnectionPolicy?.connectionString;
        let messagingPolicy = await (0, services_1.srvcMessagingPolicyReadFirst)({
            where: { communicationPolicyId: req.device?.ConnectionPolicy?.communicationPolicyId, policyType: "REGISTER" },
            select: {
                topic: true,
            },
        });
        if (!messagingPolicy)
            throw new Error('Invalid Device Configuration, Could not find Appropriate Messaging Policy of type "Register".');
        let topic = messagingPolicy?.topic ? messagingPolicy?.topic.replace("@{deviceId}", req.device?.id) : null;
        if (!topic)
            throw new Error("Invalid Messaging Policy topic format. Something went Wrong.");
        let actionPayload = {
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
        serverLogger_1.serverLogger.info('Gate Registration Payload: ' + JSON.stringify(actionPayload));
        let action = await (0, action_1.handleActionRouting)(actionPayload);
        if (!action)
            throw new Error("Action Could not be processed, Something went Wrong.");
        serverLogger_1.serverLogger.info('Registration Action Success: ' + JSON.stringify(action));
        res.status(200).json(JSON.parse(action[0]?.value[0]?.value?.confMessage));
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
exports.default = router;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLW9uYm9hcmRpbmcuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3dlYmhvb2tzL3J0ci1vbmJvYXJkaW5nLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7O0FBQUEseURBQXdGO0FBQ3hGLHNEQUFtRTtBQUNuRSxrREFBdUY7QUFHdkYsdUVBQW9FO0FBRXBFLE1BQU0sTUFBTSxHQUFHLGlCQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7QUFFaEMsTUFBTSxDQUFDLElBQUksQ0FBQyxpQ0FBaUMsRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsRUFBRTtJQUN2RSxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsR0FBRyxDQUFDLE1BQU0sSUFBSSxDQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUMsRUFBRSxJQUFJLENBQUMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxnQkFBZ0IsRUFBRSxnQkFBZ0IsRUFBRSxDQUFDO1lBQ3JGLE1BQU0sSUFBSSxLQUFLLENBQUMsd0RBQXdELENBQUMsQ0FBQztRQUMzRSxDQUFDO1FBQ0QsMkJBQVksQ0FBQyxJQUFJLENBQUMsaURBQWlELEdBQUcsR0FBRyxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUMsQ0FBQTtRQUNwRixJQUFJLGdCQUFnQixHQUFHLEdBQUcsQ0FBQyxNQUFNLEVBQUUsZ0JBQWdCLEVBQUUsZ0JBQWdCLENBQUM7UUFDdEUsSUFBSSxlQUFlLEdBQUcsTUFBTSxJQUFBLHVDQUE0QixFQUFDO1lBQ3hELEtBQUssRUFBRSxFQUFFLHFCQUFxQixFQUFFLEdBQUcsQ0FBQyxNQUFNLEVBQUUsZ0JBQWdCLEVBQUUscUJBQXFCLEVBQUUsVUFBVSxFQUFFLFVBQVUsRUFBRTtZQUM3RyxNQUFNLEVBQUU7Z0JBQ1AsS0FBSyxFQUFFLElBQUk7YUFDWDtTQUNELENBQUMsQ0FBQztRQUNILElBQUksQ0FBQyxlQUFlO1lBQUUsTUFBTSxJQUFJLEtBQUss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