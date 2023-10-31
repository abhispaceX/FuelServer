import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneAsset {
    asset: mongoPrisma.AssetCreateArgs;
    [key: string]: any;
}
export interface DeleteOneAsset {
    asset: mongoPrisma.AssetDeleteArgs;
    [key: string]: any;
}
export interface UpdateOneAsset {
    asset: mongoPrisma.AssetUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyAsset {
    asset: mongoPrisma.AssetUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneAsset {
    asset: mongoPrisma.AssetFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyAsset {
    asset: mongoPrisma.AssetFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneAsset} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneAsset(data: CreateOneAsset, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    activeAction: string | null;
    actionHistory: string[];
    assetState: string | null;
    configuration: string;
    isDeleted: boolean;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneAsset} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyAsset(data: CreateOneAsset[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneAsset} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneAsset(data: DeleteOneAsset, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    activeAction: string | null;
    actionHistory: string[];
    assetState: string | null;
    configuration: string;
    isDeleted: boolean;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneAsset} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyAsset(data: DeleteOneAsset[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a asset from a database based on specified criteria.
 *
 * @param {ReadOneAsset} data - An object containing search criteria and options for asset retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of assets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneAsset(data: ReadOneAsset, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    activeAction: string | null;
    actionHistory: string[];
    assetState: string | null;
    configuration: string;
    isDeleted: boolean;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves assets from a database based on specified criteria.
 *
 * @param {ReadManyAsset} data - An object containing search criteria and options for asset retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of assets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyAsset(data: ReadManyAsset, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    activeAction: string | null;
    actionHistory: string[];
    assetState: string | null;
    configuration: string;
    isDeleted: boolean;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a asset in a database based on the provided data.
 *
 * @param {UpdateOneAsset} data - An object containing information for updating the asset.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated asset if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneAsset(data: UpdateOneAsset, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    activeAction: string | null;
    actionHistory: string[];
    assetState: string | null;
    configuration: string;
    isDeleted: boolean;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates assets in a database based on the provided data.
 *
 * @param {UpdateManyAsset} data - An object containing information for updating the asset.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated asset if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyAsset(data: UpdateManyAsset, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
