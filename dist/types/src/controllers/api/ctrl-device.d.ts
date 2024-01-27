import { $Enums } from "../../data/prisma/generated/mongoClient";
import { srvcDeviceCreateType, srvcDeviceReadByIdType } from "../../data/services";
type handleDeviceCreate = {
    deviceName: string;
    projectId: string;
    itemId: string;
    serialNumber: string;
    metadata?: Record<string, any>;
    locationId: string;
};
export declare function handleDeviceCreate(data: handleDeviceCreate, organizationId: string): Promise<{
    device: srvcDeviceCreateType;
    components: import("../../data/services").srvcComponentCreateManyType;
    connectionPolicy: {
        Device: {
            id: string;
            deviceName: string;
            itemId: string;
            organizationId: string;
            projectId: string;
            deviceStatus: $Enums.DeviceState;
            metadata: import("../../data/prisma/generated/mongoClient").Prisma.JsonValue;
            deviceState: import("../../data/prisma/generated/mongoClient").Prisma.JsonValue;
            serialNumber: string;
            locationId: string | null;
            provisionState: $Enums.ProvisionState | null;
            isDeleted: boolean;
            actionIds: string[];
            createdAt: Date;
            updatedAt: Date;
        };
        Certificate: {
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
        } | null;
        CommunicationPolicy: {
            id: string;
            name: string;
            itemTypeId: string;
            organizationId: string;
            vendorId: string;
            version: number | null;
            messageFormat: $Enums.MessageFormat | null;
            messageStructure: string;
            confMessageStructure: string;
            defaultConfMessage: string | null;
            protocol: $Enums.ProtocolType;
            isFirmwareControlled: boolean | null;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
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
    certificate: {
        ConnectionPolicy: {
            id: string;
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
    connectionPolicy: {
        Device: {
            id: string;
            deviceName: string;
            itemId: string;
            organizationId: string;
            projectId: string;
            deviceStatus: $Enums.DeviceState;
            metadata: import("../../data/prisma/generated/mongoClient").Prisma.JsonValue;
            deviceState: import("../../data/prisma/generated/mongoClient").Prisma.JsonValue;
            serialNumber: string;
            locationId: string | null;
            provisionState: $Enums.ProvisionState | null;
            isDeleted: boolean;
            actionIds: string[];
            createdAt: Date;
            updatedAt: Date;
        };
        Certificate: {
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
        } | null;
        CommunicationPolicy: {
            id: string;
            name: string;
            itemTypeId: string;
            organizationId: string;
            vendorId: string;
            version: number | null;
            messageFormat: $Enums.MessageFormat | null;
            messageStructure: string;
            confMessageStructure: string;
            defaultConfMessage: string | null;
            protocol: $Enums.ProtocolType;
            isFirmwareControlled: boolean | null;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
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
    certificate: {
        ConnectionPolicy: {
            id: string;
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
    };
}): Promise<import("../../data/services").srvcDeviceUpdateType>;
export {};
