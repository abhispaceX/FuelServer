"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const action_1 = require("../../controllers/api/action");
const express_1 = __importDefault(require("express"));
const services_1 = require("../../data/services");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const index_1 = require("../../controllers/api/action/index");
const router = express_1.default.Router();
router.post("/gateway/registration/:deviceId", async (req, res, next) => {
    try {
        if (!req.device || !req.device.id || !req.device.ConnectionPolicy?.connectionString) {
            throw new Error("Device Configuration is invalid, Something went Wrong.");
        }
        serverLogger_1.serverLogger.info('Gate Registration Request Initiated by device: ' + req.device.id);
        let connectionString = req.device?.ConnectionPolicy?.connectionString;
        let messagingPolicy = await (0, services_1.srvcMessagingPolicyReadFirst)({
            where: { communicationPolicyId: req.device?.Item?.communicationPolicyId, policyType: "REGISTER" },
            select: {
                topic: true,
            },
        });
        if (!messagingPolicy)
            throw new Error('Invalid Device Configuration, Could not find Appropriate Messaging Policy of type "Register".');
        const payloadData = {
            // Data to be used for replacing values in the payload template
            device: req.device.id,
            deviceId: req.device.id,
            operation: {
                removeQuotes: (string) => {
                    return string;
                },
            },
        };
        let topic = messagingPolicy?.topic ? (0, index_1.fillPayloadTemplateValues)(messagingPolicy?.topic, payloadData).result : null;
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
        let action = await (0, action_1.handleActionRouting)(actionPayload);
        if (!action)
            throw new Error("Action Could not be processed, Something went Wrong.");
        serverLogger_1.serverLogger.info('Registration Action Success: ' + JSON.stringify(action[0]?.value[0]?.value?.confMessage));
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicnRyLW9uYm9hcmRpbmcuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvcm91dGVzL3dlYmhvb2tzL3J0ci1vbmJvYXJkaW5nLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7O0FBQUEseURBQXdGO0FBQ3hGLHNEQUFtRTtBQUNuRSxrREFBdUY7QUFFdkYsdUVBQW9FO0FBQ3BFLDhEQUErRTtBQUUvRSxNQUFNLE1BQU0sR0FBRyxpQkFBTyxDQUFDLE1BQU0sRUFBRSxDQUFDO0FBRWhDLE1BQU0sQ0FBQyxJQUFJLENBQUMsaUNBQWlDLEVBQUUsS0FBSyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFLEVBQUU7SUFDdkUsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLEdBQUcsQ0FBQyxNQUFNLElBQUksQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDLEVBQUUsSUFBSSxDQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUMsZ0JBQWdCLEVBQUUsZ0JBQWdCLEVBQUUsQ0FBQztZQUNyRixNQUFNLElBQUksS0FBSyxDQUFDLHdEQUF3RCxDQUFDLENBQUM7UUFDM0UsQ0FBQztRQUNELDJCQUFZLENBQUMsSUFBSSxDQUFDLGlEQUFpRCxHQUFHLEdBQUcsQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDLENBQUE7UUFDcEYsSUFBSSxnQkFBZ0IsR0FBRyxHQUFHLENBQUMsTUFBTSxFQUFFLGdCQUFnQixFQUFFLGdCQUFnQixDQUFDO1FBQ3RFLElBQUksZUFBZSxHQUFHLE1BQU0sSUFBQSx1Q0FBNEIsRUFBQztZQUN4RCxLQUFLLEVBQUUsRUFBRSxxQkFBcUIsRUFBRSxHQUFHLENBQUMsTUFBTSxFQUFFLElBQUksRUFBRSxxQkFBcUIsRUFBRSxVQUFVLEVBQUUsVUFBVSxFQUFFO1lBQ2pHLE1BQU0sRUFBRTtnQkFDUCxLQUFLLEVBQUUsSUFBSTthQUNYO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxDQUFDLGVBQWU7WUFBRSxNQUFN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