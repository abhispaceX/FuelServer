import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateReciept {
    reciept: mongoPrisma.XOR<mongoPrisma.RecieptCreateInput, mongoPrisma.RecieptUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteReciept {
    reciept: mongoPrisma.RecieptDeleteArgs;
    [key: string]: any;
}
export interface UpdateOneReciept {
    reciept: mongoPrisma.RecieptUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyReciept {
    reciept: mongoPrisma.RecieptUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneReciept {
    reciept: mongoPrisma.RecieptFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyReciept {
    reciept: mongoPrisma.RecieptFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateReciept} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createReciept(data: CreateReciept, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteReciept} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteReciept(data: DeleteReciept, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves a reciept from a database based on specified criteria.
 *
 * @param {ReadOneReciept} data - An object containing search criteria and options for reciept retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneReciept(data: ReadOneReciept, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves reciepts from a database based on specified criteria.
 *
 * @param {ReadManyReciept} data - An object containing search criteria and options for reciept retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyReciept(data: ReadManyReciept, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a reciept in a database based on the provided data.
 *
 * @param {UpdateOneReciept} data - An object containing information for updating the reciept.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated reciept if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneReciept(data: UpdateOneReciept, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates reciepts in a database based on the provided data.
 *
 * @param {UpdateManyReciept} data - An object containing information for updating the reciept.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated reciept if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyReciept(data: UpdateManyReciept, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
