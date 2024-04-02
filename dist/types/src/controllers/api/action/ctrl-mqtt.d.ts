import { Action, Component, ConnectionPolicy, Device, Item } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec } from ".";
export declare const handleMQTTAction: (device: Device & {
    Components?: Component[];
    ConnectionPolicy?: ConnectionPolicy | null;
    Item: Item;
}, actionSpec: ActionSpec, action: Action) => Promise<{
    transaction: import("../../../data/services").srvcTransactionCreateType | undefined;
    publishResponse: any;
    actionSpec: ActionSpec;
}>;
