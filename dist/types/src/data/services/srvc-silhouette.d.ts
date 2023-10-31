import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateSilhouette {
    silhouette: mongoPrisma.XOR<mongoPrisma.SilhouetteCreateInput, mongoPrisma.SilhouetteUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteSilhouette {
    silhouette: mongoPrisma.SilhouetteDeleteArgs;
    [key: string]: any;
}
export interface UpdateSilhouette {
    silhouette: mongoPrisma.SilhouetteUpdateArgs;
    [key: string]: any;
}
export interface ReadSilhouette {
    silhouette: mongoPrisma.SilhouetteFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateSilhouette} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createSilhouette(data: CreateSilhouette, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteSilhouette} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteSilhouette(data: DeleteSilhouette, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadSilhouette} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllSilhouette(data: ReadSilhouette, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateSilhouette} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateSilhouette(data: UpdateSilhouette, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    outline: number | null;
    shadow: mongoPrisma.JsonValue;
    viewLogId: string;
    activityLogId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
