import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateViewLog {
    viewLog: mongoPrisma.XOR<mongoPrisma.ViewLogCreateInput, mongoPrisma.ViewLogUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteViewLog {
    viewLog: mongoPrisma.ViewLogDeleteArgs;
    [key: string]: any;
}
export interface UpdateViewLog {
    viewLog: mongoPrisma.ViewLogUpdateArgs;
    [key: string]: any;
}
export interface ReadViewLog {
    viewLog: mongoPrisma.ViewLogFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateViewLog} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createViewLog(data: CreateViewLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteViewLog} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteViewLog(data: DeleteViewLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadViewLog} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllViewLog(data: ReadViewLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateViewLog} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateViewLog(data: UpdateViewLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
