import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
/**
 * Creates an analytic and an associated account in a database.
 *
 * @param {mongoPrisma.AnalyticCreateArgs} query - An object containing analytic and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created analytic.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAnalyticCreate(query: mongoPrisma.AnalyticCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Dashboard: {
        id: string;
        name: string;
        projectId: string;
        organizationId: string;
        deviceId: string;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Query: never;
} & {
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
}>;
/**
 * Creates an analytic and an associated account in a database.
 *
 * @param {mongoPrisma.AnalyticCreateManyArgs} query - An object containing analytic and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created analytic.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAnalyticCreateMany(query: mongoPrisma.AnalyticCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Dashboard: {
        id: string;
        name: string;
        projectId: string;
        organizationId: string;
        deviceId: string;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Query: never;
} & {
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
})[]>;
/**
 * Deletes an analytic, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AnalyticDeleteArgs} query - An object containing information related to the analytic to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted analytic if successful.
 * @throws {Error} - If the analytic or associated entities are not found or the operation is not valid.
 */
export declare function srvcAnalyticDelete(query: mongoPrisma.AnalyticDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Dashboard: {
        id: string;
        name: string;
        projectId: string;
        organizationId: string;
        deviceId: string;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Query: never;
} & {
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
}>;
/**
 * Deletes an analytic, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AnalyticDeleteManyArgs} query - An object containing information related to the analytic to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted analytic if successful.
 * @throws {Error} - If the analytic or associated entities are not found or the operation is not valid.
 */
export declare function srvcAnalyticDeleteMany(query: mongoPrisma.AnalyticDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Dashboard: {
        id: string;
        name: string;
        projectId: string;
        organizationId: string;
        deviceId: string;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Query: never;
} & {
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
})[]>;
/**
 * Finds and retrieves an analytic from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindUniqueArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticRead(query: mongoPrisma.AnalyticFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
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
} | null>;
/**
 * Finds and retrieves an analytic from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves analytics from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first analytic from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindFirstArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticReadFirst(query: mongoPrisma.AnalyticFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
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
} | null>;
/**
 * Finds and retrieves first analytic from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.AnalyticFindFirstOrThrowArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticReadFirstorThrow(query: mongoPrisma.AnalyticFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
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
}>;
/**
 * Finds and retrieves analytics from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindManyArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAnalyticReadMany(query: mongoPrisma.AnalyticFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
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
}[]>;
/**
 * Updates a analytic in a database based on the provided data.
 *
 * @param {mongoPrisma.AnalyticUpdateArgs} query - An object containing information for updating the analytic.
 * @returns {Promise<Object>} - A Promise that resolves to the updated analytic if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAnalyticUpdate(query: mongoPrisma.AnalyticUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Dashboard: {
        id: string;
        name: string;
        projectId: string;
        organizationId: string;
        deviceId: string;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Query: never;
} & {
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
}>;
/**
 * Updates analytics in a database based on the provided data.
 *
 * @param {mongoPrisma.AnalyticUpdateManyArgs} query - An object containing information for updating the analytic.
 * @returns {Promise<Object>} - A Promise that resolves to the updated analytic if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAnalyticUpdateMany(query: mongoPrisma.AnalyticUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Dashboard: {
        id: string;
        name: string;
        projectId: string;
        organizationId: string;
        deviceId: string;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Query: never;
} & {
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
})[]>;
