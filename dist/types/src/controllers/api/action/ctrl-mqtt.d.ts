import { Action, Device } from "../../../core/prisma/generated/mongoClient";
import { ActionSpec } from ".";
import { ComponentRelation, ConnectionPolicyRelation, ItemRelation } from "../../../core/services";
export declare const handleMQTTAction: (device: Device & {
    Components?: ComponentRelation[];
    ConnectionPolicy?: ConnectionPolicyRelation | null;
    Item: ItemRelation;
}, actionSpec: ActionSpec, action: Action) => Promise<{
    transaction: import("../../../core/services").srvcTransactionCreateType | undefined;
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
        payload?: import("../../../core/prisma/generated/mongoClient").Prisma.JsonValue | undefined;
        isConfirmation?: boolean | undefined;
        messagingPolicyId?: string | null | undefined;
        actionId?: string | null | undefined;
        componentIds?: string[] | undefined;
        deviceId?: string | undefined;
        expiryDate?: Date | null | undefined;
        sessionIds?: string[] | undefined;
        metadata?: import("../../../core/prisma/generated/mongoClient").Prisma.JsonValue | undefined;
        createdAt?: Date | undefined;
        updatedAt?: Date | undefined;
        DeviceSessions?: import("../../../core/services").DeviceSessionRelation[] | undefined;
    };
    publishResponse: any;
    actionSpec: ActionSpec;
    transaction?: undefined;
    confMessage?: undefined;
}>;
