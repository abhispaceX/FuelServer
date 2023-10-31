import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateCycle {
    cycle: postgresPrisma.XOR<postgresPrisma.CycleCreateInput, postgresPrisma.CycleUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteCycle {
    cycle: postgresPrisma.CycleDeleteArgs;
    [key: string]: any;
}
export interface UpdateCycle {
    cycle: postgresPrisma.CycleUpdateArgs;
    [key: string]: any;
}
export interface ReadCycle {
    cycle: postgresPrisma.CycleFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateCycle} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createCycle(data: CreateCycle, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteCycle} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteCycle(data: DeleteCycle, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadCycle} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllCycle(data: ReadCycle, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateCycle} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateCycle(data: UpdateCycle, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
}>;
