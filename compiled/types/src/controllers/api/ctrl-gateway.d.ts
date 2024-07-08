import { $Enums } from "../../core/prisma/generated/mongoClient";
import { srvcClusterReadByIdType } from "../../core/services";
import { srvcGatewayReadByIdType, srvcGatewayReadFirstorThrowType } from "../../core/services/srvc-gateway";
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
}, clusterId: string): Promise<{
    gateway: import("../../core/services").srvcGatewayCreateType;
    item: {
        item: import("../../core/services").srvcItemCreateType;
        itemThingGroup: import("aws-sdk/clients/iot").CreateThingGroupResponse;
        communicationPolicy: import("../../core/services").srvcCommunicationPolicyReadFirstorThrowType;
        itemParamConfigurations: any;
    };
    communicationPolicy: import("../../core/services").srvcCommunicationPolicyReadFirstorThrowType;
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
}[], clusterId: string): Promise<PromiseSettledResult<{
    gateway: import("../../core/services").srvcGatewayCreateType;
    item: {
        item: import("../../core/services").srvcItemCreateType;
        itemThingGroup: import("aws-sdk/clients/iot").CreateThingGroupResponse;
        communicationPolicy: import("../../core/services").srvcCommunicationPolicyReadFirstorThrowType;
        itemParamConfigurations: any;
    };
    communicationPolicy: import("../../core/services").srvcCommunicationPolicyReadFirstorThrowType;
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
    updatedGateway: import("../../core/services").srvcGatewayUpdateType;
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
        updatedGateway: import("../../core/services").srvcGatewayUpdateType;
    }>[];
    documentStore: any[];
}>;
export declare function handleGatewayDelete(gateway: srvcGatewayReadFirstorThrowType, cluster: srvcClusterReadByIdType & {
    VendorIds: string[];
    AccountIds: string[];
    ProjectIds: string[];
}): Promise<import("../../core/services").srvcGatewayDeleteType>;
