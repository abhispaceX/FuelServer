import { PostgresPrismaTransaction, UserRelation } from "./index";
import { MaintenanceReport, ServiceLog, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type ServiceLogRelation = {
    id: string;
};
export declare const serviceLogInclude: {
    select: {
        id: boolean;
    };
};
export type srvcServiceLogCreateType = ServiceLog & {
    ServiceStaff: UserRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
};
export type srvcServiceLogCreateManyType = srvcServiceLogCreateType[] | null;
export type srvcServiceLogUpdateType = ServiceLog & {
    ServiceStaff: UserRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
};
export type srvcServiceLogUpdateManyType = srvcServiceLogUpdateType[];
export type srvcServiceLogDeleteType = ServiceLog & {
    ServiceStaff: UserRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
};
export type srvcServiceLogDeleteManyType = srvcServiceLogDeleteType[];
export type srvcServiceLogReadByIdType = (ServiceLog & {
    ServiceStaff: UserRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
}) | null;
export type srvcServiceLogReadManyByIdType = srvcServiceLogReadByIdType[];
export type srvcServiceLogReadType = (ServiceLog & {
    ServiceStaff?: UserRelation | null;
} & {
    MaintenanceReports?: MaintenanceReport[];
}) | null;
export type srvcServiceLogReadManyType = (ServiceLog & {
    ServiceStaff?: UserRelation | null;
} & {
    MaintenanceReports?: MaintenanceReport[];
})[];
export type srvcServiceLogReadFirstorThrowType = ServiceLog & {
    ServiceStaff?: UserRelation | null;
} & {
    MaintenanceReports?: MaintenanceReport[];
};
export type srvcServiceLogReadFirstType = srvcServiceLogReadFirstorThrowType | null;
export declare function srvcServiceLogCacheByObject(serviceLogs: any[]): void;
/**
 * Creates an serviceLog and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceLogCreateArgs} query - An object containing serviceLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcServiceLogCreate(query: postgresPrisma.ServiceLogCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogCreateType>;
/**
 * Creates an serviceLog and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceLogCreateManyArgs} query - An object containing serviceLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcServiceLogCreateMany(query: postgresPrisma.ServiceLogCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogCreateManyType>;
/**
 * Deletes an serviceLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceLogDeleteArgs} query - An object containing information related to the serviceLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceLog if successful.
 * @throws {Error} - If the serviceLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcServiceLogDelete(query: postgresPrisma.ServiceLogDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogDeleteType>;
/**
 * Deletes an serviceLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceLogDeleteManyArgs} query - An object containing information related to the serviceLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceLog if successful.
 * @throws {Error} - If the serviceLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcServiceLogDeleteMany(query: postgresPrisma.ServiceLogDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogDeleteManyType>;
/**
 * Finds and retrieves an serviceLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceLogFindUniqueArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogRead(query: postgresPrisma.ServiceLogFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogReadType>;
/**
 * Finds and retrieves an serviceLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogReadByIdType>;
/**
 * Finds and retrieves serviceLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogReadManyByIdType>;
/**
 * Finds and retrieves first serviceLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceLogFindFirstArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogReadFirst(query: postgresPrisma.ServiceLogFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogReadFirstType>;
/**
 * Finds and retrieves first serviceLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ServiceLogFindFirstOrThrowArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogReadFirstorThrow(query: postgresPrisma.ServiceLogFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogReadFirstorThrowType>;
/**
 * Finds and retrieves serviceLogs from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceLogFindManyArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogReadMany(query: postgresPrisma.ServiceLogFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogReadManyType>;
/**
 * Updates a serviceLog in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceLogUpdateArgs} query - An object containing information for updating the serviceLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcServiceLogUpdate(query: postgresPrisma.ServiceLogUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogUpdateType>;
/**
 * Updates serviceLogs in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceLogUpdateManyArgs} query - An object containing information for updating the serviceLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcServiceLogUpdateMany(query: postgresPrisma.ServiceLogUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcServiceLogUpdateManyType>;
