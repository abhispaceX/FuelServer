import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateAsset {
    asset: mongoPrisma.XOR<mongoPrisma.AssetCreateInput, mongoPrisma.AssetUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteAsset {
    asset: mongoPrisma.AssetDeleteArgs;
    [key: string]: any;
}
export interface UpdateAsset {
    asset: mongoPrisma.AssetUpdateArgs;
    [key: string]: any;
}
export interface ReadAsset {
    asset: mongoPrisma.AssetFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateAsset} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createAsset(data: CreateAsset, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteAsset} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteAsset(data: DeleteAsset, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadAsset} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAsset(data: ReadAsset, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateAsset} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateAsset(data: UpdateAsset, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
