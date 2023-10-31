import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneParameter {
    parameter: mongoPrisma.ParameterCreateArgs;
    [key: string]: any;
}
export interface CreateManyParameter {
    parameter: mongoPrisma.ParameterCreateManyInput | mongoPrisma.ParameterCreateManyInput[];
    [key: string]: any;
}
export interface DeleteOneParameter {
    parameter: mongoPrisma.ParameterDeleteArgs;
    [key: string]: any;
}
export interface DeleteManyParameter {
    parameter: mongoPrisma.ParameterDeleteManyArgs;
    [key: string]: any;
}
export interface UpdateOneParameter {
    parameter: mongoPrisma.ParameterUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyParameter {
    parameter: mongoPrisma.ParameterUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneParameter {
    parameter: mongoPrisma.ParameterFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyParameter {
    parameter: mongoPrisma.ParameterFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneParameter} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneParameter(data: CreateOneParameter, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    value: mongoPrisma.JsonValue;
    type: import("../prisma/generated/mongoClient").$Enums.VariableType;
    messagingPolicy: string[];
    Configuration: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyParameter} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyParameter(data: CreateOneParameter[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneParameter} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneParameter(data: DeleteOneParameter, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    value: mongoPrisma.JsonValue;
    type: import("../prisma/generated/mongoClient").$Enums.VariableType;
    messagingPolicy: string[];
    Configuration: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyParameter} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyParameter(data: DeleteOneParameter[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a parameter from a database based on specified criteria.
 *
 * @param {ReadOneParameter} data - An object containing search criteria and options for parameter retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneParameter(data: ReadOneParameter, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    value: mongoPrisma.JsonValue;
    type: import("../prisma/generated/mongoClient").$Enums.VariableType;
    messagingPolicy: string[];
    Configuration: string[];
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves parameters from a database based on specified criteria.
 *
 * @param {ReadManyParameter} data - An object containing search criteria and options for parameter retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyParameter(data: ReadManyParameter, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    value: mongoPrisma.JsonValue;
    type: import("../prisma/generated/mongoClient").$Enums.VariableType;
    messagingPolicy: string[];
    Configuration: string[];
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a parameter in a database based on the provided data.
 *
 * @param {UpdateOneParameter} data - An object containing information for updating the parameter.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated parameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneParameter(data: UpdateOneParameter, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    value: mongoPrisma.JsonValue;
    type: import("../prisma/generated/mongoClient").$Enums.VariableType;
    messagingPolicy: string[];
    Configuration: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates parameters in a database based on the provided data.
 *
 * @param {UpdateManyParameter} data - An object containing information for updating the parameter.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated parameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyParameter(data: UpdateManyParameter, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
