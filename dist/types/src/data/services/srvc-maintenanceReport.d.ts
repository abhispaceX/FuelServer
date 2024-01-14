import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an maintenanceReport and an associated account in a database.
 *
 * @param {postgresPrisma.MaintenanceReportCreateArgs} query - An object containing maintenanceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created maintenanceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcMaintenanceReportCreate(query: postgresPrisma.MaintenanceReportCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
    ServiceReport: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    ServiceLog: {
        id: string;
        DeviceLogIds: string[];
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        serviceDate: Date | null;
        serviceStaff: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    documentId: string;
    serviceLogId: string | null;
    serviceReportId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an maintenanceReport and an associated account in a database.
 *
 * @param {postgresPrisma.MaintenanceReportCreateManyArgs} query - An object containing maintenanceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created maintenanceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcMaintenanceReportCreateMany(query: postgresPrisma.MaintenanceReportCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
    ServiceReport: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    ServiceLog: {
        id: string;
        DeviceLogIds: string[];
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        serviceDate: Date | null;
        serviceStaff: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    documentId: string;
    serviceLogId: string | null;
    serviceReportId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an maintenanceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.MaintenanceReportDeleteArgs} query - An object containing information related to the maintenanceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted maintenanceReport if successful.
 * @throws {Error} - If the maintenanceReport or associated entities are not found or the operation is not valid.
 */
export declare function srvcMaintenanceReportDelete(query: postgresPrisma.MaintenanceReportDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
    ServiceReport: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    ServiceLog: {
        id: string;
        DeviceLogIds: string[];
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        serviceDate: Date | null;
        serviceStaff: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    documentId: string;
    serviceLogId: string | null;
    serviceReportId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an maintenanceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.MaintenanceReportDeleteManyArgs} query - An object containing information related to the maintenanceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted maintenanceReport if successful.
 * @throws {Error} - If the maintenanceReport or associated entities are not found or the operation is not valid.
 */
export declare function srvcMaintenanceReportDeleteMany(query: postgresPrisma.MaintenanceReportDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
    ServiceReport: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    ServiceLog: {
        id: string;
        DeviceLogIds: string[];
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        serviceDate: Date | null;
        serviceStaff: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    documentId: string;
    serviceLogId: string | null;
    serviceReportId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an maintenanceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.MaintenanceReportFindUniqueArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportRead(query: postgresPrisma.MaintenanceReportFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    documentId: string;
    serviceLogId: string | null;
    serviceReportId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an maintenanceReport from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves maintenanceReports from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first maintenanceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.MaintenanceReportFindFirstArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportReadFirst(query: postgresPrisma.MaintenanceReportFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    documentId: string;
    serviceLogId: string | null;
    serviceReportId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first maintenanceReport from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.MaintenanceReportFindFirstOrThrowArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportReadFirstorThrow(query: postgresPrisma.MaintenanceReportFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    documentId: string;
    serviceLogId: string | null;
    serviceReportId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves maintenanceReports from a database based on specified criteria.
 *
 * @param {postgresPrisma.MaintenanceReportFindManyArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportReadMany(query: postgresPrisma.MaintenanceReportFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    documentId: string;
    serviceLogId: string | null;
    serviceReportId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a maintenanceReport in a database based on the provided data.
 *
 * @param {postgresPrisma.MaintenanceReportUpdateArgs} query - An object containing information for updating the maintenanceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated maintenanceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcMaintenanceReportUpdate(query: postgresPrisma.MaintenanceReportUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
    ServiceReport: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    ServiceLog: {
        id: string;
        DeviceLogIds: string[];
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        serviceDate: Date | null;
        serviceStaff: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    documentId: string;
    serviceLogId: string | null;
    serviceReportId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates maintenanceReports in a database based on the provided data.
 *
 * @param {postgresPrisma.MaintenanceReportUpdateManyArgs} query - An object containing information for updating the maintenanceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated maintenanceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcMaintenanceReportUpdateMany(query: postgresPrisma.MaintenanceReportUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
    ServiceReport: {
        id: string;
        projectId: string;
        maintenanceUser: string;
        warrantyDocument: string | null;
        ticketId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    ServiceLog: {
        id: string;
        DeviceLogIds: string[];
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        serviceDate: Date | null;
        serviceStaff: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    documentId: string;
    serviceLogId: string | null;
    serviceReportId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
