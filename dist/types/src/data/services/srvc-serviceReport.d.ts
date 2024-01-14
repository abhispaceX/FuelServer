import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an serviceReport and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceReportCreateArgs} query - An object containing serviceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcServiceReportCreate(query: postgresPrisma.ServiceReportCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    };
    Ticket: {
        id: string;
        userId: string;
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        ticketDescription: string | null;
        DeviceId: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an serviceReport and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceReportCreateManyArgs} query - An object containing serviceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcServiceReportCreateMany(query: postgresPrisma.ServiceReportCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    };
    Ticket: {
        id: string;
        userId: string;
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        ticketDescription: string | null;
        DeviceId: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an serviceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceReportDeleteArgs} query - An object containing information related to the serviceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceReport if successful.
 * @throws {Error} - If the serviceReport or associated entities are not found or the operation is not valid.
 */
export declare function srvcServiceReportDelete(query: postgresPrisma.ServiceReportDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    };
    Ticket: {
        id: string;
        userId: string;
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        ticketDescription: string | null;
        DeviceId: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an serviceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceReportDeleteManyArgs} query - An object containing information related to the serviceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceReport if successful.
 * @throws {Error} - If the serviceReport or associated entities are not found or the operation is not valid.
 */
export declare function srvcServiceReportDeleteMany(query: postgresPrisma.ServiceReportDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    };
    Ticket: {
        id: string;
        userId: string;
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        ticketDescription: string | null;
        DeviceId: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an serviceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceReportFindUniqueArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportRead(query: postgresPrisma.ServiceReportFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an serviceReport from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves serviceReports from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first serviceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceReportFindFirstArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportReadFirst(query: postgresPrisma.ServiceReportFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first serviceReport from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ServiceReportFindFirstOrThrowArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportReadFirstorThrow(query: postgresPrisma.ServiceReportFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves serviceReports from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceReportFindManyArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcServiceReportReadMany(query: postgresPrisma.ServiceReportFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a serviceReport in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceReportUpdateArgs} query - An object containing information for updating the serviceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcServiceReportUpdate(query: postgresPrisma.ServiceReportUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    };
    Ticket: {
        id: string;
        userId: string;
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        ticketDescription: string | null;
        DeviceId: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates serviceReports in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceReportUpdateManyArgs} query - An object containing information for updating the serviceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcServiceReportUpdateMany(query: postgresPrisma.ServiceReportUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    Document: {
        id: string;
        name: string;
        type: string | null;
        url: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    };
    Ticket: {
        id: string;
        userId: string;
        issueType: import("../prisma/generated/postgresClient").$Enums.IssueType;
        issueRaised: Date | null;
        ticketDescription: string | null;
        DeviceId: string;
        projectId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MaintenanceReports: {
        id: string;
        documentId: string;
        serviceLogId: string | null;
        serviceReportId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    projectId: string;
    maintenanceUser: string;
    warrantyDocument: string | null;
    ticketId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
