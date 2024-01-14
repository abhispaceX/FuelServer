import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
/**
 * Creates an queries and an associated account in a database.
 *
 * @param {mongoPrisma.QueriesCreateArgs} queries - An object containing queries and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created queries.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcQueriesCreate(queries: mongoPrisma.QueriesCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Analytic: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    service: mongoPrisma.JsonValue;
    analyticId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an queries and an associated account in a database.
 *
 * @param {mongoPrisma.QueriesCreateManyArgs} queries - An object containing queries and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created queries.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcQueriesCreateMany(queries: mongoPrisma.QueriesCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Analytic: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    service: mongoPrisma.JsonValue;
    analyticId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an queries, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.QueriesDeleteArgs} queries - An object containing information related to the queries to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted queries if successful.
 * @throws {Error} - If the queries or associated entities are not found or the operation is not valid.
 */
export declare function srvcQueriesDelete(queries: mongoPrisma.QueriesDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Analytic: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    service: mongoPrisma.JsonValue;
    analyticId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an queries, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.QueriesDeleteManyArgs} queries - An object containing information related to the queries to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted queries if successful.
 * @throws {Error} - If the queries or associated entities are not found or the operation is not valid.
 */
export declare function srvcQueriesDeleteMany(queries: mongoPrisma.QueriesDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Analytic: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    service: mongoPrisma.JsonValue;
    analyticId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an queries from a database based on specified criteria.
 *
 * @param {mongoPrisma.QueriesFindUniqueArgs} queries - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcQueriesRead(queries: mongoPrisma.QueriesFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    service: mongoPrisma.JsonValue;
    analyticId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an queries from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcQueriesReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves queriess from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcQueriesReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first queries from a database based on specified criteria.
 *
 * @param {mongoPrisma.QueriesFindFirstArgs} queries - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcQueriesReadFirst(queries: mongoPrisma.QueriesFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    service: mongoPrisma.JsonValue;
    analyticId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first queries from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.QueriesFindFirstOrThrowArgs} queries - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcQueriesReadFirstorThrow(queries: mongoPrisma.QueriesFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    service: mongoPrisma.JsonValue;
    analyticId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves queriess from a database based on specified criteria.
 *
 * @param {mongoPrisma.QueriesFindManyArgs} queries - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcQueriesReadMany(queries: mongoPrisma.QueriesFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    service: mongoPrisma.JsonValue;
    analyticId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a queries in a database based on the provided data.
 *
 * @param {mongoPrisma.QueriesUpdateArgs} queries - An object containing information for updating the queries.
 * @returns {Promise<Object>} - A Promise that resolves to the updated queries if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcQueriesUpdate(queries: mongoPrisma.QueriesUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Analytic: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    service: mongoPrisma.JsonValue;
    analyticId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates queriess in a database based on the provided data.
 *
 * @param {mongoPrisma.QueriesUpdateManyArgs} queries - An object containing information for updating the queries.
 * @returns {Promise<Object>} - A Promise that resolves to the updated queries if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcQueriesUpdateMany(queries: mongoPrisma.QueriesUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Analytic: {
        id: string;
        name: string;
        x: number;
        y: number;
        data: mongoPrisma.JsonValue;
        position: number;
        height: number;
        width: number;
        template: mongoPrisma.JsonValue;
        dashboardId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
    id: string;
    service: mongoPrisma.JsonValue;
    analyticId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
