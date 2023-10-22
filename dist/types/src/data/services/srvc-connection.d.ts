import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateConnection {
    connection: mongoPrisma.XOR<mongoPrisma.ConnectionCreateInput, mongoPrisma.ConnectionUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteConnection {
    connection: mongoPrisma.ConnectionDeleteArgs;
    [key: string]: any;
}
export interface UpdateConnection {
    connection: mongoPrisma.ConnectionUpdateArgs;
    [key: string]: any;
}
export interface ReadConnection {
    connection: mongoPrisma.ConnectionFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateConnection} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createConnection(data: CreateConnection, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteConnection} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteConnection(data: DeleteConnection, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadConnection} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readConnection(data: ReadConnection, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
 * @param {UpdateConnection} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateConnection(data: UpdateConnection, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    asset: string;
    connectionString: string;
    initiationTime: Date | null;
    bootAction: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
