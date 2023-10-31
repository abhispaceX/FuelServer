import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneTransaction {
    transaction: mongoPrisma.TransactionCreateArgs;
    [key: string]: any;
}
export interface DeleteOneTransaction {
    transaction: mongoPrisma.TransactionDeleteArgs;
    [key: string]: any;
}
export interface UpdateOneTransaction {
    transaction: mongoPrisma.TransactionUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyTransaction {
    transaction: mongoPrisma.TransactionUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneTransaction {
    transaction: mongoPrisma.TransactionFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyTransaction {
    transaction: mongoPrisma.TransactionFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneTransaction} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneTransaction(data: CreateOneTransaction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    messagingPolicyId: string;
    actionId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function createManyTransaction(data: CreateOneTransaction[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneTransaction} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneTransaction(data: DeleteOneTransaction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    messagingPolicyId: string;
    actionId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function deleteManyTransaction(data: DeleteOneTransaction[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a transaction from a database based on specified criteria.
 *
 * @param {ReadOneTransaction} data - An object containing search criteria and options for transaction retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneTransaction(data: ReadOneTransaction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    messagingPolicyId: string;
    actionId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves transactions from a database based on specified criteria.
 *
 * @param {ReadManyTransaction} data - An object containing search criteria and options for transaction retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyTransaction(data: ReadManyTransaction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    messagingPolicyId: string;
    actionId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a transaction in a database based on the provided data.
 *
 * @param {UpdateOneTransaction} data - An object containing information for updating the transaction.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneTransaction(data: UpdateOneTransaction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    messagingPolicyId: string;
    actionId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates transactions in a database based on the provided data.
 *
 * @param {UpdateManyTransaction} data - An object containing information for updating the transaction.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyTransaction(data: UpdateManyTransaction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
