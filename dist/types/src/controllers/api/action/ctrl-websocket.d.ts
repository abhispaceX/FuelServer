import { Action, CommunicationPolicy, Component, ConnectionPolicy, Device, MessagingPolicy } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec } from ".";
export declare const handleWEBSOCKETAction: (device: Device & {
    Components?: Component[];
    ConnectionPolicy?: ConnectionPolicy | null;
    CommunicationPolicy?: CommunicationPolicy & {
        Messages: MessagingPolicy[];
    };
}, actionSpec: ActionSpec, action: Action) => Promise<{
    transaction: any;
    publishResponse: unknown;
    actionSpec: ActionSpec;
}>;
