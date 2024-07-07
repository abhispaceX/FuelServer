import { DocumentRelation, PostgresPrismaTransaction, ServiceLogRelation, ServiceReportRelation } from "./index";
import { MaintenanceReport, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcMaintenanceReportCreateType = MaintenanceReport & {
    Document: DocumentRelation;
} & {
    ServiceLog: ServiceLogRelation | null;
} & {
    ServiceReport: ServiceReportRelation | null;
};
export type srvcMaintenanceReportCreateManyType = srvcMaintenanceReportCreateType[] | null;
export type srvcMaintenanceReportUpdateType = MaintenanceReport & {
    Document: DocumentRelation;
} & {
    ServiceLog: ServiceLogRelation | null;
} & {
    ServiceReport: ServiceReportRelation | null;
};
export type srvcMaintenanceReportUpdateManyType = srvcMaintenanceReportUpdateType[];
export type srvcMaintenanceReportDeleteType = MaintenanceReport & {
    Document: DocumentRelation;
} & {
    ServiceLog: ServiceLogRelation | null;
} & {
    ServiceReport: ServiceReportRelation | null;
};
export type srvcMaintenanceReportDeleteManyType = srvcMaintenanceReportDeleteType[];
export type srvcMaintenanceReportReadByIdType = (MaintenanceReport & {
    Document: DocumentRelation;
} & {
    ServiceLog: ServiceLogRelation | null;
} & {
    ServiceReport: ServiceReportRelation | null;
}) | null;
export type srvcMaintenanceReportReadManyByIdType = srvcMaintenanceReportReadByIdType[];
export type srvcMaintenanceReportReadType = (MaintenanceReport & {
    Document?: DocumentRelation;
} & {
    ServiceLog?: ServiceLogRelation | null;
} & {
    ServiceReport?: ServiceReportRelation | null;
}) | null;
export type srvcMaintenanceReportReadManyType = (MaintenanceReport & {
    Document?: DocumentRelation;
} & {
    ServiceLog?: ServiceLogRelation | null;
} & {
    ServiceReport?: ServiceReportRelation | null;
})[];
export type srvcMaintenanceReportReadFirstorThrowType = MaintenanceReport & {
    Document?: DocumentRelation;
} & {
    ServiceLog?: ServiceLogRelation | null;
} & {
    ServiceReport?: ServiceReportRelation | null;
};
export type srvcMaintenanceReportReadFirstType = srvcMaintenanceReportReadFirstorThrowType | null;
export declare function srvcMaintenanceReportCacheByObject(maintenanceReports: any[]): void;
/**
 * Creates an maintenanceReport and an associated account in a database.
 *
 * @param {postgresPrisma.MaintenanceReportCreateArgs} query - An object containing maintenanceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created maintenanceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcMaintenanceReportCreate(query: postgresPrisma.MaintenanceReportCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportCreateType>;
/**
 * Creates an maintenanceReport and an associated account in a database.
 *
 * @param {postgresPrisma.MaintenanceReportCreateManyArgs} query - An object containing maintenanceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created maintenanceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcMaintenanceReportCreateMany(query: postgresPrisma.MaintenanceReportCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportCreateManyType>;
/**
 * Deletes an maintenanceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.MaintenanceReportDeleteArgs} query - An object containing information related to the maintenanceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted maintenanceReport if successful.
 * @throws {Error} - If the maintenanceReport or associated entities are not found or the operation is not valid.
 */
export declare function srvcMaintenanceReportDelete(query: postgresPrisma.MaintenanceReportDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportDeleteType>;
/**
 * Deletes an maintenanceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.MaintenanceReportDeleteManyArgs} query - An object containing information related to the maintenanceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted maintenanceReport if successful.
 * @throws {Error} - If the maintenanceReport or associated entities are not found or the operation is not valid.
 */
export declare function srvcMaintenanceReportDeleteMany(query: postgresPrisma.MaintenanceReportDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportDeleteManyType>;
/**
 * Finds and retrieves an maintenanceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.MaintenanceReportFindUniqueArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportRead(query: postgresPrisma.MaintenanceReportFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportReadType>;
/**
 * Finds and retrieves an maintenanceReport from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportReadByIdType>;
/**
 * Finds and retrieves maintenanceReports from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportReadManyByIdType>;
/**
 * Finds and retrieves first maintenanceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.MaintenanceReportFindFirstArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportReadFirst(query: postgresPrisma.MaintenanceReportFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportReadFirstType>;
/**
 * Finds and retrieves first maintenanceReport from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.MaintenanceReportFindFirstOrThrowArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportReadFirstorThrow(query: postgresPrisma.MaintenanceReportFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportReadFirstorThrowType>;
/**
 * Finds and retrieves maintenanceReports from a database based on specified criteria.
 *
 * @param {postgresPrisma.MaintenanceReportFindManyArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMaintenanceReportReadMany(query: postgresPrisma.MaintenanceReportFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportReadManyType>;
/**
 * Updates a maintenanceReport in a database based on the provided data.
 *
 * @param {postgresPrisma.MaintenanceReportUpdateArgs} query - An object containing information for updating the maintenanceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated maintenanceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcMaintenanceReportUpdate(query: postgresPrisma.MaintenanceReportUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportUpdateType>;
/**
 * Updates maintenanceReports in a database based on the provided data.
 *
 * @param {postgresPrisma.MaintenanceReportUpdateManyArgs} query - An object containing information for updating the maintenanceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated maintenanceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcMaintenanceReportUpdateMany(query: postgresPrisma.MaintenanceReportUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcMaintenanceReportUpdateManyType>;
