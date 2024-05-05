import { $Enums } from "../../data/prisma/generated/mongoClient";
import { srvcDeviceCreateType, srvcDeviceReadByIdType } from "../../data/services";
type handleDeviceCreate = {
    deviceName: string;
    projectId: string;
    itemId: string;
    serialNumber: string;
    gatewaySerialNumber?: string;
    metadata?: Record<string, any>;
    locationId: string;
};
export declare function sha256(data: string): string;
export declare function handleDeviceCreate(data: handleDeviceCreate, organizationId: string): Promise<{
    device: srvcDeviceCreateType;
    components: import("../../data/services").srvcComponentCreateManyType;
    connectionPolicy: any;
    certificate: {
        ConnectionPolicy: {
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
        };
    } & {
        id: string;
        certificateId: string | null;
        certificateARN: string | null;
        certificatePEM: string | null;
        privateKey: string | null;
        publicKey: string | null;
        connectionPolicyId: string;
        accessToken: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
}>;
export declare function handleDeviceCreateMany(params: {
    data: handleDeviceCreate[];
}, organizationId: string): Promise<PromiseSettledResult<{
    device: srvcDeviceCreateType;
    components: import("../../data/services").srvcComponentCreateManyType;
    connectionPolicy: import("../../data/services").srvcConnectionPolicyCreateType;
    certificate: {
        ConnectionPolicy: {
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
        };
    } & {
        id: string;
        certificateId: string | null;
        certificateARN: string | null;
        certificatePEM: string | null;
        privateKey: string | null;
        publicKey: string | null;
        connectionPolicyId: string;
        accessToken: string | null;
        createdAt: Date;
        updatedAt: Date;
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
        provisionState: $Enums.ProvisionState;
        deviceStatus: $Enums.DeviceState;
        serialNumber: string;
        gatewaySerialNumber: string;
    };
}): Promise<import("../../data/services").srvcDeviceUpdateType>;
export {};
