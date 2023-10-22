import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateCommunicationPolicy {
    communicationPolicy: mongoPrisma.XOR<mongoPrisma.CommunicationPolicyCreateInput, mongoPrisma.CommunicationPolicyUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyDeleteArgs;
    [key: string]: any;
}
export interface UpdateCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyUpdateArgs;
    [key: string]: any;
}
export interface ReadCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateCommunicationPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createCommunicationPolicy(data: CreateCommunicationPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    version: number | null;
    bootMessage: string | null;
    statusValidateMessage: string | null;
    terminateMessage: string | null;
    customMessages: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteCommunicationPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteCommunicationPolicy(data: DeleteCommunicationPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    version: number | null;
    bootMessage: string | null;
    statusValidateMessage: string | null;
    terminateMessage: string | null;
    customMessages: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadCommunicationPolicy} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readCommunicationPolicy(data: ReadCommunicationPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    version: number | null;
    bootMessage: string | null;
    statusValidateMessage: string | null;
    terminateMessage: string | null;
    customMessages: string[];
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateCommunicationPolicy} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateCommunicationPolicy(data: UpdateCommunicationPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    version: number | null;
    bootMessage: string | null;
    statusValidateMessage: string | null;
    terminateMessage: string | null;
    customMessages: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
