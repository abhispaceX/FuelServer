import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneConfiguration {
    configuration: mongoPrisma.ConfigurationCreateArgs;
    [key: string]: any;
}
export interface CreateManyConfigurations {
    configuration: mongoPrisma.ItemCreateManyInput | mongoPrisma.ItemCreateManyInput[];
    [key: string]: any;
}
export interface DeleteOneConfiguration {
    configuration: mongoPrisma.ConfigurationDeleteArgs;
    parameter?: mongoPrisma.ParameterDeleteArgs;
    [key: string]: any;
}
export interface DeleteManyConfiguration {
    configuration: mongoPrisma.ConfigurationDeleteManyArgs;
    [key: string]: any;
}
export interface UpdateOneConfiguration {
    configuration: mongoPrisma.ConfigurationUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyConfiguration {
    configuration: mongoPrisma.ConfigurationUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneConfiguration {
    configuration: mongoPrisma.ConfigurationFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyConfiguration {
    configuration: mongoPrisma.ConfigurationFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneConfiguration} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneConfiguration(data: CreateOneConfiguration, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    field: mongoPrisma.JsonValue;
    parameter: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyConfigurations} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyConfiguration(data: CreateOneConfiguration[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneConfiguration} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneConfiguration(data: DeleteOneConfiguration, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    parameter: string[];
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendor: string;
        itemCode: string;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
        configuration: string;
        communicationPolicyId: string;
        firmware: string | null;
        description: string | null;
        tags: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Asset: {
        id: string;
        activeAction: string | null;
        actionHistory: string[];
        assetState: string | null;
        configuration: string;
        isDeleted: boolean;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        Item: number;
        Asset: number;
    };
    field: mongoPrisma.JsonValue;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyConfiguration} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyConfiguration(data: DeleteOneConfiguration[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a configuration from a database based on specified criteria.
 *
 * @param {ReadOneConfiguration} data - An object containing search criteria and options for configuration retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of configurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneConfiguration(data: ReadOneConfiguration, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    field: mongoPrisma.JsonValue;
    parameter: string[];
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves configurations from a database based on specified criteria.
 *
 * @param {ReadManyConfiguration} data - An object containing search criteria and options for configuration retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of configurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyConfiguration(data: ReadManyConfiguration, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    field: mongoPrisma.JsonValue;
    parameter: string[];
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a configuration in a database based on the provided data.
 *
 * @param {UpdateOneConfiguration} data - An object containing information for updating the configuration.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated configuration if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneConfiguration(data: UpdateOneConfiguration, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    field: mongoPrisma.JsonValue;
    parameter: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates configurations in a database based on the provided data.
 *
 * @param {UpdateManyConfiguration} data - An object containing information for updating the configuration.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated configuration if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyConfiguration(data: UpdateManyConfiguration, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
