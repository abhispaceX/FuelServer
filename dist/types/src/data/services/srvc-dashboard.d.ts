import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export declare function srvcDashboardCacheByObject(dashboards: any): void;
/**
 * Creates an dashboard and an associated account in a database.
 *
 * @param {mongoPrisma.DashboardCreateArgs} query - An object containing dashboard and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created dashboard.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDashboardCreate(query: mongoPrisma.DashboardCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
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
    };
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Analytics: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    name: string;
    projectId: string;
    organizationId: string;
    deviceId: string;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an dashboard and an associated account in a database.
 *
 * @param {mongoPrisma.DashboardCreateManyArgs} query - An object containing dashboard and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created dashboard.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDashboardCreateMany(query: mongoPrisma.DashboardCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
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
    };
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Analytics: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    name: string;
    projectId: string;
    organizationId: string;
    deviceId: string;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an dashboard, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DashboardDeleteArgs} query - An object containing information related to the dashboard to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted dashboard if successful.
 * @throws {Error} - If the dashboard or associated entities are not found or the operation is not valid.
 */
export declare function srvcDashboardDelete(query: mongoPrisma.DashboardDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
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
    };
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Analytics: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    name: string;
    projectId: string;
    organizationId: string;
    deviceId: string;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an dashboard, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DashboardDeleteManyArgs} query - An object containing information related to the dashboard to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted dashboard if successful.
 * @throws {Error} - If the dashboard or associated entities are not found or the operation is not valid.
 */
export declare function srvcDashboardDeleteMany(query: mongoPrisma.DashboardDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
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
    };
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Analytics: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    name: string;
    projectId: string;
    organizationId: string;
    deviceId: string;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an dashboard from a database based on specified criteria.
 *
 * @param {mongoPrisma.DashboardFindUniqueArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardRead(query: mongoPrisma.DashboardFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    name: string;
    projectId: string;
    organizationId: string;
    deviceId: string;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an dashboard from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves dashboards from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first dashboard from a database based on specified criteria.
 *
 * @param {mongoPrisma.DashboardFindFirstArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardReadFirst(query: mongoPrisma.DashboardFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    name: string;
    projectId: string;
    organizationId: string;
    deviceId: string;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first dashboard from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.DashboardFindFirstOrThrowArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardReadFirstorThrow(query: mongoPrisma.DashboardFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    name: string;
    projectId: string;
    organizationId: string;
    deviceId: string;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves dashboards from a database based on specified criteria.
 *
 * @param {mongoPrisma.DashboardFindManyArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardReadMany(query: mongoPrisma.DashboardFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    name: string;
    projectId: string;
    organizationId: string;
    deviceId: string;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a dashboard in a database based on the provided data.
 *
 * @param {mongoPrisma.DashboardUpdateArgs} query - An object containing information for updating the dashboard.
 * @returns {Promise<Object>} - A Promise that resolves to the updated dashboard if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDashboardUpdate(query: mongoPrisma.DashboardUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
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
    };
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Analytics: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    name: string;
    projectId: string;
    organizationId: string;
    deviceId: string;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates dashboards in a database based on the provided data.
 *
 * @param {mongoPrisma.DashboardUpdateManyArgs} query - An object containing information for updating the dashboard.
 * @returns {Promise<Object>} - A Promise that resolves to the updated dashboard if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDashboardUpdateMany(query: mongoPrisma.DashboardUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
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
    };
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Analytics: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    name: string;
    projectId: string;
    organizationId: string;
    deviceId: string;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
