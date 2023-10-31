import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyCreateArgs;
    [key: string]: any;
}
export interface CreateManyCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyCreateManyInput | mongoPrisma.CommunicationPolicyCreateManyInput[];
    [key: string]: any;
}
export interface DeleteOneCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyDeleteArgs;
    [key: string]: any;
}
export interface DeleteManyCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyDeleteManyArgs;
    [key: string]: any;
}
export interface UpdateOneCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyCommunicationPolicy {
    communicationPolicy: mongoPrisma.CommunicationPolicyFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneCommunicationPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneCommunicationPolicy(data: CreateOneCommunicationPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    version: number | null;
    protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyCommunicationPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyCommunicationPolicy(data: CreateOneCommunicationPolicy[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneCommunicationPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneCommunicationPolicy(data: DeleteOneCommunicationPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    version: number | null;
    protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyCommunicationPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyCommunicationPolicy(data: DeleteOneCommunicationPolicy[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a communicationPolicy from a database based on specified criteria.
 *
 * @param {ReadOneCommunicationPolicy} data - An object containing search criteria and options for communicationPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of communicationPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneCommunicationPolicy(data: ReadOneCommunicationPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    version: number | null;
    protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves communicationPolicys from a database based on specified criteria.
 *
 * @param {ReadManyCommunicationPolicy} data - An object containing search criteria and options for communicationPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of communicationPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyCommunicationPolicy(data: ReadManyCommunicationPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    version: number | null;
    protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a communicationPolicy in a database based on the provided data.
 *
 * @param {UpdateOneCommunicationPolicy} data - An object containing information for updating the communicationPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated communicationPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneCommunicationPolicy(data: UpdateOneCommunicationPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    version: number | null;
    protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates communicationPolicys in a database based on the provided data.
 *
 * @param {UpdateManyCommunicationPolicy} data - An object containing information for updating the communicationPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated communicationPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyCommunicationPolicy(data: UpdateManyCommunicationPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
