import { AccessPolicy, Action, Component, ConnectionPolicy, Device, InteractionLog, Item, Session, Transaction, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { MongoPrismaTransaction, operationType, srvcOrganizationReadByIdType } from "./index";
export type srvcDeviceCreateType = Device & {
    Components: Component[];
    ConnectionPolicy: ConnectionPolicy | null;
    InteractionLogs: InteractionLog[];
    Item: Item;
    AccessPolicy: AccessPolicy | null;
    Actions: Action[];
    Transactions: Transaction[];
    Sessions: Session[];
};
export type srvcDeviceCreateManyType = srvcDeviceCreateType[];
export type srvcDeviceUpdateType = Device & {
    Components: Component[];
    ConnectionPolicy: ConnectionPolicy | null;
    InteractionLogs: InteractionLog[];
    Item: Item;
    AccessPolicy: AccessPolicy | null;
    Actions: Action[];
    Transactions: Transaction[];
    Sessions: Session[];
};
export type srvcDeviceUpdateManyType = srvcDeviceUpdateType[];
export type srvcDeviceDeleteType = Device & {
    Components: Component[];
    ConnectionPolicy: ConnectionPolicy | null;
    InteractionLogs: InteractionLog[];
    Item: Item;
    AccessPolicy: AccessPolicy | null;
    Actions: Action[];
    Transactions: Transaction[];
    Sessions: Session[];
};
export type srvcDeviceDeleteManyType = srvcDeviceDeleteType[];
export type srvcDeviceReadByIdType = (Device & {
    Components: Component[];
    ConnectionPolicy: ConnectionPolicy | null;
    InteractionLogs: InteractionLog[];
    Item: Item;
    AccessPolicy: AccessPolicy | null;
    Actions: Action[];
    Transactions: Transaction[];
    Sessions: Session[];
}) | null;
export type srvcDeviceReadManyByIdType = srvcDeviceReadByIdType[];
export type srvcDeviceReadType = (Device & {
    Components?: Component[];
    ConnectionPolicy?: ConnectionPolicy | null;
    InteractionLogs?: InteractionLog[];
    Item?: Item;
    AccessPolicy?: AccessPolicy | null;
    Actions?: Action[];
    Transactions?: Transaction[];
    Sessions?: Session[];
}) | null;
export type srvcDeviceReadManyType = (Device & {
    Components?: Component[];
    ConnectionPolicy?: ConnectionPolicy | null;
    InteractionLogs?: InteractionLog[];
    Item?: Item;
    AccessPolicy?: AccessPolicy | null;
    Actions?: Action[];
    Transactions?: Transaction[];
    Sessions?: Session[];
})[];
export type srvcDeviceReadFirstorThrowType = Device & {
    Components?: Component[];
    ConnectionPolicy?: ConnectionPolicy | null;
    InteractionLogs?: InteractionLog[];
    Item?: Item;
    AccessPolicy?: AccessPolicy | null;
    Actions?: Action[];
    Transactions?: Transaction[];
    Sessions?: Session[];
};
export type srvcDeviceReadFirstType = srvcDeviceReadFirstorThrowType | null;
export declare function srvcDeviceUpdateOrganization(organization: srvcOrganizationReadByIdType & {
    VendorIds: string[];
    AccountIds: string[];
    ProjectIds: string[];
}): Promise<import("./srvc-organization").srvcOrganizationUpdateType>;
export declare function srvcDeviceUpdateProject(projectId: string): Promise<{
    id: string;
    name: string;
    description: string | null;
    status: boolean | null;
    projectTypeId: string | null;
    pricingPolicyId: string;
    DeviceIds: string[];
    accessCategory: string | null;
    installationDate: Date | null;
    serviceReport: string | null;
    isLocked: boolean;
    isDeleted: boolean;
    organizationId: string;
    addressId: string | null;
    createdAt: Date;
    updatedAt: Date;
} & {
    Address: {
        id: string;
        house: string | null;
        block: string | null;
        street: string | null;
        city: string | null;
        state: string | null;
        country: string | null;
        zip: number;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    Documents: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    OperatingUnits: {
        id: string;
        projectId: string;
        name: string;
        operatingUnitTypeId: string | null;
        DeviceIds: string[];
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    OperatingUnitTypes: {
        id: string;
        name: string;
        projectId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    Organization: {
        id: string;
        name: string;
        industry: import("../prisma/generated/postgresClient").$Enums.Industry;
        DeviceIds: string[];
        ItemIds: string[];
        ItemTypeIds: string[];
        CommunicationPolicyIds: string[];
        ParameterIds: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    ProjectType: {
        id: string;
        name: string;
        organizationId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    ServiceReports: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    Tickets: {
        id: string;
        userId: string;
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        ticketDescription: string | null;
        DeviceId: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    PricingPolicy: {
        id: string;
        amount: number;
        currency: import("../prisma/generated/postgresClient").$Enums.CurrencyType;
        createdAt: Date;
        updatedAt: Date;
    } | null;
}>;
export declare function srvcDeviceCache(data: any, operation: operationType): void;
export declare function srvcDeviceCacheByObject(devices: srvcDeviceReadType[]): void;
/**
 * Creates an device and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceCreateArgs} query - An object containing device and account data.
 * @returns {Promise<srvcDeviceCreateType>} - A Promise that resolves to the created device.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDeviceCreate(query: mongoPrisma.DeviceCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceCreateType>;
/**
 * Creates an device and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceCreateManyArgs} query - An object containing device and account data.
 * @returns {Promise<srvcDeviceCreateManyType>} - A Promise that resolves to the created device.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDeviceCreateMany(query: mongoPrisma.DeviceCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceCreateManyType>;
/**
 * Deletes an device, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceDeleteArgs} query - An object containing information related to the device to be deleted.
 * @returns {Promise<srvcDeviceDeleteType>} - A Promise that resolves to the deleted device if successful.
 * @throws {Error} - If the device or associated entities are not found or the operation is not valid.
 */
export declare function srvcDeviceDelete(query: mongoPrisma.DeviceDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceDeleteType>;
/**
 * Deletes an device, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceDeleteManyArgs} query - An object containing information related to the device to be deleted.
 * @returns {Promise<srvcDeviceDeleteManyType>} - A Promise that resolves to the deleted device if successful.
 * @throws {Error} - If the device or associated entities are not found or the operation is not valid.
 */
export declare function srvcDeviceDeleteMany(query: mongoPrisma.DeviceDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceDeleteManyType>;
/**
 * Finds and retrieves an device from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceFindUniqueArgs} query - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceRead(query: mongoPrisma.DeviceFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceReadType>;
/**
 * Finds and retrieves an device from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadByIdType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceReadByIdType>;
/**
 * Finds and retrieves devices from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadManyByIdType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceReadManyByIdType>;
/**
 * Finds and retrieves first device from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceFindFirstArgs} query - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadFirstType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceReadFirst(query: mongoPrisma.DeviceFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceReadFirstType>;
/**
 * Finds and retrieves first device from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.DeviceFindFirstOrThrowArgs} query - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadFirstorThrowType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceReadFirstorThrow(query: mongoPrisma.DeviceFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceReadFirstorThrowType>;
/**
 * Finds and retrieves devices from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceFindManyArgs} query - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadManyType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDeviceReadMany(query: mongoPrisma.DeviceFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceReadManyType>;
/**
 * Updates a device in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceUpdateArgs} query - An object containing information for updating the device.
 * @returns {Promise<srvcDeviceUpdateType>} - A Promise that resolves to the updated device if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDeviceUpdate(query: mongoPrisma.DeviceUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceUpdateType>;
/**
 * Updates devices in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceUpdateManyArgs} query - An object containing information for updating the device.
 * @returns {Promise<srvcDeviceUpdateManyType>} - A Promise that resolves to the updated device if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDeviceUpdateMany(query: mongoPrisma.DeviceUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDeviceUpdateManyType>;
