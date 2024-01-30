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
function validateShadow(shadow, componentId) {
    if (componentId) {
        Object.keys(shadow.state.desired.payload).map((key) => {
            if (shadow.state.reported.payload[componentId][key] != shadow.state.desired.payload[key]) {
                return false;
            }
        });
    }
    else {
        Object.keys(shadow.state.desired.payload).map((key) => {
            if (shadow.state.reported.payload[key] != shadow.state.desired.payload[key]) {
                return false;
            }
        });
    }
    return true;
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
    let componentId = shadow?.state?.reported?.componentId;
    let valid = componentId ? validateShadow(shadow, componentId) : validateShadow(shadow);
    if (valid) {
        let transactionId = body["state"]["reported"]["transactionId"];
        let componentId = body["state"]["reported"]["payload"]["componentId"];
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
        device.Components.map((component) => {
            if (body?.state?.reported?.payload[component.id]) {
                (0, services_1.srvcComponentUpdate)({
                    where: {
                        id: component.id,
                    },
                    data: {
                        componentState: body["state"]["reported"]["payload"][component.id],
                    }
                });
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
                    componentIds: componentId ? [componentId] : [],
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
                componentIds: [componentId],
                isConfirmation: true,
            },
        });
    }
    else {
        shadow["state"]["desired"]["shadowMismatchCount"] += 1;
        if (shadow["state"]["desired"]["shadowMismatchCount"] < 5) {
            let payload = {
                state: {
                    desired: shadow["state"]["desired"],
                },
            };
            await shadowController.updateThingShadow(thingId, payload);
            let transactionId = shadow["state"]["desired"]["transactionId"];
            let transaction = await (0, services_1.srvcTransactionReadById)(transactionId);
            shadowController.publishMessage(transaction?.topic || "", shadow["state"]["desired"]);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hd3NSdWxlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL3dlYmhvb2svY3RybC1hd3NSdWxlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsMEVBQTREO0FBRTVELG9EQUFvRjtBQUNwRixtQ0FBMEM7QUFDMUMsa0RBQXVIO0FBRXZILHFDQUE2QjtBQUU3QiwwQ0FBb0Q7QUFDcEQsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUNwRSx5REFBOEQ7QUFFOUQsU0FBUyxjQUFjLENBQUMsTUFBVyxFQUFFLFdBQW9CO0lBQ3hELElBQUksV0FBVyxFQUFFLENBQUM7UUFDakIsTUFBTSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxHQUFHLEVBQUUsRUFBRTtZQUNyRCxJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxXQUFXLENBQUMsQ0FBQyxHQUFHLENBQUMsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQztnQkFDMUYsT0FBTyxLQUFLLENBQUM7WUFDZCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO1NBQU0sQ0FBQztRQUNQLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7WUFDckQsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQzdFLE9BQU8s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