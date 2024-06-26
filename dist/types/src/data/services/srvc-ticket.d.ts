import { PostgresPrismaTransaction, ProjectRelation, ServiceReportRelation, UserRelation } from "./index";
import { Ticket, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type TicketRelation = {
    id: string;
    userId: string;
    DeviceId: string;
};
export declare const ticketInclude: {
    select: {
        id: boolean;
        userId: boolean;
        DeviceId: boolean;
    };
};
export type srvcTicketCreateType = Ticket & {
    User: UserRelation;
} & {
    Project: ProjectRelation | null;
} & {
    ServiceReports: ServiceReportRelation[];
};
export type srvcTicketCreateManyType = srvcTicketCreateType[] | null;
export type srvcTicketUpdateType = Ticket & {
    User: UserRelation;
} & {
    Project: ProjectRelation | null;
} & {
    ServiceReports: ServiceReportRelation[];
};
export type srvcTicketUpdateManyType = srvcTicketUpdateType[];
export type srvcTicketDeleteType = Ticket & {
    User: UserRelation;
} & {
    Project: ProjectRelation | null;
} & {
    ServiceReports: ServiceReportRelation[];
};
export type srvcTicketDeleteManyType = srvcTicketDeleteType[];
export type srvcTicketReadByIdType = (Ticket & {
    User: UserRelation;
} & {
    Project: ProjectRelation | null;
} & {
    ServiceReports: ServiceReportRelation[];
}) | null;
export type srvcTicketReadManyByIdType = srvcTicketReadByIdType[];
export type srvcTicketReadType = (Ticket & {
    User?: UserRelation;
} & {
    Project?: ProjectRelation | null;
} & {
    ServiceReports?: ServiceReportRelation[];
}) | null;
export type srvcTicketReadManyType = (Ticket & {
    User?: UserRelation;
} & {
    Project?: ProjectRelation | null;
} & {
    ServiceReports?: ServiceReportRelation[];
})[];
export type srvcTicketReadFirstorThrowType = Ticket & {
    User?: UserRelation;
} & {
    Project?: ProjectRelation | null;
} & {
    ServiceReports?: ServiceReportRelation[];
};
export type srvcTicketReadFirstType = srvcTicketReadFirstorThrowType | null;
export declare function srvcTicketCacheByObject(tickets: any[]): void;
/**
 * Creates an ticket and an associated account in a database.
 *
 * @param {postgresPrisma.TicketCreateArgs} query - An object containing ticket and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created ticket.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcTicketCreate(query: postgresPrisma.TicketCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketCreateType>;
/**
 * Creates an ticket and an associated account in a database.
 *
 * @param {postgresPrisma.TicketCreateManyArgs} query - An object containing ticket and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created ticket.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcTicketCreateMany(query: postgresPrisma.TicketCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketCreateManyType>;
/**
 * Deletes an ticket, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.TicketDeleteArgs} query - An object containing information related to the ticket to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted ticket if successful.
 * @throws {Error} - If the ticket or associated entities are not found or the operation is not valid.
 */
export declare function srvcTicketDelete(query: postgresPrisma.TicketDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketDeleteType>;
/**
 * Deletes an ticket, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.TicketDeleteManyArgs} query - An object containing information related to the ticket to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted ticket if successful.
 * @throws {Error} - If the ticket or associated entities are not found or the operation is not valid.
 */
export declare function srvcTicketDeleteMany(query: postgresPrisma.TicketDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketDeleteManyType>;
/**
 * Finds and retrieves an ticket from a database based on specified criteria.
 *
 * @param {postgresPrisma.TicketFindUniqueArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketRead(query: postgresPrisma.TicketFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketReadType>;
/**
 * Finds and retrieves an ticket from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketReadByIdType>;
/**
 * Finds and retrieves tickets from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketReadManyByIdType>;
/**
 * Finds and retrieves first ticket from a database based on specified criteria.
 *
 * @param {postgresPrisma.TicketFindFirstArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketReadFirst(query: postgresPrisma.TicketFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketReadFirstType>;
/**
 * Finds and retrieves first ticket from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.TicketFindFirstOrThrowArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketReadFirstorThrow(query: postgresPrisma.TicketFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketReadFirstorThrowType>;
/**
 * Finds and retrieves tickets from a database based on specified criteria.
 *
 * @param {postgresPrisma.TicketFindManyArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTicketReadMany(query: postgresPrisma.TicketFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketReadManyType>;
/**
 * Updates a ticket in a database based on the provided data.
 *
 * @param {postgresPrisma.TicketUpdateArgs} query - An object containing information for updating the ticket.
 * @returns {Promise<Object>} - A Promise that resolves to the updated ticket if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcTicketUpdate(query: postgresPrisma.TicketUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketUpdateType>;
/**
 * Updates tickets in a database based on the provided data.
 *
 * @param {postgresPrisma.TicketUpdateManyArgs} query - An object containing information for updating the ticket.
 * @returns {Promise<Object>} - A Promise that resolves to the updated ticket if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcTicketUpdateMany(query: postgresPrisma.TicketUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTicketUpdateManyType>;
