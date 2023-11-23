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
import { updateRuleDestination } from "../mqtt/ctr-iot-rule";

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