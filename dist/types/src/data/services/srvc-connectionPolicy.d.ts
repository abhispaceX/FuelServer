import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateConnectionPolicy {
    connectionPolicy: mongoPrisma.XOR<mongoPrisma.ConnectionPolicyCreateInput, mongoPrisma.ConnectionPolicyUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyDeleteArgs;
    certificate?: mongoPrisma.CertificateDeleteArgs;
    [key: string]: any;
}
export interface UpdateConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyUpdateArgs;
    [key: string]: any;
}
export interface ReadConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateConnectionPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createConnectionPolicy(data: CreateConnectionPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteConnectionPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteConnectionPolicy(data: DeleteConnectionPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadConnectionPolicy} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readConnectionPolicy(data: ReadConnectionPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateConnectionPolicy} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateConnectionPolicy(data: UpdateConnectionPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
