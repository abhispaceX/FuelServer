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
    if (valid && body["state"]["reported"]["transactionId"]) {
        let transactionId = body["state"]["reported"]["transactionId"];
        let componentIds = Object.keys(body["state"]["reported"]["payload"]);
        let device = await (0, services_1.srvcDeviceUpdate)({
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
    else if (body["state"]["reported"]["transactionId"]) {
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