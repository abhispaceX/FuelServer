import { $Enums, CommunicationPolicy, Item, ItemConfigParameter, ItemType, MessagingPolicy } from "../../data/prisma/generated/mongoClient";
import { MongoPrismaTransaction, srvcItemReadByIdType } from "../../data/services";
export declare function handleItemCreate(data: {
    name: string;
    communicationPolicyId: string;
    itemCode?: string;
    description?: string;
    image?: string;
    isSecure?: boolean;
    metadata?: Record<string, any>;
    tags?: {
        key: string;
        value: string;
    }[];
    componentCount?: number;
    parameterConfiguration?: {
        parameterId: string;
        pins: string[];
        type: $Enums.ParameterType;
        componentNumber?: number;
    }[];
    gatewayId?: string;
    isGateway?: boolean;
}, organizationId: string, gatewayTransaction?: MongoPrismaTransaction): Promise<{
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
}>;
export declare function handleItemCreateMany(data: {
    name: string;
    communicationPolicyId: string;
    itemCode?: string;
    description?: string;
    image?: string;
    isSecure?: boolean;
    metadata?: Record<string, any>;
    tags?: {
        key: string;
        value: string;
    }[];
    componentCount?: number;
    parameterConfiguration?: {
        parameterId: string;
        pins: string[];
        type: $Enums.ParameterType;
        componentNumber?: number;
    }[];
    gatewayId?: string;
    isGateway?: boolean;
}[], organizationId: string): Promise<PromiseSettledResult<{
    item: import("../../data/services").srvcItemCreateType;
    itemThingGroup: import("aws-sdk/clients/iot").CreateThingGroupResponse;
}>[]>;
export declare function handleItemConfigCreate(params: {
    item: Item;
    communicationPolicy: CommunicationPolicy & {
        ItemType?: ItemType | null;
        Messages?: MessagingPolicy[];
    };
    data: {
        componentCount?: number;
        parameterConfiguration?: {
            parameterId: string;
            pins: string[];
            type: $Enums.ParameterType;
            componentNumber?: number;
        }[];
    };
    transaction?: any;
}): Promise<{
    itemConfiguration: import("../../data/services").srvcItemConfigurationCreateType;
    itemParamConfigurations: any;
}>;
export declare function handleItemUpdate(params: {
    item: srvcItemReadByIdType;
    data: {
        name?: string;
        communicationPolicyId?: string;
        itemCode?: string;
        description?: string;
        image?: string;
        isSecure?: boolean;
        metadata?: Record<string, any>;
        tags?: {
            key: string;
            value: string;
        }[];
        componentCount?: number;
        parameterConfiguration?: {
            parameterId: string;
            pins: string[];
            type: $Enums.ParameterType;
            componentNumber?: number;
        }[];
        gatewayId?: string;
        isGateway?: boolean;
    };
}): Promise<{
    updatedItem: import("../../data/services").srvcItemUpdateType;
    thingGroup: any;
    components: any;
}>;
export declare function handleItemUpdateMany(params: {
    data: {
        id: string;
        name?: string;
        communicationPolicyId?: string;
        itemCode?: string;
        description?: string;
        image?: string;
        isSecure?: boolean;
        metadata?: Record<string, any>;
        tags?: {
            key: string;
            value: string;
        }[];
        componentCount?: number;
        parameterConfiguration?: {
            parameterId: string;
            pins: string[];
            type: $Enums.ParameterType;
            componentNumber?: number;
        }[];
        gatewayId?: string;
        isGateway?: boolean;
    }[];
}): Promise<{
    items: PromiseSettledResult<{
        updatedItem: import("../../data/services").srvcItemUpdateType;
        newThingGroup: any;
        components: any;
        itemConfiguration: {
            id: string;
            componentCount: number | null;
            itemId: string;
            createdAt: Date;
            updatedAt: Date;
        } & {
            ItemConfigParameters: ItemConfigParameter[];
        };
        newItemConfig: any;
    }>[];
    documentStore: any[];
}>;
