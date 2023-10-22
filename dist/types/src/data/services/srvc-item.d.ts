import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateItem {
    item: mongoPrisma.XOR<mongoPrisma.ItemCreateInput, mongoPrisma.ItemUncheckedCreateInput>;
    itemMetadata: mongoPrisma.XOR<mongoPrisma.ItemMetadataCreateInput, mongoPrisma.ItemMetadataUncheckedCreateInput>;
    communicationPolicy: mongoPrisma.XOR<mongoPrisma.CommunicationPolicyCreateInput, mongoPrisma.CommunicationPolicyUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteItem {
    item: mongoPrisma.ItemDeleteArgs;
    itemMetadata?: mongoPrisma.ItemMetadataDeleteArgs;
    itemConfiguration?: mongoPrisma.ItemConfigurationDeleteArgs;
    communicationPolicy?: mongoPrisma.CommunicationPolicyDeleteArgs;
    [key: string]: any;
}
export interface UpdateItem {
    item: mongoPrisma.ItemUpdateArgs;
    [key: string]: any;
}
export interface ReadItem {
    item: mongoPrisma.ItemFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateItem} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createItem(data: CreateItem, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    image: string | null;
    vendor: string;
    itemCode: string;
    itemTypeId: string;
    metadata: string | null;
    configuration: string | null;
    communicationPolicyId: string | null;
    firmware: number | null;
    description: string | null;
    tags: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteItem} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteItem(data: DeleteItem, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    image: string | null;
    vendor: string;
    itemCode: string;
    itemTypeId: string;
    metadata: string | null;
    configuration: string | null;
    communicationPolicyId: string | null;
    firmware: number | null;
    description: string | null;
    tags: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadItem} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readItem(data: ReadItem, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    image: string | null;
    vendor: string;
    itemCode: string;
    itemTypeId: string;
    metadata: string | null;
    configuration: string | null;
    communicationPolicyId: string | null;
    firmware: number | null;
    description: string | null;
    tags: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateItem} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateItem(data: UpdateItem, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    image: string | null;
    vendor: string;
    itemCode: string;
    itemTypeId: string;
    metadata: string | null;
    configuration: string | null;
    communicationPolicyId: string | null;
    firmware: number | null;
    description: string | null;
    tags: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
