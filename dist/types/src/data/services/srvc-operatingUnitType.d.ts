import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateOperatingUnitType {
    operatingUnitType: postgresPrisma.XOR<postgresPrisma.OperatingUnitTypeCreateInput, postgresPrisma.OperatingUnitTypeUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteOperatingUnitType {
    operatingUnitType: postgresPrisma.OperatingUnitTypeDeleteArgs;
    [key: string]: any;
}
export interface UpdateOperatingUnitType {
    operatingUnitType: postgresPrisma.OperatingUnitTypeUpdateArgs;
    [key: string]: any;
}
export interface ReadOperatingUnitType {
    operatingUnitType: postgresPrisma.OperatingUnitTypeFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOperatingUnitType} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOperatingUnitType(data: CreateOperatingUnitType, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    projectId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOperatingUnitType} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOperatingUnitType(data: DeleteOperatingUnitType, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    projectId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadOperatingUnitType} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllOperatingUnitType(data: ReadOperatingUnitType, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    projectId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateOperatingUnitType} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOperatingUnitType(data: UpdateOperatingUnitType, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    projectId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
