import { Account, ApplicationAccessContext, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { ClusterRelation, PaymentTransactionRelation, PostgresPrismaTransaction, UserRelation } from "./index";
export type AccountRelation = {
    id: string;
    email: string | null;
    phoneNumber: string | null;
    userId: string;
    applicationAccessContextId: string;
    provider: string | null;
    providerAccountId: string | null;
};
export declare const accountInclude: {
    select: {
        id: boolean;
        email: boolean;
        phoneNumber: boolean;
        userId: boolean;
        applicationAccessContextId: boolean;
        provider: boolean;
        providerAccountId: boolean;
    };
};
export type srvcAccountCreateType = Account & {
    Clusters: ClusterRelation[];
} & {
    ApplicationAccessContext: ApplicationAccessContext;
} & {
    User: UserRelation;
} & {
    PaymentTransactions: PaymentTransactionRelation[];
};
export type srvcAccountCreateManyType = srvcAccountCreateType[];
export type srvcAccountUpdateType = Account & {
    Clusters: ClusterRelation[];
} & {
    ApplicationAccessContext: ApplicationAccessContext;
} & {
    User: UserRelation;
} & {
    PaymentTransactions: PaymentTransactionRelation[];
};
export type srvcAccountUpdateManyType = srvcAccountUpdateType[];
export type srvcAccountDeleteType = Account & {
    Clusters: ClusterRelation[];
} & {
    ApplicationAccessContext: ApplicationAccessContext;
} & {
    User: UserRelation;
} & {
    PaymentTransactions: PaymentTransactionRelation[];
};
export type srvcAccountDeleteManyType = srvcAccountDeleteType[];
export type srvcAccountReadByIdType = (Account & {
    Clusters: ClusterRelation[];
} & {
    ApplicationAccessContext: ApplicationAccessContext;
} & {
    User: UserRelation;
} & {
    PaymentTransactions: PaymentTransactionRelation[];
}) | null;
export type srvcAccountReadManyByIdType = srvcAccountReadByIdType[];
export type srvcAccountReadType = (Account & {
    Clusters?: ClusterRelation[];
} & {
    ApplicationAccessContext?: ApplicationAccessContext;
} & {
    User?: UserRelation;
} & {
    PaymentTransactions?: PaymentTransactionRelation[];
}) | null;
export type srvcAccountReadManyType = (Account & {
    Clusters?: ClusterRelation[];
} & {
    ApplicationAccessContext?: ApplicationAccessContext;
} & {
    User?: UserRelation;
} & {
    PaymentTransactions?: PaymentTransactionRelation[];
})[];
export type srvcAccountReadFirstorThrowType = Account & {
    Clusters?: ClusterRelation[];
} & {
    ApplicationAccessContext?: ApplicationAccessContext;
} & {
    User?: UserRelation;
} & {
    PaymentTransactions?: PaymentTransactionRelation[];
};
export type srvcAccountReadFirstType = srvcAccountReadFirstorThrowType | null;
export declare function srvcAccountCacheByObject(accounts: any[]): void;
/**
 * Creates an account and an associated account in a database.
 *
 * @param {postgresPrisma.AccountCreateArgs} query - An object containing account and account data.
 * @returns {Promise<srvcAccountCreateType>} - A Promise that resolves to the created account.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAccountCreate(query: postgresPrisma.AccountCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountCreateType>;
/**
 * Creates an account and an associated account in a database.
 *
 * @param {postgresPrisma.AccountCreateManyArgs} query - An object containing account and account data.
 * @returns {Promise<srvcAccountCreateManyType>} - A Promise that resolves to the created account.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAccountCreateMany(query: postgresPrisma.AccountCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountCreateManyType>;
/**
 * Deletes an account from the database.
 *
 * @param {postgresPrisma.AccountDeleteArgs} query - An object containing information related to the account to be deleted.
 * @returns {Promise<srvcAccountDeleteType>} - A Promise that resolves to the deleted account if successful.
 * @throws {Error} - If the account or associated entities are not found or the operation is not valid.
 */
export declare function srvcAccountDelete(query: postgresPrisma.AccountDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountDeleteType>;
/**
 * Deletes an account from the database.
 *
 * @param {postgresPrisma.AccountDeleteManyArgs} query - An object containing information related to the account to be deleted.
 * @returns {Promise<srvcAccountDeleteManyType>} - A Promise that resolves to the deleted account if successful.
 * @throws {Error} - If the account or associated entities are not found or the operation is not valid.
 */
export declare function srvcAccountDeleteMany(query: postgresPrisma.AccountDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountDeleteManyType>;
/**
 * Finds and retrieves an account from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccountFindUniqueArgs} query - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccountRead(query: postgresPrisma.AccountFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountReadType>;
/**
 * Finds and retrieves an account from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadByIdType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccountReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountReadByIdType>;
/**
 * Finds and retrieves accounts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadManyByIdType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccountReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountReadManyByIdType>;
/**
 * Finds and retrieves first account from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccountFindFirstArgs} query - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadFirstType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccountReadFirst(query: postgresPrisma.AccountFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountReadFirstType>;
/**
 * Finds and retrieves first account from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.AccountFindFirstOrThrowArgs} query - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadFirstorThrowType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccountReadFirstorThrow(query: postgresPrisma.AccountFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountReadFirstorThrowType>;
/**
 * Finds and retrieves accounts from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccountFindManyArgs} query - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadManyType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccountReadMany(query: postgresPrisma.AccountFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountReadManyType>;
/**
 * Updates a account in a database based on the provided data.
 *
 * @param {postgresPrisma.AccountUpdateArgs} query - An object containing information for updating the account.
 * @returns {Promise<srvcAccountUpdateType>} - A Promise that resolves to the updated account if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAccountUpdate(query: postgresPrisma.AccountUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountUpdateType>;
/**
 * Updates accounts in a database based on the provided data.
 *
 * @param {postgresPrisma.AccountUpdateManyArgs} query - An object containing information for updating the account.
 * @returns {Promise<srvcAccountUpdateManyType>} - A Promise that resolves to the updated account if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAccountUpdateMany(query: postgresPrisma.AccountUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccountUpdateManyType>;
