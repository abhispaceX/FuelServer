import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateDevice {
    device: mongoPrisma.XOR<mongoPrisma.DeviceCreateInput, mongoPrisma.DeviceUncheckedCreateInput>;
    asset: mongoPrisma.XOR<mongoPrisma.AssetCreateInput, mongoPrisma.AssetUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteDevice {
    device: mongoPrisma.DeviceDeleteArgs;
    connectionPolicy: mongoPrisma.ConnectionPolicyDeleteArgs;
    asset?: mongoPrisma.AssetDeleteArgs;
    connection?: mongoPrisma.ConnectionDeleteArgs;
    accessPolicy: mongoPrisma.AccessPolicyDeleteArgs;
    [key: string]: any;
}
export interface UpdateDevice {
    device: mongoPrisma.DeviceUpdateArgs;
    [key: string]: any;
}
export interface ReadDevice {
    device: mongoPrisma.DeviceFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateDevice} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createDevice(data: CreateDevice, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    deviceName: string;
    itemId: string;
    assetId: string;
    projectId: string;
    deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceStatus;
    pricingPolicy: string | null;
    metadata: mongoPrisma.JsonValue;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteDevice} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteDevice(data: DeleteDevice, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    pricingPolicy: string | null;
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendor: string;
        itemCode: string;
        itemTypeId: string;
        metadata: string | null;
        configuration: string | null;
        communicationPolicyId: string | null;
        firmware: number | null;
        description: string | null;
        tags: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    Asset: {
        id: string;
        serialNumber: string;
        location: string | null;
        activeAction: string | null;
        actionHistory: string[];
        assetState: string | null;
        configuration: string | null;
        communicationPolicyId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ConnectionPolicy: {
        id: string;
        connectionString: string;
        connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
        certificate: string | null;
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
    projectId: string;
    deviceName: string;
    deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceStatus;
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
    assetId: string;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadDevice} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readDevice(data: ReadDevice, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    deviceName: string;
    itemId: string;
    assetId: string;
    projectId: string;
    deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceStatus;
    pricingPolicy: string | null;
    metadata: mongoPrisma.JsonValue;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateDevice} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateDevice(data: UpdateDevice, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    deviceName: string;
    itemId: string;
    assetId: string;
    projectId: string;
    deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceStatus;
    pricingPolicy: string | null;
    metadata: mongoPrisma.JsonValue;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
