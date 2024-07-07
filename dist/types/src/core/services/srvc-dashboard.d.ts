import { AnalyticRelation, DeviceRelation, ItemRelation, MongoPrismaTransaction } from "./index";
import { Dashboard, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type srvcDashboardCreateType = Dashboard & {
    Device: DeviceRelation;
} & {
    Item: ItemRelation;
} & {
    Analytics: AnalyticRelation[];
};
export type srvcDashboardCreateManyType = srvcDashboardCreateType[] | null;
export type srvcDashboardUpdateType = Dashboard & {
    Device: DeviceRelation;
} & {
    Item: ItemRelation;
} & {
    Analytics: AnalyticRelation[];
};
export type srvcDashboardUpdateManyType = srvcDashboardUpdateType[];
export type srvcDashboardDeleteType = Dashboard & {
    Device: DeviceRelation;
} & {
    Item: ItemRelation;
} & {
    Analytics: AnalyticRelation[];
};
export type srvcDashboardDeleteManyType = srvcDashboardDeleteType[];
export type srvcDashboardReadByIdType = (Dashboard & {
    Device: DeviceRelation;
} & {
    Item: ItemRelation;
} & {
    Analytics: AnalyticRelation[];
}) | null;
export type srvcDashboardReadManyByIdType = srvcDashboardReadByIdType[];
export type srvcDashboardReadType = (Dashboard & {
    Device?: DeviceRelation;
} & {
    Item?: ItemRelation;
} & {
    Analytics?: AnalyticRelation[];
}) | null;
export type srvcDashboardReadManyType = (Dashboard & {
    Device?: DeviceRelation;
} & {
    Item?: ItemRelation;
} & {
    Analytics?: AnalyticRelation[];
})[];
export type srvcDashboardReadFirstorThrowType = Dashboard & {
    Device?: DeviceRelation;
} & {
    Item?: ItemRelation;
} & {
    Analytics?: AnalyticRelation[];
};
export type srvcDashboardReadFirstType = srvcDashboardReadFirstorThrowType | null;
export declare function srvcDashboardCacheByObject(dashboards: any[]): void;
/**
 * Creates an dashboard and an associated account in a database.
 *
 * @param {mongoPrisma.DashboardCreateArgs} query - An object containing dashboard and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created dashboard.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDashboardCreate(query: mongoPrisma.DashboardCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardCreateType>;
/**
 * Creates an dashboard and an associated account in a database.
 *
 * @param {mongoPrisma.DashboardCreateManyArgs} query - An object containing dashboard and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created dashboard.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcDashboardCreateMany(query: mongoPrisma.DashboardCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardCreateManyType>;
/**
 * Deletes an dashboard, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DashboardDeleteArgs} query - An object containing information related to the dashboard to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted dashboard if successful.
 * @throws {Error} - If the dashboard or associated entities are not found or the operation is not valid.
 */
export declare function srvcDashboardDelete(query: mongoPrisma.DashboardDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardDeleteType>;
/**
 * Deletes an dashboard, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DashboardDeleteManyArgs} query - An object containing information related to the dashboard to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted dashboard if successful.
 * @throws {Error} - If the dashboard or associated entities are not found or the operation is not valid.
 */
export declare function srvcDashboardDeleteMany(query: mongoPrisma.DashboardDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardDeleteManyType>;
/**
 * Finds and retrieves an dashboard from a database based on specified criteria.
 *
 * @param {mongoPrisma.DashboardFindUniqueArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardRead(query: mongoPrisma.DashboardFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardReadType>;
/**
 * Finds and retrieves an dashboard from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardReadByIdType>;
/**
 * Finds and retrieves dashboards from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardReadManyByIdType>;
/**
 * Finds and retrieves first dashboard from a database based on specified criteria.
 *
 * @param {mongoPrisma.DashboardFindFirstArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardReadFirst(query: mongoPrisma.DashboardFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardReadFirstType>;
/**
 * Finds and retrieves first dashboard from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.DashboardFindFirstOrThrowArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardReadFirstorThrow(query: mongoPrisma.DashboardFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardReadFirstorThrowType>;
/**
 * Finds and retrieves dashboards from a database based on specified criteria.
 *
 * @param {mongoPrisma.DashboardFindManyArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcDashboardReadMany(query: mongoPrisma.DashboardFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardReadManyType>;
/**
 * Updates a dashboard in a database based on the provided data.
 *
 * @param {mongoPrisma.DashboardUpdateArgs} query - An object containing information for updating the dashboard.
 * @returns {Promise<Object>} - A Promise that resolves to the updated dashboard if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDashboardUpdate(query: mongoPrisma.DashboardUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardUpdateType>;
/**
 * Updates dashboards in a database based on the provided data.
 *
 * @param {mongoPrisma.DashboardUpdateManyArgs} query - An object containing information for updating the dashboard.
 * @returns {Promise<Object>} - A Promise that resolves to the updated dashboard if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcDashboardUpdateMany(query: mongoPrisma.DashboardUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcDashboardUpdateManyType>;
