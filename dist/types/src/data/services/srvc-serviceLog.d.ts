import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an serviceLog and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceLogCreateArgs} query - An object containing serviceLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcServiceLogCreate(query: postgresPrisma.ServiceLogCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    ServiceStaff: {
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
    } | null;
} & {
    id: string;
    DeviceLogIds: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an serviceLog and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceLogCreateManyArgs} query - An object containing serviceLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcServiceLogCreateMany(query: postgresPrisma.ServiceLogCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    ServiceStaff: {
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
    } | null;
} & {
    id: string;
    DeviceLogIds: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an serviceLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceLogDeleteArgs} query - An object containing information related to the serviceLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceLog if successful.
 * @throws {Error} - If the serviceLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcServiceLogDelete(query: postgresPrisma.ServiceLogDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    ServiceStaff: {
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
    } | null;
} & {
    id: string;
    DeviceLogIds: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an serviceLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceLogDeleteManyArgs} query - An object containing information related to the serviceLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceLog if successful.
 * @throws {Error} - If the serviceLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcServiceLogDeleteMany(query: postgresPrisma.ServiceLogDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    ServiceStaff: {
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
    } | null;
} & {
    id: string;
    DeviceLogIds: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an serviceLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceLogFindUniqueArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogRead(query: postgresPrisma.ServiceLogFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    DeviceLogIds: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an serviceLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves serviceLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first serviceLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceLogFindFirstArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogReadFirst(query: postgresPrisma.ServiceLogFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    DeviceLogIds: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first serviceLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ServiceLogFindFirstOrThrowArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogReadFirstorThrow(query: postgresPrisma.ServiceLogFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    DeviceLogIds: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves serviceLogs from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceLogFindManyArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceLogReadMany(query: postgresPrisma.ServiceLogFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    DeviceLogIds: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a serviceLog in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceLogUpdateArgs} query - An object containing information for updating the serviceLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcServiceLogUpdate(query: postgresPrisma.ServiceLogUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    ServiceStaff: {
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
    } | null;
} & {
    id: string;
    DeviceLogIds: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates serviceLogs in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceLogUpdateManyArgs} query - An object containing information for updating the serviceLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcServiceLogUpdateMany(query: postgresPrisma.ServiceLogUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    ServiceStaff: {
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
    } | null;
} & {
    id: string;
    DeviceLogIds: string[];
    issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
    issueRaised: Date | null;
    serviceDate: Date | null;
    serviceStaff: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
