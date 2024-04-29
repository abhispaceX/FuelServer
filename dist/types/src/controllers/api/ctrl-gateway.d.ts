import { $Enums } from "../../data/prisma/generated/mongoClient";
import { srvcOrganizationReadByIdType } from "../../data/services";
import { srvcGatewayReadByIdType, srvcGatewayReadFirstorThrowType } from "../../data/services/srvc-gateway";
export declare function handleGatewayCreate(data: {
    gatewayName: string;
    itemName: string;
    communicationPolicyId: string;
    connectionProtocol: $Enums.ProtocolType;
    description?: string;
    metadata?: Record<string, any>;
    tags?: {
        key: string;
        value: string;
    }[];
}, organizationId: string): Promise<{
    gateway: import("../../data/services/srvc-gateway").srvcGatewayCreateType;
    item: {
        item: import("../../data/services").srvcItemCreateType;
        itemThingGroup: import("aws-sdk/clients/iot").CreateThingGroupResponse;
        communicationPolicy: {
            id: string;
            name: string;
            itemTypeId: string;
            organizationId: string;
            vendorId: string;
            version: number | null;
            messageFormat: $Enums.MessageFormat;
            messageStructure: string | null;
            confMessageStructure: string | null;
            defaultConfMessage: string | null;
            centric: $Enums.Centric;
            payloadCentricTopics: string[];
            payloadCentricMessageStructure: string | null;
            payloadCentricConfMessageStructure: string | null;
            protocol: $Enums.ProtocolType;
            isFirmwareControlled: boolean;
            createdAt: Date;
            updatedAt: Date;
        } & {
            ItemType?: {
                id: string;
                name: string;
                vendorId: string;
                organizationId: string;
                description: string | null;
                parameterIds: string[];
                createdAt: Date;
                updatedAt: Date;
            } | null | undefined;
        } & {
            Messages?: {
                id: string;
                parameterIds: string[];
                topic: string;
                isTopicUnique: boolean;
                payloadCentricTopic: string | null;
                QOS: number;
                retain: boolean;
                messageExpiry: number | null;
                correlationData: string | null;
                payloadFormat: string | null;
                confPayloadFormat: string | null;
                frequency: number | null;
                accessToken: string | null;
                isLoggedMessage: boolean;
                messageType: $Enums.MessageType;
                commandType: $Enums.CommandType;
                policyType: $Enums.PolicyType;
                communicationPolicyId: string;
                sessionConfigId: string | null;
                createdAt: Date;
                updatedAt: Date;
            }[] | undefined;
        } & {
            ConnectionPolicies?: {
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
            }[] | undefined;
        } & {
            Items?: {
                id: string;
                name: string;
                image: string | null;
                vendorId: string;
                organizationId: string;
                itemCode: string | null;
                itemTypeId: string;
                metadata: import("../../data/prisma/generated/mongoClient").Prisma.JsonValue;
                communicationPolicyId: string;
                gatewayId: string | null;
                firmware: string | null;
                itemVersion: number | null;
                description: string | null;
                tags: string[];
                isGateway: boolean;
                isSecure: boolean;
                isDeleted: boolean;
                createdAt: Date;
                updatedAt: Date;
            }[] | undefined;
        };
    };
    communicationPolicy: import("../../data/services").srvcCommunicationPolicyReadFirstorThrowType;
}>;
export declare function handleGatewayCreateMany(data: {
    gatewayName: string;
    itemName: string;
    communicationPolicyId: string;
    connectionProtocol: $Enums.ProtocolType;
    description?: string;
    metadata?: Record<string, any>;
    tags?: {
        key: string;
        value: string;
    }[];
}[], organizationId: string): Promise<PromiseSettledResult<{
    gateway: import("../../data/services/srvc-gateway").srvcGatewayCreateType;
    item: {
        item: import("../../data/services").srvcItemCreateType;
        itemThingGroup: import("aws-sdk/clients/iot").CreateThingGroupResponse;
        communicationPolicy: {
            id: string;
            name: string;
            itemTypeId: string;
            organizationId: string;
            vendorId: string;
            version: number | null;
            messageFormat: $Enums.MessageFormat;
            messageStructure: string | null;
            confMessageStructure: string | null;
            defaultConfMessage: string | null;
            centric: $Enums.Centric;
            payloadCentricTopics: string[];
            payloadCentricMessageStructure: string | null;
            payloadCentricConfMessageStructure: string | null;
            protocol: $Enums.ProtocolType;
            isFirmwareControlled: boolean;
            createdAt: Date;
            updatedAt: Date;
        } & {
            ItemType?: {
                id: string;
                name: string;
                vendorId: string;
                organizationId: string;
                description: string | null;
                parameterIds: string[];
                createdAt: Date;
                updatedAt: Date;
            } | null | undefined;
        } & {
            Messages?: {
                id: string;
                parameterIds: string[];
                topic: string;
                isTopicUnique: boolean;
                payloadCentricTopic: string | null;
                QOS: number;
                retain: boolean;
                messageExpiry: number | null;
                correlationData: string | null;
                payloadFormat: string | null;
                confPayloadFormat: string | null;
                frequency: number | null;
                accessToken: string | null;
                isLoggedMessage: boolean;
                messageType: $Enums.MessageType;
                commandType: $Enums.CommandType;
                policyType: $Enums.PolicyType;
                communicationPolicyId: string;
                sessionConfigId: string | null;
                createdAt: Date;
                updatedAt: Date;
            }[] | undefined;
        } & {
            ConnectionPolicies?: {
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
            }[] | undefined;
        } & {
            Items?: {
                id: string;
                name: string;
                image: string | null;
                vendorId: string;
                organizationId: string;
                itemCode: string | null;
                itemTypeId: string;
                metadata: import("../../data/prisma/generated/mongoClient").Prisma.JsonValue;
                communicationPolicyId: string;
                gatewayId: string | null;
                firmware: string | null;
                itemVersion: number | null;
                description: string | null;
                tags: string[];
                isGateway: boolean;
                isSecure: boolean;
                isDeleted: boolean;
                createdAt: Date;
                updatedAt: Date;
            }[] | undefined;
        };
    };
    communicationPolicy: {
        id: string;
        name: string;
        itemTypeId: string;
        organizationId: string;
        vendorId: string;
        version: number | null;
        messageFormat: $Enums.MessageFormat;
        messageStructure: string | null;
        confMessageStructure: string | null;
        defaultConfMessage: string | null;
        centric: $Enums.Centric;
        payloadCentricTopics: string[];
        payloadCentricMessageStructure: string | null;
        payloadCentricConfMessageStructure: string | null;
        protocol: $Enums.ProtocolType;
        isFirmwareControlled: boolean;
        createdAt: Date;
        updatedAt: Date;
    } & {
        ItemType?: {
            id: string;
            name: string;
            vendorId: string;
            organizationId: string;
            description: string | null;
            parameterIds: string[];
            createdAt: Date;
            updatedAt: Date;
        } | null | undefined;
    } & {
        Messages?: {
            id: string;
            parameterIds: string[];
            topic: string;
            isTopicUnique: boolean;
            payloadCentricTopic: string | null;
            QOS: number;
            retain: boolean;
            messageExpiry: number | null;
            correlationData: string | null;
            payloadFormat: string | null;
            confPayloadFormat: string | null;
            frequency: number | null;
            accessToken: string | null;
            isLoggedMessage: boolean;
            messageType: $Enums.MessageType;
            commandType: $Enums.CommandType;
            policyType: $Enums.PolicyType;
            communicationPolicyId: string;
            sessionConfigId: string | null;
            createdAt: Date;
            updatedAt: Date;
        }[] | undefined;
    } & {
        ConnectionPolicies?: {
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
        }[] | undefined;
    } & {
        Items?: {
            id: string;
            name: string;
            image: string | null;
            vendorId: string;
            organizationId: string;
            itemCode: string | null;
            itemTypeId: string;
            metadata: import("../../data/prisma/generated/mongoClient").Prisma.JsonValue;
            communicationPolicyId: string;
            gatewayId: string | null;
            firmware: string | null;
            itemVersion: number | null;
            description: string | null;
            tags: string[];
            isGateway: boolean;
            isSecure: boolean;
            isDeleted: boolean;
            createdAt: Date;
            updatedAt: Date;
        }[] | undefined;
    };
}>[]>;
export declare function handleGatewayUpdate(params: {
    gateway: srvcGatewayReadByIdType;
    data: {
        name?: string;
        primaryItemId?: string;
        communicationPolicyId?: string;
        connectionProtocol?: $Enums.ProtocolType;
        description?: string;
        metadata?: Record<string, any>;
        tags?: {
            key: string;
            value: string;
        }[];
    };
}): Promise<{
    updatedGateway: import("../../data/services/srvc-gateway").srvcGatewayUpdateType;
}>;
export declare function handleGatewayUpdateMany(params: {
    data: {
        id: string;
        name?: string;
        connectionProtocol?: $Enums.ProtocolType;
        primaryItemId?: string;
        communicationPolicyId?: string;
        description?: string;
        metadata?: Record<string, any>;
        tags?: {
            key: string;
            value: string;
        }[];
    }[];
}): Promise<{
    gateways: PromiseSettledResult<{
        updatedGateway: import("../../data/services/srvc-gateway").srvcGatewayUpdateType;
    }>[];
    documentStore: any[];
}>;
export declare function handleGatewayDelete(gateway: srvcGatewayReadFirstorThrowType, organization: srvcOrganizationReadByIdType & {
    VendorIds: string[];
    AccountIds: string[];
    ProjectIds: string[];
}): Promise<import("../../data/services/srvc-gateway").srvcGatewayDeleteType>;
