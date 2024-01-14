import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an document and an associated account in a database.
 *
 * @param {postgresPrisma.DocumentCreateArgs} query - An object containing document and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created document.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDocumentCreate(query: postgresPrisma.DocumentCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an document and an associated account in a database.
 *
 * @param {postgresPrisma.DocumentCreateManyArgs} query - An object containing document and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created document.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDocumentCreateMany(query: postgresPrisma.DocumentCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an document, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.DocumentDeleteArgs} query - An object containing information related to the document to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted document if successful.
 * @throws {Error} - If the document or associated entities are not found or the operation is not valid.
 */
export declare function srvcDocumentDelete(query: postgresPrisma.DocumentDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an document, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.DocumentDeleteManyArgs} query - An object containing information related to the document to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted document if successful.
 * @throws {Error} - If the document or associated entities are not found or the operation is not valid.
 */
export declare function srvcDocumentDeleteMany(query: postgresPrisma.DocumentDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an document from a database based on specified criteria.
 *
 * @param {postgresPrisma.DocumentFindUniqueArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentRead(query: postgresPrisma.DocumentFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an document from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves documents from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first document from a database based on specified criteria.
 *
 * @param {postgresPrisma.DocumentFindFirstArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentReadFirst(query: postgresPrisma.DocumentFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first document from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.DocumentFindFirstOrThrowArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentReadFirstorThrow(query: postgresPrisma.DocumentFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves documents from a database based on specified criteria.
 *
 * @param {postgresPrisma.DocumentFindManyArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentReadMany(query: postgresPrisma.DocumentFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a document in a database based on the provided data.
 *
 * @param {postgresPrisma.DocumentUpdateArgs} query - An object containing information for updating the document.
 * @returns {Promise<Object>} - A Promise that resolves to the updated document if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDocumentUpdate(query: postgresPrisma.DocumentUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates documents in a database based on the provided data.
 *
 * @param {postgresPrisma.DocumentUpdateManyArgs} query - An object containing information for updating the document.
 * @returns {Promise<Object>} - A Promise that resolves to the updated document if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDocumentUpdateMany(query: postgresPrisma.DocumentUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
