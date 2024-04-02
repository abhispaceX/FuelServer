import { Action, CommunicationPolicy, Component, ConnectionPolicy, Device, Item, MessagingPolicy } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec } from ".";
export declare const handleWEBSOCKETAction: (device: Device & {
    Item: Item;
    Components?: Component[];
    ConnectionPolicy?: ConnectionPolicy | null;
    CommunicationPolicy?: CommunicationPolicy & {
        Messages: MessagingPolicy[];
    };
}, actionSpec: ActionSpec, action: Action) => Promise<{
    transaction: import("../../../data/services").srvcTransactionCreateType | undefined;
    publishResponse: unknown;
    actionSpec: ActionSpec;
}>;
