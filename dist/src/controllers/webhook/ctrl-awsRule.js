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
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const ctrl_iot_rule_1 = require("../mqtt/ctrl-iot-rule");
const ctrl_action_1 = require("../api/ctrl-action");
function validateShadow(shadow, componentId) {
    if (componentId) {
        Object.keys(shadow.state.desired.execution).map((key) => {
            if (shadow.state.reported.execution[componentId][key] != shadow.state.desired.execution[key]) {
                return false;
            }
        });
    }
    else {
        Object.keys(shadow.state.desired.execution).map((key) => {
            if (shadow.state.reported.execution[key] != shadow.state.desired.execution[key]) {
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
        let actionId = body["state"]["reported"]["actionId"];
        let componentId = body["state"]["reported"]["componentId"];
        let device = await prisma_1.mongo.device.findUnique({
            where: {
                id: thingId,
            },
            include: {
                ConnectionPolicy: true,
            },
        });
        let transaction = await prisma_1.mongo.transaction.findFirst({
            where: {
                actionId: actionId,
            },
            select: {
                topic: true,
            },
        });
        let topicArray = transaction?.topic.split("/") || [];
        topicArray[2] = topicArray[1] == "device" ? "@{deviceId}" : "@{groupId}";
        let topic = topicArray.join("/");
        let messagingPolicy = await prisma_1.mongo.messagingPolicy.findFirst({
            where: {
                communicationPolicyId: device?.ConnectionPolicy?.communicationPolicyId,
                topic: topic,
            },
            select: {
                id: true,
            },
        });
        let confTransaction = await prisma_1.mongo.transaction.create({
            data: {
                topic: transaction?.topic || "",
                payload: body,
                messagingPolicyId: messagingPolicy?.id || "",
                actionId: actionId,
                componentId: componentId,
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
            let actionId = shadow["state"]["desired"]["actionId"];
            let transaction = await prisma_1.mongo.transaction.findFirst({
                where: {
                    actionId: actionId,
                },
                select: {
                    topic: true,
                },
            });
            shadowController.publishMessage(transaction?.topic || "", shadow["state"]["desired"]);
        }
        else {
            await prisma_1.mongo.action.update({
                where: {
                    id: shadow.state.desired.actionId,
                },
                data: {
                    isValid: false,
                },
            });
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
        //let hash = Hash(body.state.reported.otaRequestActionId+thingId);
        let hash = "";
        if (hash === body?.state?.reported?.execution?.secret) {
            let actionPayload = {
                action: [
                    {
                        topic: `mqtt/device/${thingId}/ota/initialize`,
                        payload: {
                            url: "https://files.catbox.moe/zxbcgd.bin"
                        }
                    }
                ],
                isUserGenerated: true,
                isAutomated: false
            };
            (0, ctrl_action_1.handleActionRouting)(actionPayload);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hd3NSdWxlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL3dlYmhvb2svY3RybC1hd3NSdWxlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsMEVBQTREO0FBRTVELG9EQUFvRjtBQUVwRiw4Q0FBMEM7QUFDMUMsdUVBQW9FO0FBRXBFLHlEQUE4RDtBQUM5RCxvREFBeUQ7QUFFekQsU0FBUyxjQUFjLENBQUMsTUFBVyxFQUFFLFdBQW9CO0lBQ3hELElBQUcsV0FBVyxFQUFFLENBQUM7UUFDaEIsTUFBTSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxHQUFHLEVBQUUsRUFBRTtZQUN2RCxJQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLFNBQVMsQ0FBQyxXQUFXLENBQUMsQ0FBQyxHQUFHLENBQUMsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQztnQkFDN0YsT0FBTyxLQUFLLENBQUM7WUFDZCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO1NBQ0ksQ0FBQztRQUNMLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7WUFDdkQsSUFBRyxNQUFNLENBQUMsS0FBSyxDQUFDLFFBQVEsQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQ2hGLE9BQU8sS0FBSyxDQUFDO1lBQ2QsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFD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