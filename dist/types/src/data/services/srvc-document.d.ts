import { PostgresPrismaTransaction, ProjectRelation, ServiceReportRelation } from "./index";
import { Document, MaintenanceReport, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type DocumentRelation = {
    id: string;
    name: string;
};
export declare const documentInclude: {
    select: {
        id: boolean;
        name: boolean;
    };
};
export type srvcDocumentCreateType = Document & {
    Project: ProjectRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
} & {
    ServiceReports: ServiceReportRelation[];
};
export type srvcDocumentCreateManyType = srvcDocumentCreateType[] | null;
export type srvcDocumentUpdateType = Document & {
    Project: ProjectRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
} & {
    ServiceReports: ServiceReportRelation[];
};
export type srvcDocumentUpdateManyType = srvcDocumentUpdateType[];
export type srvcDocumentDeleteType = Document & {
    Project: ProjectRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
} & {
    ServiceReports: ServiceReportRelation[];
};
export type srvcDocumentDeleteManyType = srvcDocumentDeleteType[];
export type srvcDocumentReadByIdType = (Document & {
    Project: ProjectRelation | null;
} & {
    MaintenanceReports: MaintenanceReport[];
} & {
    ServiceReports: ServiceReportRelation[];
}) | null;
export type srvcDocumentReadManyByIdType = srvcDocumentReadByIdType[];
export type srvcDocumentReadType = (Document & {
    Project?: ProjectRelation | null;
} & {
    MaintenanceReports?: MaintenanceReport[];
} & {
    ServiceReports?: ServiceReportRelation[];
}) | null;
export type srvcDocumentReadManyType = (Document & {
    Project?: ProjectRelation | null;
} & {
    MaintenanceReports?: MaintenanceReport[];
} & {
    ServiceReports?: ServiceReportRelation[];
})[];
export type srvcDocumentReadFirstorThrowType = Document & {
    Project?: ProjectRelation | null;
} & {
    MaintenanceReports?: MaintenanceReport[];
} & {
    ServiceReports?: ServiceReportRelation[];
};
export type srvcDocumentReadFirstType = srvcDocumentReadFirstorThrowType | null;
export declare function srvcDocumentCacheByObject(documents: any[]): void;
/**
 * Creates an document and an associated account in a database.
 *
 * @param {postgresPrisma.DocumentCreateArgs} query - An object containing document and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created document.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDocumentCreate(query: postgresPrisma.DocumentCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentCreateType>;
/**
 * Creates an document and an associated account in a database.
 *
 * @param {postgresPrisma.DocumentCreateManyArgs} query - An object containing document and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created document.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDocumentCreateMany(query: postgresPrisma.DocumentCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentCreateManyType>;
/**
 * Deletes an document, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.DocumentDeleteArgs} query - An object containing information related to the document to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted document if successful.
 * @throws {Error} - If the document or associated entities are not found or the operation is not valid.
 */
export declare function srvcDocumentDelete(query: postgresPrisma.DocumentDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentDeleteType>;
/**
 * Deletes an document, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.DocumentDeleteManyArgs} query - An object containing information related to the document to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted document if successful.
 * @throws {Error} - If the document or associated entities are not found or the operation is not valid.
 */
export declare function srvcDocumentDeleteMany(query: postgresPrisma.DocumentDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentDeleteManyType>;
/**
 * Finds and retrieves an document from a database based on specified criteria.
 *
 * @param {postgresPrisma.DocumentFindUniqueArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentRead(query: postgresPrisma.DocumentFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentReadType>;
/**
 * Finds and retrieves an document from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentReadByIdType>;
/**
 * Finds and retrieves documents from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentReadManyByIdType>;
/**
 * Finds and retrieves first document from a database based on specified criteria.
 *
 * @param {postgresPrisma.DocumentFindFirstArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentReadFirst(query: postgresPrisma.DocumentFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentReadFirstType>;
/**
 * Finds and retrieves first document from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.DocumentFindFirstOrThrowArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentReadFirstorThrow(query: postgresPrisma.DocumentFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentReadFirstorThrowType>;
/**
 * Finds and retrieves documents from a database based on specified criteria.
 *
 * @param {postgresPrisma.DocumentFindManyArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDocumentReadMany(query: postgresPrisma.DocumentFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentReadManyType>;
/**
 * Updates a document in a database based on the provided data.
 *
 * @param {postgresPrisma.DocumentUpdateArgs} query - An object containing information for updating the document.
 * @returns {Promise<Object>} - A Promise that resolves to the updated document if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDocumentUpdate(query: postgresPrisma.DocumentUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentUpdateType>;
/**
 * Updates documents in a database based on the provided data.
 *
 * @param {postgresPrisma.DocumentUpdateManyArgs} query - An object containing information for updating the document.
 * @returns {Promise<Object>} - A Promise that resolves to the updated document if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDocumentUpdateMany(query: postgresPrisma.DocumentUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcDocumentUpdateManyType>;
