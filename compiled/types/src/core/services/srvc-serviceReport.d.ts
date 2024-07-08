import { DocumentRelation, PostgresPrismaTransaction, ProjectRelation, TicketRelation, UserRelation } from "./index";
import { MaintenanceReport, ServiceReport, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type ServiceReportRelation = {
    id: string;
    projectId: string;
};
export declare const serviceReportInclude: {
    select: {
        id: boolean;
        projectId: boolean;
    };
};
export type srvcServiceReportCreateType = ServiceReport & {
    Project: ProjectRelation;
} & {
    User: UserRelation;
} & {
    Document: DocumentRelation | null;
} & {
    Ticket: TicketRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
};
export type srvcServiceReportCreateManyType = srvcServiceReportCreateType[] | null;
export type srvcServiceReportUpdateType = ServiceReport & {
    Project: ProjectRelation;
} & {
    User: UserRelation;
} & {
    Document: DocumentRelation | null;
} & {
    Ticket: TicketRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
};
export type srvcServiceReportUpdateManyType = srvcServiceReportUpdateType[];
export type srvcServiceReportDeleteType = ServiceReport & {
    Project: ProjectRelation;
} & {
    User: UserRelation;
} & {
    Document: DocumentRelation | null;
} & {
    Ticket: TicketRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
};
export type srvcServiceReportDeleteManyType = srvcServiceReportDeleteType[];
export type srvcServiceReportReadByIdType = (ServiceReport & {
    Project: ProjectRelation;
} & {
    User: UserRelation;
} & {
    Document: DocumentRelation | null;
} & {
    Ticket: TicketRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
}) | null;
export type srvcServiceReportReadManyByIdType = srvcServiceReportReadByIdType[];
export type srvcServiceReportReadType = (ServiceReport & {
    Project?: ProjectRelation;
} & {
    User?: UserRelation;
} & {
    Document?: DocumentRelation | null;
} & {
    Ticket?: TicketRelation | null;
} & {
    MaintenanceReports?: MaintenanceReport[];
}) | null;
export type srvcServiceReportReadManyType = (ServiceReport & {
    Project?: ProjectRelation;
} & {
    User?: UserRelation;
} & {
    Document?: DocumentRelation | null;
} & {
    Ticket?: TicketRelation | null;
} & {
    MaintenanceReports?: MaintenanceReport[];
})[];
export type srvcServiceReportReadFirstorThrowType = ServiceReport & {
    Project?: ProjectRelation;
} & {
    User?: UserRelation;
} & {
    Document?: DocumentRelation | null;
} & {
    Ticket?: TicketRelation | null;
} & {
    MaintenanceReports?: MaintenanceReport[];
};
export type srvcServiceReportReadFirstType = srvcServiceReportReadFirstorThrowType | null;
export declare function srvcServiceReportCacheByObject(serviceReports: any[]): void;
/**
 * Creates an serviceReport and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceReportCreateArgs} query - An object containing serviceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcServiceReportCreate(query: postgresPrisma.ServiceReportCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportCreateType>;
/**
 * Creates an serviceReport and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceReportCreateManyArgs} query - An object containing serviceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcServiceReportCreateMany(query: postgresPrisma.ServiceReportCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportCreateManyType>;
/**
 * Deletes an serviceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceReportDeleteArgs} query - An object containing information related to the serviceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceReport if successful.
 * @throws {Error} - If the serviceReport or associated entities are not found or the operation is not valid.
 */
export declare function srvcServiceReportDelete(query: postgresPrisma.ServiceReportDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportDeleteType>;
/**
 * Deletes an serviceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceReportDeleteManyArgs} query - An object containing information related to the serviceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceReport if successful.
 * @throws {Error} - If the serviceReport or associated entities are not found or the operation is not valid.
 */
export declare function srvcServiceReportDeleteMany(query: postgresPrisma.ServiceReportDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportDeleteManyType>;
/**
 * Finds and retrieves an serviceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceReportFindUniqueArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportRead(query: postgresPrisma.ServiceReportFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportReadType>;
/**
 * Finds and retrieves an serviceReport from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportReadByIdType>;
/**
 * Finds and retrieves serviceReports from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportReadManyByIdType>;
/**
 * Finds and retrieves first serviceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceReportFindFirstArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportReadFirst(query: postgresPrisma.ServiceReportFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportReadFirstType>;
/**
 * Finds and retrieves first serviceReport from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ServiceReportFindFirstOrThrowArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportReadFirstorThrow(query: postgresPrisma.ServiceReportFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportReadFirstorThrowType>;
/**
 * Finds and retrieves serviceReports from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceReportFindManyArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportReadMany(query: postgresPrisma.ServiceReportFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportReadManyType>;
/**
 * Updates a serviceReport in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceReportUpdateArgs} query - An object containing information for updating the serviceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcServiceReportUpdate(query: postgresPrisma.ServiceReportUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportUpdateType>;
/**
 * Updates serviceReports in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceReportUpdateManyArgs} query - An object containing information for updating the serviceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcServiceReportUpdateMany(query: postgresPrisma.ServiceReportUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceReportUpdateManyType>;
