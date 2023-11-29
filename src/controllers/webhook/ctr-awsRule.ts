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

    let assetKeys = Object.keys(body["state"]["reported"])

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

    let asset = await readOneAsset({
        asset: {
            where: {
                id: assetKeys[0]
            },
            select: {
                activeActionId: true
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

    let confTransaction = await createOneTransaction({
        transaction: {
            data: {
                topic: thingId,
                payload: body,
                messagingPolicyId: messagingPolicy?.id || "",
                actionId: asset?.activeActionId,
                assetId: assetKeys[0]
            }
        }
    })

    let action = await updateOneAction({
        action: {
            where: {
                id: asset?.activeActionId || undefined
            },
            data: {
                confTransactionIds: {
                    push: confTransaction.id
                }
            }
        }
    })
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