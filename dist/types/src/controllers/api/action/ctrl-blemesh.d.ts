import { Action, Device } from "../../../core/prisma/generated/mongoClient";
import { ActionSpec } from ".";
import { ComponentRelation, ConnectionPolicyRelation, ItemRelation } from "../../../core/services";
export declare const handleBLEMESHAction: (device: Device & {
    Components?: ComponentRelation[];
    ConnectionPolicy?: ConnectionPolicyRelation | null;
    Item: ItemRelation;
}, actionSpec: ActionSpec, action: Action) => Promise<{
    message: string;
    transaction: import("../../../core/services").srvcTransactionCreateType | undefined;
    confMessage: string;
    actionSpec: ActionSpec;
}>;
