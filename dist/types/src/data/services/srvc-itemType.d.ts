import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneItemType {
    itemType: mongoPrisma.ItemTypeCreateArgs;
    parameters?: mongoPrisma.ParameterCreateArgs[];
    [key: string]: any;
}
export interface CreateManyItemTypes {
    itemType: mongoPrisma.ItemTypeCreateManyInput | mongoPrisma.ItemTypeCreateManyInput[];
    [key: string]: any;
}
export interface DeleteOneItemType {
    itemType: mongoPrisma.ItemTypeDeleteArgs;
    [key: string]: any;
}
export interface DeleteManyItemTypes {
    itemType: mongoPrisma.ItemTypeDeleteManyArgs;
    [key: string]: any;
}
export interface UpdateOneItemType {
    itemType: mongoPrisma.ItemTypeUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyItemType {
    itemType: mongoPrisma.ItemTypeUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneItemType {
    itemType: mongoPrisma.ItemTypeFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyItemType {
    itemType: mongoPrisma.ItemTypeFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneItemType} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneItemType(data: CreateOneItemType, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    vendorId: string;
    description: string | null;
    attribute: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyItemTypes} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyItemType(data: CreateOneItemType[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneItemType} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneItemType(data: DeleteOneItemType, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    vendorId: string;
    description: string | null;
    attribute: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneItemType} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyItemType(data: DeleteOneItemType[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a itemType from a database based on specified criteria.
 *
 * @param {ReadOneItemType} data - An object containing search criteria and options for itemType retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneItemType(data: ReadOneItemType, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    vendorId: string;
    description: string | null;
    attribute: string[];
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves itemTypes from a database based on specified criteria.
 *
 * @param {ReadManyItemType} data - An object containing search criteria and options for itemType retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyItemType(data: ReadManyItemType, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    vendorId: string;
    description: string | null;
    attribute: string[];
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a itemType in a database based on the provided data.
 *
 * @param {UpdateOneItemType} data - An object containing information for updating the itemType.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneItemType(data: UpdateOneItemType, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    vendorId: string;
    description: string | null;
    attribute: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates itemTypes in a database based on the provided data.
 *
 * @param {UpdateManyItemType} data - An object containing information for updating the itemType.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyItemType(data: UpdateManyItemType, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
