import { $Enums } from "../../data/prisma/generated/mongoClient";
import { srvcDeviceCreateType, srvcDeviceReadByIdType } from "../../data/services";
type handleDeviceCreate = {
    deviceName: string;
    projectId: string;
    itemId: string;
    serialNumber: string;
    spaceId?: string;
    segmentId?: string;
    gatewayForeignId?: string;
    foreignId?: string;
    metadata?: Record<string, any>;
    locationId: string;
};
export declare function sha256(data: string): string;
export declare function handleDeviceCreate(data: handleDeviceCreate, organizationId: string): Promise<{
    device: srvcDeviceCreateType;
    components: {
        Device: undefined;
        id: string;
        foreignId: string | null;
        transactionIds: string[];
        componentState: $Enums.ComponentState;
        associationType: $Enums.AssociationType;
        activeActionId: string | null;
        componentNumber: number;
        isDeleted: boolean;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
    connectionPolicy: {
        Device: undefined;
        id: string;
        authorizerUrl: string | null;
        authorizerUsername: string | null;
        authorizerPassword: string | null;
        authorizerClientId: string | null;
        connectionString: string;
        communicationType: $Enums.ProtocolType;
        connectionType: $Enums.ConnectionType;
        shadowName: string | null;
        communicationPolicyId: string;
        apiKey: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
        Certificate: import("../../data/services").CertificateRelation | null;
        CommunicationPolicy: import("../../data/services").CommunicationPolicyRelation;
    };
}>;
export declare function handleDeviceCreateMany(params: {
    data: handleDeviceCreate[];
}, organizationId: string): Promise<PromiseSettledResult<{
    device: srvcDeviceCreateType;
    components: import("../../data/services").srvcComponentCreateManyType;
    connectionPolicy: {
        Device: undefined;
        id: string;
        authorizerUrl: string | null;
        authorizerUsername: string | null;
        authorizerPassword: string | null;
        authorizerClientId: string | null;
        connectionString: string;
        communicationType: $Enums.ProtocolType;
        connectionType: $Enums.ConnectionType;
        shadowName: string | null;
        communicationPolicyId: string;
        apiKey: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
        Certificate: import("../../data/services").CertificateRelation | null;
        CommunicationPolicy: import("../../data/services").CommunicationPolicyRelation;
    };
}>[]>;
export declare function provisionDevice(device: srvcDeviceReadByIdType): Promise<import("../../data/services").srvcDeviceUpdateType>;
export declare function deProvisionDevice(device: srvcDeviceReadByIdType): Promise<import("../../data/services").srvcDeviceUpdateType>;
export declare function handleDeviceUpdate(params: {
    device: srvcDeviceReadByIdType;
    data: {
        deviceName: string;
        locationId: string;
        metadata: Record<string, any>;
        projectId: string;
        spaceId: string;
        segmentId: string;
        provisionState: $Enums.ProvisionState;
        deviceStatus: $Enums.DeviceState;
        serialNumber: string;
        foreignId: string;
        gatewayForeignId: string;
    };
}): Promise<import("../../data/services").srvcDeviceUpdateType>;
export {};
