import {
	Action,
	CreateTopicRuleCommand,
	CreateTopicRuleCommandInput,
	DeleteTopicRuleCommand,
	GetTopicRuleCommand,
	IoTClient,
	ReplaceTopicRuleCommand,
	TopicRule,
} from "@aws-sdk/client-iot";

import { serverLogger } from "../../middleware/logger/serverLogger";
import { createOneTransaction } from "../../data/services";

export const confirmationTransaction = async ( body: {state: any}, thingId: string): Promise<void> => {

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