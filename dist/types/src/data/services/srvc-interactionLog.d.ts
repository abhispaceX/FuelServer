import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateInteractionLog {
    interactionLog: mongoPrisma.XOR<mongoPrisma.InteractionLogCreateInput, mongoPrisma.InteractionLogUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteInteractionLog {
    interactionLog: mongoPrisma.InteractionLogDeleteArgs;
    [key: string]: any;
}
export interface UpdateInteractionLog {
    interactionLog: mongoPrisma.InteractionLogUpdateArgs;
    [key: string]: any;
}
export interface ReadInteractionLog {
    interactionLog: mongoPrisma.InteractionLogFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateInteractionLog} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createInteractionLog(data: CreateInteractionLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    log: mongoPrisma.JsonValue;
    ipAddress: string | null;
    deviceId: string;
    os: string | null;
    metadata: mongoPrisma.JsonValue;
    fromDate: Date | null;
    toDate: Date | null;
    historicViewLogId: string | null;
    sessionViewLogId: string | null;
    highlightedViewLogId: string | null;
    historicActivityLogId: string | null;
    sessionActivityLogId: string | null;
    highlightedActivityLogId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteInteractionLog} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteInteractionLog(data: DeleteInteractionLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    log: mongoPrisma.JsonValue;
    ipAddress: string | null;
    deviceId: string;
    os: string | null;
    metadata: mongoPrisma.JsonValue;
    fromDate: Date | null;
    toDate: Date | null;
    historicViewLogId: string | null;
    sessionViewLogId: string | null;
    highlightedViewLogId: string | null;
    historicActivityLogId: string | null;
    sessionActivityLogId: string | null;
    highlightedActivityLogId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadInteractionLog} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllInteractionLog(data: ReadInteractionLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    log: mongoPrisma.JsonValue;
    ipAddress: string | null;
    deviceId: string;
    os: string | null;
    metadata: mongoPrisma.JsonValue;
    fromDate: Date | null;
    toDate: Date | null;
    historicViewLogId: string | null;
    sessionViewLogId: string | null;
    highlightedViewLogId: string | null;
    historicActivityLogId: string | null;
    sessionActivityLogId: string | null;
    highlightedActivityLogId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateInteractionLog} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateInteractionLog(data: UpdateInteractionLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    log: mongoPrisma.JsonValue;
    ipAddress: string | null;
    deviceId: string;
    os: string | null;
    metadata: mongoPrisma.JsonValue;
    fromDate: Date | null;
    toDate: Date | null;
    historicViewLogId: string | null;
    sessionViewLogId: string | null;
    highlightedViewLogId: string | null;
    historicActivityLogId: string | null;
    sessionActivityLogId: string | null;
    highlightedActivityLogId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
