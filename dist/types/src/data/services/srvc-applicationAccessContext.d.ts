import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateApplicationAccessContext {
    applicationAccessContext: postgresPrisma.XOR<postgresPrisma.ApplicationAccessContextCreateInput, postgresPrisma.ApplicationAccessContextUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteApplicationAccessContext {
    applicationAccessContext: postgresPrisma.ApplicationAccessContextDeleteArgs;
    accessContext?: postgresPrisma.AccessContextDeleteArgs;
    [key: string]: any;
}
export interface UpdateApplicationAccessContext {
    applicationAccessContext: postgresPrisma.ApplicationAccessContextUpdateArgs;
    [key: string]: any;
}
export interface ReadApplicationAccessContext {
    applicationAccessContext: postgresPrisma.ApplicationAccessContextFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateApplicationAccessContext} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createApplicationAccessContext(data: CreateApplicationAccessContext, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    accessToken: string | null;
    psmAccessContextId: string | null;
    lhtAccessContextId: string | null;
    hloAccessContextId: string | null;
    fusAccessContextId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteApplicationAccessContext} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteApplicationAccessContext(data: DeleteApplicationAccessContext, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    accessToken: string | null;
    psmAccessContextId: string | null;
    lhtAccessContextId: string | null;
    hloAccessContextId: string | null;
    fusAccessContextId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadApplicationAccessContext} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllApplicationAccessContext(data: ReadApplicationAccessContext, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    accessToken: string | null;
    psmAccessContextId: string | null;
    lhtAccessContextId: string | null;
    hloAccessContextId: string | null;
    fusAccessContextId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateApplicationAccessContext} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateApplicationAccessContext(data: UpdateApplicationAccessContext, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    accessToken: string | null;
    psmAccessContextId: string | null;
    lhtAccessContextId: string | null;
    hloAccessContextId: string | null;
    fusAccessContextId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
