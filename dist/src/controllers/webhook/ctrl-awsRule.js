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
            throw new Error("Secret keys doesnot match");
        }
    }
    catch (err) {
        throw err;
    }
}
exports.validateOta = validateOta;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hd3NSdWxlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL3dlYmhvb2svY3RybC1hd3NSdWxlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsMEVBQTREO0FBRTVELG9EQUFvRjtBQUNwRixtQ0FBMEM7QUFDMUMsa0RBQXVIO0FBSXZILDBDQUFvRDtBQUNwRCw4Q0FBMEM7QUFDMUMsdUVBQW9FO0FBQ3BFLHlEQUE4RDtBQUU5RCxTQUFTLGNBQWMsQ0FBQyxNQUFXO0lBQ2xDLElBQUksSUFBSSxHQUFHLElBQUksQ0FBQztJQUNoQixJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQ2xDLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7WUFDckQsSUFDQyxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUM7Z0JBQ3hELElBQUksQ0FBQyxTQUFTLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksSUFBSSxDQUFDLFNBQVMsQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLENBQUMsRUFDdEcsQ0FBQztnQkFDRixJQUFJLEdBQUcsS0FBSyxDQUFDO1lBQ2QsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztJQUNELE9BQU8sSUFBSSxDQUFDO0FBQ2IsQ0FBQztBQUVEOzs7Ozs7Ozs7O0dBVUc7QUFDSSxNQUFNLGtCQUFrQixHQUFHLEtBQUssRUFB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