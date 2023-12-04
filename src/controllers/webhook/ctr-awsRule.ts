import {
	Action,
	ConfirmTopicRuleDestinationCommand,
	CreateTopicRuleCommand,
	CreateTopicRuleCommandInput,
	DeleteTopicRuleCommand,
	GetTopicRuleCommand,
	IoTClient,
	ReplaceTopicRuleCommand,
	TopicRule,
} from "@aws-sdk/client-iot";

import { createOneTransaction, readOneAsset, readOneDevice, updateOneAction } from "../../data/services";
import { serverLogger } from "../../middleware/logger/serverLogger";
import { updateRuleDestination } from "../mqtt/ctr-iot-rule";

import {mongo} from "../../data/prisma"

export const handleShadowUpdate = async ( body: {state: any}, thingId: string): Promise<void> => {

    if(body["state"]["reported"]["actionType"]=="true"||body["state"]["reported"]["actionType"]=="false"){
        let actionId = body["state"]["reported"]["actionId"]
        let assetId = body["state"]["reported"]["assetId"]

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
                    assetId: assetId
                }
        })

        let action = await updateOneAction({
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
    let assetId = body["state"]["reported"]["payload"]["assetId"]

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
                assetId: assetId
            }
    })

    let action = await updateOneAction({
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