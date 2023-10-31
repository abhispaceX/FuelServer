import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneConnection {
    connection: mongoPrisma.ConnectionCreateArgs;
    [key: string]: any;
}
export interface DeleteOneConnection {
    connection: mongoPrisma.ConnectionDeleteArgs;
    [key: string]: any;
}
export interface UpdateOneConnection {
    connection: mongoPrisma.ConnectionUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyConnection {
    connection: mongoPrisma.ConnectionUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneConnection {
    connection: mongoPrisma.ConnectionFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyConnection {
    connection: mongoPrisma.ConnectionFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneConnection} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneConnection(data: CreateOneConnection, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    asset: string;
    connectionString: string;
    initiationTime: Date | null;
    bootAction: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function createManyConnection(data: CreateOneConnection[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneConnection} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneConnection(data: DeleteOneConnection, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    asset: string;
    connectionString: string;
    initiationTime: Date | null;
    bootAction: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function deleteManyConnection(data: DeleteOneConnection[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadOneConnection} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneConnection(data: ReadOneConnection, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    asset: string;
    connectionString: string;
    initiationTime: Date | null;
    bootAction: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadManyConnection} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyConnection(data: ReadManyConnection, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    asset: string;
    connectionString: string;
    initiationTime: Date | null;
    bootAction: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateOneConnection} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneConnection(data: UpdateOneConnection, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    asset: string;
    connectionString: string;
    initiationTime: Date | null;
    bootAction: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateManyConnection} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyConnection(data: UpdateManyConnection, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
