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

import { createOneTransaction } from "../../data/services";
import { serverLogger } from "../../middleware/logger/serverLogger";

export const handleShadowUpdate = async ( body: {state: any}, thingId: string): Promise<void> => {

    let confTransaction = await createOneTransaction({
        transaction: {
            data: {
                topic: thingId,
                payload: body,
                messagingPolicyId: "",
                actionId: ""
            }
        }
    })
}

export async function confirmShadowHook(data: {confirmationToken:string}) {
    try {
        const iotClient = new IoTClient({ region: "ap-south-1" });
        const input = { 
          confirmationToken: data.confirmationToken, 
        };
        const command = new ConfirmTopicRuleDestinationCommand(input);
        const response = await iotClient.send(command);
        return response
    }
    catch(err) {
        throw err
    }

}