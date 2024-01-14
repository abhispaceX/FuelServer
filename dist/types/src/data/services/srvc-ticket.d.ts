import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an ticket and an associated account in a database.
 *
 * @param {postgresPrisma.TicketCreateArgs} query - An object containing ticket and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created ticket.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcTicketCreate(query: postgresPrisma.TicketCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    User: {
        id: string;
        SilhouetteId: string | null;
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
        pricingPolicyId: string;
        DeviceIds: string[];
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
    ServiceReports: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    DeviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an ticket and an associated account in a database.
 *
 * @param {postgresPrisma.TicketCreateManyArgs} query - An object containing ticket and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created ticket.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcTicketCreateMany(query: postgresPrisma.TicketCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    User: {
        id: string;
        SilhouetteId: string | null;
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
        pricingPolicyId: string;
        DeviceIds: string[];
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
    ServiceReports: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    DeviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an ticket, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.TicketDeleteArgs} query - An object containing information related to the ticket to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted ticket if successful.
 * @throws {Error} - If the ticket or associated entities are not found or the operation is not valid.
 */
export declare function srvcTicketDelete(query: postgresPrisma.TicketDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    User: {
        id: string;
        SilhouetteId: string | null;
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
        pricingPolicyId: string;
        DeviceIds: string[];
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
    ServiceReports: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    DeviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an ticket, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.TicketDeleteManyArgs} query - An object containing information related to the ticket to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted ticket if successful.
 * @throws {Error} - If the ticket or associated entities are not found or the operation is not valid.
 */
export declare function srvcTicketDeleteMany(query: postgresPrisma.TicketDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    User: {
        id: string;
        SilhouetteId: string | null;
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
        pricingPolicyId: string;
        DeviceIds: string[];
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
    ServiceReports: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    DeviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an ticket from a database based on specified criteria.
 *
 * @param {postgresPrisma.TicketFindUniqueArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketRead(query: postgresPrisma.TicketFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    DeviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an ticket from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves tickets from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first ticket from a database based on specified criteria.
 *
 * @param {postgresPrisma.TicketFindFirstArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketReadFirst(query: postgresPrisma.TicketFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    DeviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first ticket from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.TicketFindFirstOrThrowArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketReadFirstorThrow(query: postgresPrisma.TicketFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    DeviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves tickets from a database based on specified criteria.
 *
 * @param {postgresPrisma.TicketFindManyArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketReadMany(query: postgresPrisma.TicketFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    DeviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a ticket in a database based on the provided data.
 *
 * @param {postgresPrisma.TicketUpdateArgs} query - An object containing information for updating the ticket.
 * @returns {Promise<Object>} - A Promise that resolves to the updated ticket if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcTicketUpdate(query: postgresPrisma.TicketUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    User: {
        id: string;
        SilhouetteId: string | null;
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
        pricingPolicyId: string;
        DeviceIds: string[];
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
    ServiceReports: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    DeviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates tickets in a database based on the provided data.
 *
 * @param {postgresPrisma.TicketUpdateManyArgs} query - An object containing information for updating the ticket.
 * @returns {Promise<Object>} - A Promise that resolves to the updated ticket if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcTicketUpdateMany(query: postgresPrisma.TicketUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    User: {
        id: string;
        SilhouetteId: string | null;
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
        pricingPolicyId: string;
        DeviceIds: string[];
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
    ServiceReports: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    userId: string;
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    ticketDescription: string | null;
    DeviceId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
