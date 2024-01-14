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
exports.confirmHTTPRule = exports.handleShadowUpdate = void 0;
const shadowController = __importStar(require("../mqtt/ctrl-iot-shadow"));
const client_iot_1 = require("@aws-sdk/client-iot");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const ctrl_iot_rule_1 = require("../mqtt/ctrl-iot-rule");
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
    if (JSON.stringify(shadow["state"]["desired"]["execution"]) === JSON.stringify(shadow["state"]["reported"]["execution"])) {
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
        topicArray[2] = topicArray[1] == "device" ? "{deviceId}" : "{groupId}";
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hd3NSdWxlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL3dlYmhvb2svY3RybC1hd3NSdWxlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsMEVBQTREO0FBRTVELG9EQUFvRjtBQUVwRiw4Q0FBMEM7QUFDMUMsdUVBQW9FO0FBRXBFLHlEQUE4RDtBQUU5RDs7Ozs7Ozs7OztHQVVHO0FBQ0ksTUFBTSxrQkFBa0IsR0FBRyxLQUFLLEVBQUUsSUFBb0IsRUFBRSxPQUFlLEVBQWlCLEVBQUU7SUFDaEcsSUFBSSxNQUFNLEdBQVEsTUFBTSxnQkFBZ0IsQ0FBQyxjQUFjLENBQUMsT0FBTyxDQUFDLENBQUM7SUFFakUsSUFBSSxJQUFJLENBQUMsU0FBUyxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxTQUFTLENBQUMsQ0FBQyxXQUFXLENBQUMsQ0FBQyxLQUFLLElBQUksQ0FBQyxTQUFTLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxDQUFDLEVBQUU7UUFDekgsSUFBSSxRQUFRLEdBQUcsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDO1FBQ3JELElBQUksV0FBVyxHQUFHLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUUzRCxJQUFJLE1BQU0sR0FBRyxNQUFNLGNBQUssQ0FBQyxNQUFNLENBQUMsVUFBVSxDQUFDO1lBQzFDLEtBQUssRUFBRTtnQkFDTixFQUFFLEVBQUUsT0FBTzthQUNYO1lBQ0QsT0FBTyxFQUFFO2dCQUNSLGdCQUFnQixFQUFFLElBQUk7YUFDdEI7U0FDRCxDQUFDLENBQUM7UUFFSCxJQUFJLFdBQVcsR0FBRyxNQUFNLGNBQUssQ0FBQyxXQUFXLENBQUMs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