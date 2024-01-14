import { $Enums, CommunicationPolicy, Item, ItemConfigParameter, ItemType, MessagingPolicy } from "../../data/prisma/generated/mongoClient";
import { srvcItemReadByIdType } from "../../data/services";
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
}): Promise<{
    item: import("../../data/services").srvcItemCreateType;
    itemThingGroup: import("aws-sdk/clients/iot").CreateThingGroupResponse;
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
}[]): Promise<PromiseSettledResult<{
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
    itemConfiguration: {
        Item: {
            id: string;
            name: string;
            image: string | null;
            vendorId: string;
            itemCode: string | null;
            itemTypeId: string;
            metadata: import("../../data/prisma/generated/mongoClient").Prisma.JsonValue;
            communicationPolicyId: string;
            firmware: string | null;
            itemVersion: number | null;
            description: string | null;
            tags: string[];
            isSecure: boolean | null;
            isDeleted: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        ItemConfigParameters: {
            id: string;
            itemConfigurationId: string;
            parameterId: string;
            pins: string[];
            type: $Enums.ParameterType;
            componentNumber: number | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
    } & {
        id: string;
        componentCount: number | null;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    };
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
