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
const errorHandler_1 = require("../../middleware/errors/errorHandler");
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
        (0, errorHandler_1.handleError)({ err, shouldThrow: true });
        //! Unreachable - Required because typescript is dumb.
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
        (0, errorHandler_1.handleError)({ err, shouldThrow: true });
        //! Unreachable - Required because typescript is dumb.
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
            await (0, action_1.handleActionRouting)(actionPayload);
        }
        else {
            throw new errorHandler_1.ServerError("Secret keys does not match");
        }
    }
    catch (err) {
        (0, errorHandler_1.handleError)({ err, shouldThrow: true });
        //! Unreachable - Required because typescript is dumb.
        throw err;
    }
}
exports.validateOta = validateOta;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hd3NSdWxlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL3dlYmhvb2svY3RybC1hd3NSdWxlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsMEVBQTREO0FBRTVELG9EQUFvRjtBQUNwRixtQ0FBb0M7QUFDcEMsa0RBQWtHO0FBRWxHLDBDQUFvRDtBQUNwRCw4Q0FBMEM7QUFDMUMsdUVBQW9FO0FBQ3BFLHlEQUE4RDtBQUM5RCx1RUFBZ0Y7QUFFaEYsU0FBUyxjQUFjLENBQUMsTUFBVztJQUNsQyxJQUFJLElBQUksR0FBRyxJQUFJLENBQUM7SUFDaEIsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUNsQyxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFO1lBQ3JELElBQ0MsTUFBTSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDO2dCQUN4RCxJQUFJLENBQUMsU0FBUyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLElBQUksQ0FBQyxTQUFTLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEVBQ3RHLENBQUM7Z0JBQ0YsSUFBSSxHQUFHLEtBQUssQ0FBQztZQUNkLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7SUFDRCxPQUFPLElBQUksQ0FBQztBQUNiLENBQUM7QUFFRDs7Ozs7Ozs7OztHQVVHO0FBQ0ksTUFBTSxrQkFBa0Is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