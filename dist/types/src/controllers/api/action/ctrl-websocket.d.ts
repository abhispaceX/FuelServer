import { Action, CommunicationPolicy, Device } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec } from ".";
import { ComponentRelation, ConnectionPolicyRelation, ItemRelation, MessagingPolicyRelation } from "../../../data/services";
export declare const handleWEBSOCKETAction: (device: Device & {
    Item: ItemRelation;
    Components?: ComponentRelation[];
    ConnectionPolicy?: ConnectionPolicyRelation | null;
    CommunicationPolicy?: CommunicationPolicy & {
        Messages: MessagingPolicyRelation[];
    };
}, actionSpec: ActionSpec, action: Action) => Promise<{
    transaction: import("../../../data/services").srvcTransactionCreateType | undefined;
    confMessage: string;
    actionSpec: ActionSpec;
    publishResponse?: undefined;
} | {
    transaction: import("../../../data/services").srvcTransactionCreateType | undefined;
    publishResponse: any;
    actionSpec: ActionSpec;
    confMessage?: undefined;
} | undefined>;
