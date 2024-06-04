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
    gateway: import("../../data/services").srvcGatewayCreateType;
    item: {
        item: import("../../data/services").srvcItemCreateType;
        itemThingGroup: import("aws-sdk/clients/iot").CreateThingGroupResponse;
        communicationPolicy: import("../../data/services").srvcCommunicationPolicyReadFirstorThrowType;
        itemParamConfigurations: any;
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
    gateway: import("../../data/services").srvcGatewayCreateType;
    item: {
        item: import("../../data/services").srvcItemCreateType;
        itemThingGroup: import("aws-sdk/clients/iot").CreateThingGroupResponse;
        communicationPolicy: import("../../data/services").srvcCommunicationPolicyReadFirstorThrowType;
        itemParamConfigurations: any;
    };
    communicationPolicy: import("../../data/services").srvcCommunicationPolicyReadFirstorThrowType;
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
    updatedGateway: import("../../data/services").srvcGatewayUpdateType;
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
        updatedGateway: import("../../data/services").srvcGatewayUpdateType;
    }>[];
    documentStore: any[];
}>;
export declare function handleGatewayDelete(gateway: srvcGatewayReadFirstorThrowType, organization: srvcOrganizationReadByIdType & {
    VendorIds: string[];
    AccountIds: string[];
    ProjectIds: string[];
}): Promise<import("../../data/services").srvcGatewayDeleteType>;
