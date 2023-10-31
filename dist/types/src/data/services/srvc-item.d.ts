import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneItem {
    item: mongoPrisma.ItemCreateArgs;
    communicationPolicy: mongoPrisma.CommunicationPolicyWhereUniqueInput;
    itemType: mongoPrisma.ItemTypeWhereUniqueInput;
    configuration: mongoPrisma.ConfigurationCreateInput;
    [key: string]: any;
}
export interface DeleteOneItem {
    item: mongoPrisma.ItemDeleteArgs;
    configuration?: mongoPrisma.ConfigurationDeleteArgs;
    [key: string]: any;
}
export interface DeleteManyItem {
    item: mongoPrisma.ItemDeleteManyArgs;
    [key: string]: any;
}
export interface UpdateOneItem {
    item: mongoPrisma.ItemUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyItem {
    item: mongoPrisma.ItemUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneItem {
    item: mongoPrisma.ItemFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyItem {
    item: mongoPrisma.ItemFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneItem} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneItem(data: CreateOneItem, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyItem} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyItem(data: CreateOneItem[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneItem} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneItem(data: DeleteOneItem, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyItem} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyItem(data: DeleteOneItem[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a item from a database based on specified criteria.
 *
 * @param {ReadOneItem} data - An object containing search criteria and options for item retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneItem(data: ReadOneItem, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
} | null>;
/**
 * Finds and retrieves items from a database based on specified criteria.
 *
 * @param {ReadManyItem} data - An object containing search criteria and options for item retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyItem(data: ReadManyItem, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}[]>;
/**
 * Updates a item in a database based on the provided data.
 *
 * @param {UpdateOneItem} data - An object containing information for updating the item.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated item if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneItem(data: UpdateOneItem, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Updates items in a database based on the provided data.
 *
 * @param {UpdateManyItem} data - An object containing information for updating the item.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated item if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyItem(data: UpdateManyItem, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
