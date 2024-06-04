import { Action, Device } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec } from ".";
import { ComponentRelation, ConnectionPolicyRelation, ItemRelation } from "../../../data/services";
export declare const handleBLEMESHAction: (device: Device & {
    Components?: ComponentRelation[];
    ConnectionPolicy?: ConnectionPolicyRelation | null;
    Item: ItemRelation;
}, actionSpec: ActionSpec, action: Action) => Promise<{
    message: string;
    transaction: import("../../../data/services").srvcTransactionCreateType | undefined;
    confMessage: string;
    actionSpec: ActionSpec;
}>;
