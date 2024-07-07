import { AccountRelation, PostgresPrismaTransaction } from "./index";
import { PaymentTransaction, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type PaymentTransactionRelation = {
    id: string;
};
export declare const paymentTransactionInclude: {
    select: {
        id: boolean;
    };
};
export type srvcPaymentTransactionCreateType = PaymentTransaction & {
    Account: AccountRelation;
};
export type srvcPaymentTransactionCreateManyType = srvcPaymentTransactionCreateType[];
export type srvcPaymentTransactionUpdateType = PaymentTransaction & {
    Account: AccountRelation;
};
export type srvcPaymentTransactionUpdateManyType = srvcPaymentTransactionUpdateType[];
export type srvcPaymentTransactionDeleteType = PaymentTransaction & {
    Account: AccountRelation;
};
export type srvcPaymentTransactionDeleteManyType = srvcPaymentTransactionDeleteType[];
export type srvcPaymentTransactionReadByIdType = (PaymentTransaction & {
    Account: AccountRelation;
}) | null;
export type srvcPaymentTransactionReadManyByIdType = srvcPaymentTransactionReadByIdType[];
export type srvcPaymentTransactionReadType = (PaymentTransaction & {
    Account?: AccountRelation;
}) | null;
export type srvcPaymentTransactionReadManyType = (PaymentTransaction & {
    Account?: AccountRelation;
})[];
export type srvcPaymentTransactionReadFirstorThrowType = PaymentTransaction & {
    Account?: AccountRelation;
};
export type srvcPaymentTransactionReadFirstType = srvcPaymentTransactionReadFirstorThrowType | null;
export declare function srvcPaymentTransactionCacheByObject(paymentTransactions: any[]): void;
/**
 * Creates an paymentTransaction and an associated account in a database.
 *
 * @param {postgresPrisma.PaymentTransactionCreateArgs} query - An object containing paymentTransaction and account data.
 * @returns {Promise<srvcPaymentTransactionCreateType>} - A Promise that resolves to the created paymentTransaction.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcPaymentTransactionCreate(query: postgresPrisma.PaymentTransactionCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionCreateType>;
/**
 * Creates an paymentTransaction and an associated account in a database.
 *
 * @param {postgresPrisma.PaymentTransactionCreateManyArgs} query - An object containing paymentTransaction and account data.
 * @returns {Promise<srvcPaymentTransactionCreateManyType>} - A Promise that resolves to the created paymentTransaction.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcPaymentTransactionCreateMany(query: postgresPrisma.PaymentTransactionCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionCreateManyType>;
/**
 * Deletes an paymentTransaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.PaymentTransactionDeleteArgs} query - An object containing information related to the paymentTransaction to be deleted.
 * @returns {Promise<srvcPaymentTransactionDeleteType>} - A Promise that resolves to the deleted paymentTransaction if successful.
 * @throws {Error} - If the paymentTransaction or associated entities are not found or the operation is not valid.
 */
export declare function srvcPaymentTransactionDelete(query: postgresPrisma.PaymentTransactionDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionDeleteType>;
/**
 * Deletes an paymentTransaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.PaymentTransactionDeleteManyArgs} query - An object containing information related to the paymentTransaction to be deleted.
 * @returns {Promise<srvcPaymentTransactionDeleteManyType>} - A Promise that resolves to the deleted paymentTransaction if successful.
 * @throws {Error} - If the paymentTransaction or associated entities are not found or the operation is not valid.
 */
export declare function srvcPaymentTransactionDeleteMany(query: postgresPrisma.PaymentTransactionDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionDeleteManyType>;
/**
 * Finds and retrieves an paymentTransaction from a database based on specified criteria.
 *
 * @param {postgresPrisma.PaymentTransactionFindUniqueArgs} query - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPaymentTransactionRead(query: postgresPrisma.PaymentTransactionFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionReadType>;
/**
 * Finds and retrieves an paymentTransaction from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadByIdType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPaymentTransactionReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionReadByIdType>;
/**
 * Finds and retrieves paymentTransactions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadManyByIdType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPaymentTransactionReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionReadManyByIdType>;
/**
 * Finds and retrieves first paymentTransaction from a database based on specified criteria.
 *
 * @param {postgresPrisma.PaymentTransactionFindFirstArgs} query - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadFirstType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPaymentTransactionReadFirst(query: postgresPrisma.PaymentTransactionFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionReadFirstType>;
/**
 * Finds and retrieves first paymentTransaction from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.PaymentTransactionFindFirstOrThrowArgs} query - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadFirstorThrowType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPaymentTransactionReadFirstorThrow(query: postgresPrisma.PaymentTransactionFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionReadFirstorThrowType>;
/**
 * Finds and retrieves paymentTransactions from a database based on specified criteria.
 *
 * @param {postgresPrisma.PaymentTransactionFindManyArgs} query - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadManyType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPaymentTransactionReadMany(query: postgresPrisma.PaymentTransactionFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionReadManyType>;
/**
 * Updates a paymentTransaction in a database based on the provided data.
 *
 * @param {postgresPrisma.PaymentTransactionUpdateArgs} query - An object containing information for updating the paymentTransaction.
 * @returns {Promise<srvcPaymentTransactionUpdateType>} - A Promise that resolves to the updated paymentTransaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcPaymentTransactionUpdate(query: postgresPrisma.PaymentTransactionUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionUpdateType>;
/**
 * Updates paymentTransactions in a database based on the provided data.
 *
 * @param {postgresPrisma.PaymentTransactionUpdateManyArgs} query - An object containing information for updating the paymentTransaction.
 * @returns {Promise<srvcPaymentTransactionUpdateManyType>} - A Promise that resolves to the updated paymentTransaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcPaymentTransactionUpdateMany(query: postgresPrisma.PaymentTransactionUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPaymentTransactionUpdateManyType>;
