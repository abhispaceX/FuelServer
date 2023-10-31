import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateActivityLog {
    activityLog: mongoPrisma.XOR<mongoPrisma.ActivityLogCreateInput, mongoPrisma.ActivityLogUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteActivityLog {
    activityLog: mongoPrisma.ActivityLogDeleteArgs;
    [key: string]: any;
}
export interface UpdateActivityLog {
    activityLog: mongoPrisma.ActivityLogUpdateArgs;
    [key: string]: any;
}
export interface ReadActivityLog {
    activityLog: mongoPrisma.ActivityLogFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateActivityLog} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createActivityLog(data: CreateActivityLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteActivityLog} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteActivityLog(data: DeleteActivityLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadActivityLog} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllActivityLog(data: ReadActivityLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateActivityLog} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateActivityLog(data: UpdateActivityLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
