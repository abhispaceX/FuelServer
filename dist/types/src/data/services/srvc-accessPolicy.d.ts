import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export interface CreateAccessPolicy {
    accessPolicy: mongoPrisma.XOR<mongoPrisma.AccessPolicyCreateInput, mongoPrisma.AccessPolicyUncheckedCreateInput>;
    accessContext?: postgresPrisma.XOR<postgresPrisma.AccessContextCreateInput, postgresPrisma.AccessContextUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteAccessPolicy {
    accessPolicy: mongoPrisma.AccessPolicyDeleteArgs;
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
export declare function createAccessPolicy(data: CreateAccessPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    accounts: string[];
    accessContext: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {Object} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteAccessPolicy(data: DeleteAccessPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    accounts: string[];
    accessContext: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {UpdateAccessPolicy} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAccessPolicy(data: ReadAccessPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    accounts: string[];
    accessContext: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateAccessPolicy} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateAccessPolicy(data: UpdateAccessPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    accounts: string[];
    accessContext: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
