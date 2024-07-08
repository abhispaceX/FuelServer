import { $Enums, Item, ItemConfigParameter } from "../../core/prisma/generated/mongoClient";
import { CommunicationPolicyRelation, MongoPrismaTransaction, srvcItemReadByIdType } from "../../core/services";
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
}, clusterId: string, gatewayTransaction?: MongoPrismaTransaction): Promise<{
    item: import("../../core/services").srvcItemCreateType;
    itemThingGroup: import("aws-sdk/clients/iot").CreateThingGroupResponse;
    communicationPolicy: import("../../core/services").srvcCommunicationPolicyReadFirstorThrowType;
    itemParamConfigurations: any;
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
}[], clusterId: string): Promise<PromiseSettledResult<{
    item: import("../../core/services").srvcItemCreateType;
    itemThingGroup: import("aws-sdk/clients/iot").CreateThingGroupResponse;
    itemConfiguration: import("../../core/services").srvcItemConfigurationCreateType;
    itemParamConfigurations: any;
}>[]>;
export declare function handleItemConfigCreate(params: {
    item: Item;
    communicationPolicy: CommunicationPolicyRelation;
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
    itemConfiguration: import("../../core/services").srvcItemConfigurationCreateType;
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
    updatedItem: import("../../core/services").srvcItemUpdateType;
    thingGroup: any;
    components: any;
    newItemConfig: any;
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
        updatedItem: import("../../core/services").srvcItemUpdateType;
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
