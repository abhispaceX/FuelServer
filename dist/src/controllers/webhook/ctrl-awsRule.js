"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateOta = exports.confirmHTTPRule = exports.handleShadowUpdate = void 0;
const shadowController = __importStar(require("../mqtt/ctrl-iot-shadow"));
const client_iot_1 = require("@aws-sdk/client-iot");
const crypto_1 = require("crypto");
const services_1 = require("../../data/services");
const aws_sdk_1 = require("aws-sdk");
const action_1 = require("../api/action");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const ctrl_iot_rule_1 = require("../mqtt/ctrl-iot-rule");
function validateShadow(shadow) {
    let flag = true;
    if (shadow.state.desired.payload) {
        Object.keys(shadow.state.desired.payload).map((key) => {
            if ((Object.keys(shadow.state.reported.payload)).includes(key) && (JSON.stringify(shadow.state.reported.payload[key]) != JSON.stringify(shadow.state.desired.payload[key]))) {
                flag = false;
            }
        });
    }
    return flag;
}
/**
 * Handles shadow updates, processes the reported state, and creates confirmation transactions for actions.
 *
 * @function
 * @name handleShadowUpdate
 * @param {object} body - The body of the shadow update containing the state and other information.
 * @param {any} body.state - The reported state from the shadow update.
 * @param {string} thingId - The ID of the thing associated with the shadow update.
 * @returns {Promise<void>} A Promise that resolves once the shadow update is processed and transactions are created.
 * @throws {Error} Throws an error if there is an issue while handling the shadow update or creating transactions.
 */
const handleShadowUpdate = async (body, thingId) => {
    let shadow = await shadowController.getThingShadow(thingId);
    let valid = validateShadow(shadow);
    if (valid) {
        let transactionId = body["state"]["reported"]["transactionId"];
        let componentIds = Object.keys(body["state"]["reported"]["payload"]);
        let device = await (0, services_1.srvcDeviceUpdate)({
            where: {
                id: thingId,
            },
            data: {
                deviceState: body["state"]["reported"]["payload"]
            },
            include: {
                Components: true,
            }
        });
        let transaction = await prisma_1.mongo.transaction.findUnique({
            where: {
                id: transactionId,
            },
            select: {
                topic: true,
                messagingPolicyId: true,
                actionId: true,
            },
        });
        let actionId = transaction?.actionId;
        if (!actionId) {
            actionId = (await (0, services_1.srvcActionCreate)({
                data: {
                    componentIds: componentIds ? componentIds : [],
                    deviceIds: [thingId],
                    isValid: false,
                    isAutomated: true,
                    status: false,
                    isUserGenerated: false,
                },
            })).id;
        }
        let confTransaction = await prisma_1.mongo.transaction.create({
            data: {
                topic: transaction?.topic, //! Add topic while testing with device.
                payload: body,
                messagingPolicyId: transaction?.messagingPolicyId,
                actionId: actionId,
                deviceId: thingId,
                componentIds: componentIds ? componentIds : [],
                isConfirmation: true,
            },
        });
    }
    else {
        shadow["state"]["desired"]["shadowMismatchCount"] += 1;
        if (shadow["state"]["desired"]["shadowMismatchCount"] <= 5) {
            let desiredPayload = {
                state: {
                    desired: shadow["state"]["desired"],
                },
            };
            let transactionId = shadow["state"]["desired"]["transactionId"];
            let transaction = await (0, services_1.srvcTransactionReadById)(transactionId);
            if (transaction) {
                await shadowController.updateThingShadow(thingId, desiredPayload);
                shadowController.publishMessage(transaction?.topic || "", { transactionId: transaction.id, payload: transaction?.payload || {} });
            }
        }
        else {
            let transactionId = shadow["state"]["desired"]["transactionId"];
            let transaction = await (0, services_1.srvcTransactionReadById)(transactionId);
            if (transaction?.actionId) {
                await prisma_1.mongo.action.update({
                    where: {
                        id: transaction?.actionId,
                    },
                    data: {
                        isValid: false,
                    },
                });
            }
            serverLogger_1.serverLogger.error("Error in performing Action");
        }
    }
};
exports.handleShadowUpdate = handleShadowUpdate;
/**
 * Confirms a shadow hook by using the provided confirmation token.
 *
 * @function
 * @name confirmShadowHook
 * @param {object} data - The data needed to confirm the shadow hook.
 * @param {string} data.arn - The Amazon Resource Name (ARN) of the shadow hook.
 * @param {string} data.confirmationToken - The confirmation token for confirming the shadow hook.
 * @returns {Promise<any>} A Promise that resolves with the confirmation response.
 * @throws {Error} Throws an error if there is an issue while confirming the shadow hook or updating the rule destination.
 */
async function confirmHTTPRule(data) {
    try {
        const iotClient = new client_iot_1.IoTClient({ region: "ap-south-1" });
        const input = {
            confirmationToken: data.confirmationToken,
        };
        const command = new client_iot_1.ConfirmTopicRuleDestinationCommand(input);
        const confirmation = await iotClient.send(command);
        if (confirmation) {
            await (0, ctrl_iot_rule_1.updateRuleDestination)(data.arn, "ENABLED");
        }
        return confirmation;
    }
    catch (err) {
        throw err;
    }
}
exports.confirmHTTPRule = confirmHTTPRule;
async function validateOta(body, thingId) {
    try {
        (0, exports.handleShadowUpdate)(body, thingId);
        const s3 = new aws_sdk_1.S3({ region: "ap-south-1" });
        const bucketName = "fus-device-firmware";
        const s3Objects = await s3.listObjectsV2({ Bucket: bucketName, Prefix: thingId }).promise();
        if (!s3Objects.Contents || s3Objects.Contents.length === 0) {
            throw new Error("No folders found with the specified prefix.");
        }
        // Find the most recent folder
        const recentFile = s3Objects.Contents?.reduce((prev, current) => {
            let prevTime = prev?.LastModified || 0;
            let currentTime = current?.LastModified || 0;
            return prevTime > currentTime ? prev : current;
        });
        let hash = (0, crypto_1.createHash)("sha256")
            .update(body.state.reported.actionId + thingId)
            .digest("hex");
        if (hash === body?.state?.reported?.payload?.secret) {
            let actionPayload = {
                action: [
                    {
                        topic: `mqtt/device/${thingId}/ota/initialize`,
                        payload: {
                            url: `https://${bucketName}.s3.amazonaws.com/${recentFile.Key}`,
                        },
                    },
                ],
                isUserGenerated: true,
                isAutomated: false,
            };
            (0, action_1.handleActionRouting)(actionPayload);
        }
        else {
            throw new Error("Secret keys doesnot match");
        }
    }
    catch (err) {
        throw err;
    }
}
exports.validateOta = validateOta;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hd3NSdWxlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL3dlYmhvb2svY3RybC1hd3NSdWxlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsMEVBQTREO0FBRTVELG9EQUFvRjtBQUNwRixtQ0FBMEM7QUFDMUMsa0RBQXVIO0FBRXZILHFDQUE2QjtBQUU3QiwwQ0FBb0Q7QUFDcEQsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUNwRSx5REFBOEQ7QUFFOUQsU0FBUyxjQUFjLENBQUMsTUFBVztJQUNsQyxJQUFJLElBQUksR0FBRyxJQUFJLENBQUM7SUFDaEIsSUFBRyxNQUFNLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUNqQyxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFO1lBQ3JELElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxJQUFJLENBQUMsU0FBUyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztnQkFDN0ssSUFBSSxHQUFDLEtBQUssQ0FBQztZQUNaLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7SUFDRCxPQUFPLElBQUksQ0FBQztBQUNiLENBQUM7QUFFRDs7Ozs7Ozs7OztHQVVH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