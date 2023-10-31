import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateTicket {
    ticket: postgresPrisma.XOR<postgresPrisma.TicketCreateInput, postgresPrisma.TicketUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteTicket {
    ticket: postgresPrisma.TicketDeleteArgs;
    serviceReport?: postgresPrisma.ServiceReportDeleteArgs;
    [key: string]: any;
}
export interface UpdateTicket {
    ticket: postgresPrisma.TicketUpdateArgs;
    [key: string]: any;
}
export interface ReadTicket {
    ticket: postgresPrisma.TicketFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateTicket} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createTicket(data: CreateTicket, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    deviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteTicket} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteTicket(data: DeleteTicket, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    User: {
        id: string;
        silhouetteId: string | null;
        firstName: string;
        lastName: string;
        dob: Date | null;
        occupation: import("../prisma/generated/postgresClient").$Enums.Occupation | null;
        profileStatus: boolean | null;
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    Project: {
        id: string;
        name: string;
        description: string | null;
        status: boolean | null;
        projectTypeId: string | null;
        assets: string[];
        accessCategory: string | null;
        installationDate: Date | null;
        serviceReport: string | null;
        isLocked: boolean;
        isDeleted: boolean;
        organizationId: string;
        addressId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    ServiceReport: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        ServiceReport: number;
        Project: number;
        User: number;
    };
    deviceId: string;
    projectId: string | null;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadTicket} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllTicket(data: ReadTicket, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    deviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateTicket} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateTicket(data: UpdateTicket, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    deviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
