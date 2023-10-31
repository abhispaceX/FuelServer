import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyCreateArgs;
    [key: string]: any;
}
export interface CreateManyConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyCreateManyInput | mongoPrisma.ConnectionPolicyCreateManyInput[];
    [key: string]: any;
}
export interface DeleteOneConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyDeleteArgs;
    certificate?: mongoPrisma.CertificateDeleteArgs;
    [key: string]: any;
}
export interface DeleteManyConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyDeleteManyArgs;
    certificate?: mongoPrisma.CertificateDeleteArgs;
    [key: string]: any;
}
export interface UpdateOneConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyConnectionPolicy {
    connectionPolicy: mongoPrisma.ConnectionPolicyFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneConnectionPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneConnectionPolicy(data: CreateOneConnectionPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyConnectionPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyConnectionPolicy(data: CreateOneConnectionPolicy[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneConnectionPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneConnectionPolicy(data: DeleteOneConnectionPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyConnectionPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyConnectionPolicy(data: DeleteOneConnectionPolicy[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadConnectionPolicy} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
/**
 * Finds and retrieves a connectionPolicy from a database based on specified criteria.
 *
 * @param {ReadOneConnectionPolicy} data - An object containing search criteria and options for connectionPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneConnectionPolicy(data: ReadOneConnectionPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
} | null>;
/**
 * Finds and retrieves connectionPolicys from a database based on specified criteria.
 *
 * @param {ReadManyConnectionPolicy} data - An object containing search criteria and options for connectionPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyConnectionPolicy(data: ReadManyConnectionPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}[]>;
/**
 * Updates a connectionPolicy in a database based on the provided data.
 *
 * @param {UpdateOneConnectionPolicy} data - An object containing information for updating the connectionPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated connectionPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneConnectionPolicy(data: UpdateOneConnectionPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Updates connectionPolicys in a database based on the provided data.
 *
 * @param {UpdateManyConnectionPolicy} data - An object containing information for updating the connectionPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated connectionPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyConnectionPolicy(data: UpdateManyConnectionPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
