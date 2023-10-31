import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateServiceReport {
    serviceReport: postgresPrisma.XOR<postgresPrisma.ServiceReportCreateInput, postgresPrisma.ServiceReportUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteServiceReport {
    serviceReport: postgresPrisma.ServiceReportDeleteArgs;
    document?: postgresPrisma.DocumentDeleteArgs;
    maintenanceReport?: postgresPrisma.MaintenanceReportDeleteArgs;
    [key: string]: any;
}
export interface UpdateServiceReport {
    serviceReport: postgresPrisma.ServiceReportUpdateArgs;
    [key: string]: any;
}
export interface ReadServiceReport {
    serviceReport: postgresPrisma.ServiceReportFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateServiceReport} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createServiceReport(data: CreateServiceReport, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteServiceReport} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteServiceReport(data: DeleteServiceReport, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadServiceReport} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllServiceReport(data: ReadServiceReport, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateServiceReport} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateServiceReport(data: UpdateServiceReport, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
