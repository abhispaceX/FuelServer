import { ActionRelation, ComponentRelation, DeviceRelation, MessagingPolicyRelation, DeviceSessionRelation, MongoPrismaTransaction } from "./index";
import { Transaction, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type TransactionRelation = {
    id: string;
};
export declare const transactionInclude: {
    select: {
        id: boolean;
    };
};
export type srvcTransactionCreateType = Transaction & {
    Action: ActionRelation | null;
} & {
    Components: ComponentRelation[];
} & {
    MessagingPolicy: MessagingPolicyRelation | null;
} & {
    DeviceSessions: DeviceSessionRelation[];
} & {
    Device: DeviceRelation;
};
export type srvcTransactionCreateManyType = srvcTransactionCreateType[];
export type srvcTransactionUpdateType = Transaction & {
    Action: ActionRelation | null;
} & {
    Components: ComponentRelation[];
} & {
    MessagingPolicy: MessagingPolicyRelation | null;
} & {
    DeviceSessions: DeviceSessionRelation[];
} & {
    Device: DeviceRelation;
};
export type srvcTransactionUpdateManyType = srvcTransactionUpdateType[];
export type srvcTransactionDeleteType = Transaction & {
    Action: ActionRelation | null;
} & {
    Components: ComponentRelation[];
} & {
    MessagingPolicy: MessagingPolicyRelation | null;
} & {
    DeviceSessions: DeviceSessionRelation[];
} & {
    Device: DeviceRelation;
};
export type srvcTransactionDeleteManyType = srvcTransactionDeleteType[];
export type srvcTransactionReadByIdType = (Transaction & {
    Action: ActionRelation | null;
} & {
    Components: ComponentRelation[];
} & {
    MessagingPolicy: MessagingPolicyRelation | null;
} & {
    DeviceSessions: DeviceSessionRelation[];
} & {
    Device: DeviceRelation;
}) | null;
export type srvcTransactionReadManyByIdType = srvcTransactionReadByIdType[];
export type srvcTransactionReadType = (Transaction & {
    Action?: ActionRelation | null;
} & {
    Components?: ComponentRelation[];
} & {
    MessagingPolicy?: MessagingPolicyRelation | null;
} & {
    DeviceSessions?: DeviceSessionRelation[];
} & {
    Device?: DeviceRelation;
}) | null;
export type srvcTransactionReadManyType = (Transaction & {
    Action?: ActionRelation | null;
} & {
    Components?: ComponentRelation[];
} & {
    MessagingPolicy?: MessagingPolicyRelation | null;
} & {
    DeviceSessions?: DeviceSessionRelation[];
} & {
    Device?: DeviceRelation;
})[];
export type srvcTransactionReadFirstorThrowType = Transaction & {
    Action?: ActionRelation | null;
} & {
    Components?: ComponentRelation[];
} & {
    MessagingPolicy?: MessagingPolicyRelation | null;
} & {
    DeviceSessions?: DeviceSessionRelation[];
} & {
    Device?: DeviceRelation;
};
export type srvcTransactionReadFirstType = srvcTransactionReadFirstorThrowType | null;
export declare function srvcTransactionCacheByObject(transactions: any): void;
/**
 * Creates an transaction and an associated account in a database.
 *
 * @param {mongoPrisma.TransactionCreateArgs} query - An object containing transaction and account data.
 * @returns {Promise<srvcTransactionCreateType>} - A Promise that resolves to the created transaction.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcTransactionCreate(query: mongoPrisma.TransactionCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionCreateType>;
/**
 * Creates an transaction and an associated account in a database.
 *
 * @param {mongoPrisma.TransactionCreateManyArgs} query - An object containing transaction and account data.
 * @returns {Promise<srvcTransactionCreateManyType>} - A Promise that resolves to the created transaction.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcTransactionCreateMany(query: mongoPrisma.TransactionCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionCreateManyType>;
/**
 * Deletes an transaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.TransactionDeleteArgs} query - An object containing information related to the transaction to be deleted.
 * @returns {Promise<srvcTransactionDeleteType>} - A Promise that resolves to the deleted transaction if successful.
 * @throws {Error} - If the transaction or associated entities are not found or the operation is not valid.
 */
export declare function srvcTransactionDelete(query: mongoPrisma.TransactionDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionDeleteType>;
/**
 * Deletes an transaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.TransactionDeleteManyArgs} query - An object containing information related to the transaction to be deleted.
 * @returns {Promise<srvcTransactionDeleteManyType>} - A Promise that resolves to the deleted transaction if successful.
 * @throws {Error} - If the transaction or associated entities are not found or the operation is not valid.
 */
export declare function srvcTransactionDeleteMany(query: mongoPrisma.TransactionDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionDeleteManyType>;
/**
 * Finds and retrieves an transaction from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindUniqueArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<srvcTransactionReadType>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionRead(query: mongoPrisma.TransactionFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionReadType>;
/**
 * Finds and retrieves an transaction from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<srvcTransactionReadByIdType>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionReadByIdType>;
/**
 * Finds and retrieves transactions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<srvcTransactionReadManyByIdType>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionReadManyByIdType>;
/**
 * Finds and retrieves first transaction from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindFirstArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<srvcTransactionReadFirstType>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionReadFirst(query: mongoPrisma.TransactionFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionReadFirstType>;
/**
 * Finds and retrieves first transaction from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.TransactionFindFirstOrThrowArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<srvcTransactionReadFirstorThrowType>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionReadFirstorThrow(query: mongoPrisma.TransactionFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionReadFirstorThrowType>;
/**
 * Finds and retrieves transactions from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindManyArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<srvcTransactionReadManyType>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionReadMany(query: mongoPrisma.TransactionFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionReadManyType>;
/**
 * Updates a transaction in a database based on the provided data.
 *
 * @param {mongoPrisma.TransactionUpdateArgs} query - An object containing information for updating the transaction.
 * @returns {Promise<srvcTransactionUpdateType>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcTransactionUpdate(query: mongoPrisma.TransactionUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionUpdateType>;
/**
 * Updates transactions in a database based on the provided data.
 *
 * @param {mongoPrisma.TransactionUpdateManyArgs} query - An object containing information for updating the transaction.
 * @returns {Promise<srvcTransactionUpdateManyType>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcTransactionUpdateMany(query: mongoPrisma.TransactionUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcTransactionUpdateManyType>;
