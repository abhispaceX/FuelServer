import { Revision, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { MongoPrismaTransaction } from "./index";
export type srvcRevisionCreateType = Revision;
export type srvcRevisionCreateManyType = srvcRevisionCreateType[];
export type srvcRevisionUpdateType = Revision;
export type srvcRevisionUpdateManyType = srvcRevisionUpdateType[];
export type srvcRevisionDeleteType = Revision;
export type srvcRevisionDeleteManyType = srvcRevisionDeleteType[];
export type srvcRevisionReadType = Revision | null;
export type srvcRevisionReadManyType = Revision[];
export type srvcRevisionReadFirstorThrowType = Revision;
export type srvcRevisionReadFirstType = srvcRevisionReadFirstorThrowType | null;
/**
 * Creates an revision in a database.
 *
 * @param {mongoPrisma.RevisionCreateArgs} query - An object containing revision data.
 * @returns {Promise<Object>} - A Promise that resolves to the created revision.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRevisionCreate(query: mongoPrisma.RevisionCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    accountId: string | null;
    documentId: string;
    documentName: import("../prisma/generated/mongoClient").$Enums.ModelName | null;
    requestedUpdate: mongoPrisma.JsonValue;
    oldDocument: mongoPrisma.JsonValue;
    newDocument: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an revision in a database.
 *
 * @param {mongoPrisma.RevisionCreateManyArgs} query - An object containing revision data.
 * @returns {Promise<Object>} - A Promise that resolves to the created revision.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRevisionCreateMany(query: mongoPrisma.RevisionCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<mongoPrisma.BatchPayload>;
/**
 * Deletes an revision from the database.
 *
 * @param {mongoPrisma.RevisionDeleteArgs} query - An object containing information related to the revision to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted revision if successful.
 * @throws {Error} - If the revision or associated entities are not found or the operation is not valid.
 */
export declare function srvcRevisionDelete(query: mongoPrisma.RevisionDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    accountId: string | null;
    documentId: string;
    documentName: import("../prisma/generated/mongoClient").$Enums.ModelName | null;
    requestedUpdate: mongoPrisma.JsonValue;
    oldDocument: mongoPrisma.JsonValue;
    newDocument: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an revision from the database.
 *
 * @param {mongoPrisma.RevisionDeleteManyArgs} query - An object containing information related to the revision to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted revision if successful.
 * @throws {Error} - If the revision or associated entities are not found or the operation is not valid.
 */
export declare function srvcRevisionDeleteMany(query: mongoPrisma.RevisionDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    accountId: string | null;
    documentId: string;
    documentName: import("../prisma/generated/mongoClient").$Enums.ModelName | null;
    requestedUpdate: mongoPrisma.JsonValue;
    oldDocument: mongoPrisma.JsonValue;
    newDocument: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Finds and retrieves an revision from a database based on specified criteria.
 *
 * @param {mongoPrisma.RevisionFindUniqueArgs} query - An object containing search criteria and options for revision retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of revisions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRevisionRead(query: mongoPrisma.RevisionFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    accountId: string | null;
    documentId: string;
    documentName: import("../prisma/generated/mongoClient").$Enums.ModelName | null;
    requestedUpdate: mongoPrisma.JsonValue;
    oldDocument: mongoPrisma.JsonValue;
    newDocument: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first revision from a database based on specified criteria.
 *
 * @param {mongoPrisma.RevisionFindFirstArgs} query - An object containing search criteria and options for revision retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of revisions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRevisionReadFirst(query: mongoPrisma.RevisionFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    accountId: string | null;
    documentId: string;
    documentName: import("../prisma/generated/mongoClient").$Enums.ModelName | null;
    requestedUpdate: mongoPrisma.JsonValue;
    oldDocument: mongoPrisma.JsonValue;
    newDocument: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first revision from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.RevisionFindFirstOrThrowArgs} query - An object containing search criteria and options for revision retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of revisions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRevisionReadFirstorThrow(query: mongoPrisma.RevisionFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    accountId: string | null;
    documentId: string;
    documentName: import("../prisma/generated/mongoClient").$Enums.ModelName | null;
    requestedUpdate: mongoPrisma.JsonValue;
    oldDocument: mongoPrisma.JsonValue;
    newDocument: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves revisions from a database based on specified criteria.
 *
 * @param {mongoPrisma.RevisionFindManyArgs} query - An object containing search criteria and options for revision retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of revisions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRevisionReadMany(query: mongoPrisma.RevisionFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    accountId: string | null;
    documentId: string;
    documentName: import("../prisma/generated/mongoClient").$Enums.ModelName | null;
    requestedUpdate: mongoPrisma.JsonValue;
    oldDocument: mongoPrisma.JsonValue;
    newDocument: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a revision in a database based on the provided data.
 *
 * @param {mongoPrisma.RevisionUpdateArgs} query - An object containing information for updating the revision.
 * @returns {Promise<Object>} - A Promise that resolves to the updated revision if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRevisionUpdate(query: mongoPrisma.RevisionUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    accountId: string | null;
    documentId: string;
    documentName: import("../prisma/generated/mongoClient").$Enums.ModelName | null;
    requestedUpdate: mongoPrisma.JsonValue;
    oldDocument: mongoPrisma.JsonValue;
    newDocument: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates revisions in a database based on the provided data.
 *
 * @param {mongoPrisma.RevisionUpdateManyArgs} query - An object containing information for updating the revision.
 * @returns {Promise<Object>} - A Promise that resolves to the updated revision if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRevisionUpdateMany(query: mongoPrisma.RevisionUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    accountId: string | null;
    documentId: string;
    documentName: import("../prisma/generated/mongoClient").$Enums.ModelName | null;
    requestedUpdate: mongoPrisma.JsonValue;
    oldDocument: mongoPrisma.JsonValue;
    newDocument: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}[]>;
