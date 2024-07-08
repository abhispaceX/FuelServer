import { MongoPrismaTransaction, QueriesRelation } from "./index";
import { Analytic, Dashboard, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type AnalyticRelation = {
    id: string;
    name: string;
};
export declare const analyticInclude: {
    select: {
        id: boolean;
        name: boolean;
    };
};
export type srvcAnalyticCreateType = Analytic & {
    Dashboard: Dashboard | null;
} & {
    Queries: QueriesRelation[];
};
export type srvcAnalyticCreateManyType = srvcAnalyticCreateType[];
export type srvcAnalyticUpdateType = Analytic & {
    Dashboard: Dashboard | null;
} & {
    Queries: QueriesRelation[];
};
export type srvcAnalyticUpdateManyType = srvcAnalyticUpdateType[];
export type srvcAnalyticDeleteType = Analytic & {
    Dashboard: Dashboard | null;
} & {
    Queries: QueriesRelation[];
};
export type srvcAnalyticDeleteManyType = srvcAnalyticDeleteType[];
export type srvcAnalyticReadByIdType = (Analytic & {
    Dashboard: Dashboard | null;
} & {
    Queries: QueriesRelation[];
}) | null;
export type srvcAnalyticReadManyByIdType = srvcAnalyticReadByIdType[];
export type srvcAnalyticReadType = (Analytic & {
    Dashboard?: Dashboard | null;
} & {
    Queries?: QueriesRelation[];
}) | null;
export type srvcAnalyticReadManyType = (Analytic & {
    Dashboard?: Dashboard | null;
} & {
    Queries?: QueriesRelation[];
})[];
export type srvcAnalyticReadFirstorThrowType = Analytic & {
    Dashboard?: Dashboard | null;
} & {
    Queries?: QueriesRelation[];
};
export type srvcAnalyticReadFirstType = srvcAnalyticReadFirstorThrowType | null;
export declare function srvcAnalyticCacheByObject(analytics: any[]): void;
/**
 * Creates an analytic and an associated account in a database.
 *
 * @param {mongoPrisma.AnalyticCreateArgs} query - An object containing analytic and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created analytic.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAnalyticCreate(query: mongoPrisma.AnalyticCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticCreateType>;
/**
 * Creates an analytic and an associated account in a database.
 *
 * @param {mongoPrisma.AnalyticCreateManyArgs} query - An object containing analytic and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created analytic.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAnalyticCreateMany(query: mongoPrisma.AnalyticCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticCreateManyType>;
/**
 * Deletes an analytic, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AnalyticDeleteArgs} query - An object containing information related to the analytic to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted analytic if successful.
 * @throws {Error} - If the analytic or associated entities are not found or the operation is not valid.
 */
export declare function srvcAnalyticDelete(query: mongoPrisma.AnalyticDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticDeleteType>;
/**
 * Deletes an analytic, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AnalyticDeleteManyArgs} query - An object containing information related to the analytic to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted analytic if successful.
 * @throws {Error} - If the analytic or associated entities are not found or the operation is not valid.
 */
export declare function srvcAnalyticDeleteMany(query: mongoPrisma.AnalyticDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticDeleteManyType>;
/**
 * Finds and retrieves an analytic from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindUniqueArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticRead(query: mongoPrisma.AnalyticFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticReadType>;
/**
 * Finds and retrieves an analytic from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticReadByIdType>;
/**
 * Finds and retrieves analytics from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticReadManyByIdType>;
/**
 * Finds and retrieves first analytic from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindFirstArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticReadFirst(query: mongoPrisma.AnalyticFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticReadFirstType>;
/**
 * Finds and retrieves first analytic from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.AnalyticFindFirstOrThrowArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticReadFirstorThrow(query: mongoPrisma.AnalyticFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticReadFirstorThrowType>;
/**
 * Finds and retrieves analytics from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindManyArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticReadMany(query: mongoPrisma.AnalyticFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticReadManyType>;
/**
 * Updates a analytic in a database based on the provided data.
 *
 * @param {mongoPrisma.AnalyticUpdateArgs} query - An object containing information for updating the analytic.
 * @returns {Promise<Object>} - A Promise that resolves to the updated analytic if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAnalyticUpdate(query: mongoPrisma.AnalyticUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticUpdateType>;
/**
 * Updates analytics in a database based on the provided data.
 *
 * @param {mongoPrisma.AnalyticUpdateManyArgs} query - An object containing information for updating the analytic.
 * @returns {Promise<Object>} - A Promise that resolves to the updated analytic if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAnalyticUpdateMany(query: mongoPrisma.AnalyticUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAnalyticUpdateManyType>;
