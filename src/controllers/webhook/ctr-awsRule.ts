import {
		ConfirmTopicRuleDestinationCommand,
		IoTClient,
} from "@aws-sdk/client-iot";
import { readOneDevice, updateOneAction } from "../../data/services";

import {mongo} from "../../data/prisma"
import { updateRuleDestination } from "../mqtt/ctr-iot-rule";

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
export const handleShadowUpdate = async ( body: {state: any}, thingId: string): Promise<void> => {

    if(body["state"]["reported"]["actionType"]=="true"||body["state"]["reported"]["actionType"]=="false"){
        let actionId = body["state"]["reported"]["actionId"]
        let componentId = body["state"]["reported"]["componentId"]

        let device = await readOneDevice({
            device: {
                where: {
                    id: thingId
                },
                select: {
                    communicationPolicyId: true,
                }
            }
        })

        let messagingPolicy = await mongo.messagingPolicy.findFirst({
            where: {
                customMessageId: device?.communicationPolicyId
            },
            select: {
                id: true
            }
        })

        let confTransaction = await mongo.transaction.create({
                data: {
                    topic: thingId,
                    payload:{"state": {"reported":{"payload":{"execution":body["state"]["reported"]["actionType"]}}}},
                    messagingPolicyId: messagingPolicy?.id || "",
                    actionId: actionId,
                    componentId: componentId
                }
        })

        await updateOneAction({
            action: {
                where: {
                    id: actionId || undefined
                },
                data: {
                    confTransactionIds: {
                        push: confTransaction.id
                    }
                }
            }
        })
    }

    else{
        let actionId = body["state"]["reported"]["actionId"]
    let componentId = body["state"]["reported"]["payload"]["componentId"]

    let device = await readOneDevice({
        device: {
            where: {
                id: thingId
            },
            select: {
                communicationPolicyId: true,
            }
        }
    })

    let messagingPolicy = await mongo.messagingPolicy.findFirst({
        where: {
            customMessageId: device?.communicationPolicyId
        },
        select: {
            id: true
        }
    })

    let confTransaction = await mongo.transaction.create({
            data: {
                topic: thingId,
                payload: body["state"]["reported"]["payload"]["execution"],
                messagingPolicyId: messagingPolicy?.id || "",
                actionId: actionId,
                componentId: componentId
            }
    })

    await updateOneAction({
        action: {
            where: {
                id: actionId || undefined
            },
            data: {
                confTransactionIds: {
                    push: confTransaction.id
                }
            }
        }
    })
    }
    
}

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
export async function confirmShadowHook(data: {arn: string, confirmationToken:string}) {
    try {
        const iotClient = new IoTClient({ region: "ap-south-1" });
        const input = { 
          confirmationToken: data.confirmationToken, 
        };
        const command = new ConfirmTopicRuleDestinationCommand(input);
        const confirmation = await iotClient.send(command);
        if(confirmation) {
            await updateRuleDestination(data.arn, "ENABLED");
        }
        return confirmation
    }
    catch(err) {
        throw err
    }

}