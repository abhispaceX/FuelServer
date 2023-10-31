import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneDevice {
    device: mongoPrisma.DeviceCreateArgs;
    asset: mongoPrisma.AssetCreateArgs;
    configuration: mongoPrisma.ConfigurationCreateInput;
    [key: string]: any;
}
export interface DeleteOneDevice {
    device: mongoPrisma.DeviceDeleteArgs;
    connectionPolicy?: mongoPrisma.ConnectionPolicyDeleteArgs;
    asset?: mongoPrisma.AssetDeleteArgs;
    connection?: mongoPrisma.ConnectionDeleteArgs;
    accessPolicy?: mongoPrisma.AccessPolicyDeleteArgs;
    [key: string]: any;
}
export interface DeleteManyDevice {
    device: mongoPrisma.DeviceDeleteManyArgs;
    connectionPolicy?: mongoPrisma.ConnectionPolicyDeleteArgs;
    asset?: mongoPrisma.AssetDeleteArgs;
    connection?: mongoPrisma.ConnectionDeleteArgs;
    accessPolicy: mongoPrisma.AccessPolicyDeleteArgs;
    [key: string]: any;
}
export interface UpdateOneDevice {
    device: mongoPrisma.DeviceUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyDevice {
    device: mongoPrisma.DeviceUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneDevice {
    device: mongoPrisma.DeviceFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyDevice {
    device: mongoPrisma.DeviceFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneDevice} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneDevice(data: CreateOneDevice, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    deviceName: string;
    itemId: string;
    projectId: string;
    deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceStatus;
    pricingPolicy: string | null;
    metadata: mongoPrisma.JsonValue;
    configuration: string;
    communicationPolicyId: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    serialNumber: string;
    location: string | null;
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneDevice} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyDevice(data: CreateOneDevice[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneDevice} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneDevice(data: DeleteOneDevice, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    configuration: string;
    pricingPolicy: string | null;
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendor: string;
        itemCode: string;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
        configuration: string;
        communicationPolicyId: string;
        firmware: string | null;
        description: string | null;
        tags: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    Asset: {
        id: string;
        activeAction: string | null;
        actionHistory: string[];
        assetState: string | null;
        configuration: string;
        isDeleted: boolean;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
    ConnectionPolicy: {
        id: string;
        connectionString: string;
        protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
        shadowName: string | null;
        communicationPolicyId: string;
        apiKey: string | null;
        deviceId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    AccessPolicy: {
        id: string;
        name: string;
        accounts: string[];
        accessContext: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
    InteractionLog: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    PricingPolicy: {
        id: string;
        amount: number;
        currency: import("../prisma/generated/mongoClient").$Enums.CurrencyType;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    location: string | null;
    metadata: mongoPrisma.JsonValue;
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        Item: number;
        Asset: number;
        ConnectionPolicy: number;
        ConnectionHistory: number;
        AccessPolicy: number;
        PricingPolicy: number;
        InteractionLog: number;
    };
    isDeleted: boolean;
    communicationPolicyId: string;
    deviceName: string;
    projectId: string;
    deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceStatus;
    serialNumber: string;
    ConnectionHistory: {
        id: string;
        asset: string;
        connectionString: string;
        initiationTime: Date | null;
        bootAction: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
    itemId: string;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyDevice} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyDevice(data: DeleteOneDevice[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a device from a database based on specified criteria.
 *
 * @param {ReadOneDevice} data - An object containing search criteria and options for device retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneDevice(data: ReadOneDevice, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    deviceName: string;
    itemId: string;
    projectId: string;
    deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceStatus;
    pricingPolicy: string | null;
    metadata: mongoPrisma.JsonValue;
    configuration: string;
    communicationPolicyId: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    serialNumber: string;
    location: string | null;
} | null>;
/**
 * Finds and retrieves devices from a database based on specified criteria.
 *
 * @param {ReadManyDevice} data - An object containing search criteria and options for device retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyDevice(data: ReadManyDevice, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    deviceName: string;
    itemId: string;
    projectId: string;
    deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceStatus;
    pricingPolicy: string | null;
    metadata: mongoPrisma.JsonValue;
    configuration: string;
    communicationPolicyId: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    serialNumber: string;
    location: string | null;
}[]>;
/**
 * Updates a device in a database based on the provided data.
 *
 * @param {UpdateOneDevice} data - An object containing information for updating the device.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated device if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneDevice(data: UpdateOneDevice, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    deviceName: string;
    itemId: string;
    projectId: string;
    deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceStatus;
    pricingPolicy: string | null;
    metadata: mongoPrisma.JsonValue;
    configuration: string;
    communicationPolicyId: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    serialNumber: string;
    location: string | null;
}>;
/**
 * Updates devices in a database based on the provided data.
 *
 * @param {UpdateManyDevice} data - An object containing information for updating the device.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated device if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyDevice(data: UpdateManyDevice, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
