import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface CreateOneDocument {
    document: postgresPrisma.DocumentCreateArgs;
    [key: string]: any;
}
export interface CreateManyDocument {
    document: postgresPrisma.DocumentCreateManyInput | postgresPrisma.DocumentCreateManyInput[];
    [key: string]: any;
}
export interface DeleteOneDocument {
    document: postgresPrisma.DocumentDeleteArgs;
    [key: string]: any;
}
export interface DeleteManyDocument {
    document: postgresPrisma.DocumentDeleteManyArgs;
    [key: string]: any;
}
export interface UpdateOneDocument {
    document: postgresPrisma.DocumentUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyDocument {
    document: postgresPrisma.DocumentUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneDocument {
    document: postgresPrisma.DocumentFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyDocument {
    document: postgresPrisma.DocumentFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneDocument} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneDocument(data: CreateOneDocument, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyDocument} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyDocument(data: CreateOneDocument[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneDocument} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneDocument(data: DeleteOneDocument, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyDocument} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyDocument(data: DeleteOneDocument[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a document from a database based on specified criteria.
 *
 * @param {ReadOneDocument} data - An object containing search criteria and options for document retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneDocument(data: ReadOneDocument, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    type: string | null;
    url: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves documents from a database based on specified criteria.
 *
 * @param {ReadManyDocument} data - An object containing search criteria and options for document retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyDocument(data: ReadManyDocument, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
 * @param {UpdateOneDocument} data - An object containing information for updating the document.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated document if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneDocument(data: UpdateOneDocument, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
 * @param {UpdateManyDocument} data - An object containing information for updating the document.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated document if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyDocument(data: UpdateManyDocument, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<postgresPrisma.BatchPayload>;
