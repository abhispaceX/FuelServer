import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateServiceLog {
    serviceLog: postgresPrisma.XOR<postgresPrisma.ServiceLogCreateInput, postgresPrisma.ServiceLogUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteServiceLog {
    serviceLog: postgresPrisma.ServiceLogDeleteArgs;
    [key: string]: any;
}
export interface UpdateServiceLog {
    serviceLog: postgresPrisma.ServiceLogUpdateArgs;
    [key: string]: any;
}
export interface ReadServiceLog {
    serviceLog: postgresPrisma.ServiceLogFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateServiceLog} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createServiceLog(data: CreateServiceLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    deviceLogs: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteServiceLog} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteServiceLog(data: DeleteServiceLog, postgresTx?: postgresClient, mongoTx?: postgresClient): Promise<{
    id: string;
    deviceLogs: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadServiceLog} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllServiceLog(data: ReadServiceLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    deviceLogs: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateServiceLog} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateServiceLog(data: UpdateServiceLog, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    deviceLogs: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
