import { Action, Component, ConnectionPolicy, Device } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec } from ".";
export declare const handleMQTTAction: (device: Device & {
    Components?: Component[];
} & {
    ConnectionPolicy?: ConnectionPolicy | null;
}, actionSpec: ActionSpec, action: Action) => Promise<{
    transaction: any;
    publishResponse: any;
    actionSpec: ActionSpec;
}>;
