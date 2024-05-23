import { Action, Device } from "../../../data/prisma/generated/mongoClient";
import { ActionSpec } from ".";
import { ComponentRelation, ConnectionPolicyRelation, ItemRelation } from "../../../data/services";
export declare const handleMQTTAction: (device: Device & {
    Components?: ComponentRelation[];
    ConnectionPolicy?: ConnectionPolicyRelation | null;
    Item: ItemRelation;
}, actionSpec: ActionSpec, action: Action) => Promise<{
    transaction: import("../../../data/services").srvcTransactionCreateType | undefined;
    confMessage: string;
    actionSpec: ActionSpec;
    modTransaction?: undefined;
    publishResponse?: undefined;
} | {
    modTransaction: {
        Action: {
            metadata: undefined;
            id?: string | undefined;
        };
        Components: undefined;
        Device: undefined;
        MessagingPolicy: undefined;
        QOS: undefined;
        Sessions: undefined;
        id?: string | undefined;
        topic?: string | null | undefined;
        payload?: import("../../../data/prisma/generated/mongoClient").Prisma.JsonValue | undefined;
        isConfirmation?: boolean | undefined;
        messagingPolicyId?: string | null | undefined;
        actionId?: string | null | undefined;
        componentIds?: string[] | undefined;
        deviceId?: string | undefined;
        expiryDate?: Date | null | undefined;
        sessionIds?: string[] | undefined;
        metadata?: import("../../../data/prisma/generated/mongoClient").Prisma.JsonValue | undefined;
        createdAt?: Date | undefined;
        updatedAt?: Date | undefined;
        DeviceSessions?: import("../../../data/services").DeviceSessionRelation[] | undefined;
    };
    publishResponse: any;
    actionSpec: ActionSpec;
    transaction?: undefined;
    confMessage?: undefined;
}>;
