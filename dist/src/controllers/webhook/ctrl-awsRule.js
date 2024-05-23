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
const action_1 = require("../api/action");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const ctrl_iot_rule_1 = require("../mqtt/ctrl-iot-rule");
function validateShadow(shadow) {
    let flag = true;
    if (shadow.state.desired.payload) {
        Object.keys(shadow.state.desired.payload).map((key) => {
            if (Object.keys(shadow.state.reported.payload).includes(key) &&
                JSON.stringify(shadow.state.reported.payload[key]) != JSON.stringify(shadow.state.desired.payload[key])) {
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
    try {
        let shadow = await shadowController.getThingShadow(thingId);
        let valid = validateShadow(shadow);
        if (body["state"]["reported"] && body["state"]["reported"]["transactionId"]) {
            let transaction = await (0, services_1.srvcTransactionReadById)(body["state"]["reported"]["transactionId"]);
            if (transaction && valid) {
                let componentIds = Object.keys(body["state"]["reported"]["payload"]);
                await (0, services_1.srvcDeviceUpdate)({
                    where: {
                        id: thingId,
                    },
                    data: {
                        deviceState: body["state"]["reported"]["payload"],
                    },
                    include: {
                        Components: true,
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
                await prisma_1.mongo.transaction.create({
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
            else if (transaction) {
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
                        shadowController.publishMessage(transaction?.topic || "", {
                            transactionId: transaction.id,
                            payload: transaction?.payload || {},
                        });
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
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        throw err;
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
        serverLogger_1.serverLogger.error(err);
        throw err;
    }
}
exports.confirmHTTPRule = confirmHTTPRule;
async function validateOta(body, thingId) {
    try {
        let hash = (0, crypto_1.createHash)("sha256")
            .update(body?.payload?.otaRequestTransactionId + thingId)
            .digest("hex");
        if (hash === body?.payload?.secret) {
            let actionPayload = {
                action: [
                    {
                        topic: `mqtt/device/${thingId}/ota/initialize`,
                        payload: {},
                    },
                ],
                isUserGenerated: true,
                isAutomated: false,
            };
            (0, action_1.handleActionRouting)(actionPayload).catch((err) => {
                serverLogger_1.serverLogger.error(err);
            });
        }
        else {
            serverLogger_1.serverLogger.error("Secret keys doesnot match");
            throw new Error("Secret keys doesnot match");
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        throw err;
    }
}
exports.validateOta = validateOta;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hd3NSdWxlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL3dlYmhvb2svY3RybC1hd3NSdWxlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsMEVBQTREO0FBRTVELG9EQUFvRjtBQUNwRixtQ0FBb0M7QUFDcEMsa0RBQWtHO0FBRWxHLDBDQUFvRDtBQUNwRCw4Q0FBMEM7QUFDMUMsdUVBQW9FO0FBQ3BFLHlEQUE4RDtBQUU5RCxTQUFTLGNBQWMsQ0FBQyxNQUFXO0lBQ2xDLElBQUksSUFBSSxHQUFHLElBQUksQ0FBQztJQUNoQixJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQ2xDLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7WUFDckQsSUFDQyxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUM7Z0JBQ3hELElBQUksQ0FBQyxTQUFTLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksSUFBSSxDQUFDLFNBQVMsQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLENBQUMsRUFDdEcsQ0FBQztnQkFDRixJQUFJLEdBQUcsS0FBSyxDQUFDO1lBQ2QsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztJQUNELE9BQU8sSUFBSSxDQUFDO0FBQ2IsQ0FBQztBQUVEOzs7Ozs7Ozs7O0dBVUc7QUFDSSxNQUFNLGtCQUFrQixHQUFHLEtBQUssRUFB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