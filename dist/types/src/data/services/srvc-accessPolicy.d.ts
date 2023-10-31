import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface UpdateOneAccessPolicy {
    accessPolicy: mongoPrisma.AccessPolicyUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyAccessPolicy {
    accessPolicy: mongoPrisma.AccessPolicyUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneAccessPolicy {
    accessPolicy: mongoPrisma.AccessPolicyFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyAccessPolicy {
    accessPolicy: mongoPrisma.AccessPolicyFindManyArgs;
    [key: string]: any;
}
export interface CreateOneAccessPolicy {
    accessPolicy: mongoPrisma.AccessPolicyCreateArgs;
    accessContext: postgresPrisma.AccessContextCreateArgs;
    [key: string]: any;
}
export interface DeleteOneAccessPolicy {
    accessPolicy: mongoPrisma.AccessPolicyDeleteArgs;
    accessContext?: postgresPrisma.AccessContextDeleteArgs;
    [key: string]: any;
}
export interface UpdateAccessPolicy {
    accessPolicy: mongoPrisma.AccessPolicyUpdateArgs;
    [key: string]: any;
}
export interface ReadAccessPolicy {
    accessPolicy: mongoPrisma.AccessPolicyFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {Object} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneAccessPolicy(data: CreateOneAccessPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    accounts: string[];
    accessContext: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function createManyAccessPolicy(data: CreateOneAccessPolicy[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {Object} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneAccessPolicy(data: DeleteOneAccessPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    accounts: string[];
    accessContext: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function deleteManyAccessPolicy(data: DeleteOneAccessPolicy[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a accessPolicy from a database based on specified criteria.
 *
 * @param {ReadOneAccessPolicy} data - An object containing search criteria and options for accessPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneAccessPolicy(data: ReadOneAccessPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    accounts: string[];
    accessContext: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves accessPolicys from a database based on specified criteria.
 *
 * @param {ReadManyAccessPolicy} data - An object containing search criteria and options for accessPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyAccessPolicy(data: ReadManyAccessPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    accounts: string[];
    accessContext: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a accessPolicy in a database based on the provided data.
 *
 * @param {UpdateOneAccessPolicy} data - An object containing information for updating the accessPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated accessPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneAccessPolicy(data: UpdateOneAccessPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    accounts: string[];
    accessContext: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates accessPolicys in a database based on the provided data.
 *
 * @param {UpdateManyAccessPolicy} data - An object containing information for updating the accessPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated accessPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyAccessPolicy(data: UpdateManyAccessPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
