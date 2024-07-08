import { InteractionLogRelation, MongoPrismaTransaction } from "./index";
import { ActivityLog, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type srvcActivityLogCreateType = ActivityLog & {
    HighlightedActivities: InteractionLogRelation[];
} & {
    HistoricActivityLogs: InteractionLogRelation[];
} & {
    SessionActivityLogs: InteractionLogRelation[];
};
export type srvcActivityLogCreateManyType = srvcActivityLogCreateType[] | null;
export type srvcActivityLogUpdateType = ActivityLog & {
    HighlightedActivities: InteractionLogRelation[];
} & {
    HistoricActivityLogs: InteractionLogRelation[];
} & {
    SessionActivityLogs: InteractionLogRelation[];
};
export type srvcActivityLogUpdateManyType = srvcActivityLogUpdateType[];
export type srvcActivityLogDeleteType = ActivityLog & {
    HighlightedActivities: InteractionLogRelation[];
} & {
    HistoricActivityLogs: InteractionLogRelation[];
} & {
    SessionActivityLogs: InteractionLogRelation[];
};
export type srvcActivityLogDeleteManyType = srvcActivityLogDeleteType[];
export type srvcActivityLogReadByIdType = (ActivityLog & {
    HighlightedActivities: InteractionLogRelation[];
} & {
    HistoricActivityLogs: InteractionLogRelation[];
} & {
    SessionActivityLogs: InteractionLogRelation[];
}) | null;
export type srvcActivityLogReadManyByIdType = srvcActivityLogReadByIdType[];
export type srvcActivityLogReadType = (ActivityLog & {
    HighlightedActivities?: InteractionLogRelation[];
} & {
    HistoricActivityLogs?: InteractionLogRelation[];
} & {
    SessionActivityLogs?: InteractionLogRelation[];
}) | null;
export type srvcActivityLogReadManyType = (ActivityLog & {
    HighlightedActivities?: InteractionLogRelation[];
} & {
    HistoricActivityLogs?: InteractionLogRelation[];
} & {
    SessionActivityLogs?: InteractionLogRelation[];
})[];
export type srvcActivityLogReadFirstorThrowType = ActivityLog & {
    HighlightedActivities?: InteractionLogRelation[];
} & {
    HistoricActivityLogs?: InteractionLogRelation[];
} & {
    SessionActivityLogs?: InteractionLogRelation[];
};
export type srvcActivityLogReadFirstType = srvcActivityLogReadFirstorThrowType | null;
export declare function srvcActivityLogCacheByObject(activityLogs: any[]): void;
/**
 * Creates an activityLog and an associated account in a database.
 *
 * @param {mongoPrisma.ActivityLogCreateArgs} query - An object containing activityLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created activityLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActivityLogCreate(query: mongoPrisma.ActivityLogCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogCreateType>;
/**
 * Creates an activityLog and an associated account in a database.
 *
 * @param {mongoPrisma.ActivityLogCreateManyArgs} query - An object containing activityLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created activityLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActivityLogCreateMany(query: mongoPrisma.ActivityLogCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogCreateManyType>;
/**
 * Deletes an activityLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActivityLogDeleteArgs} query - An object containing information related to the activityLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted activityLog if successful.
 * @throws {Error} - If the activityLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcActivityLogDelete(query: mongoPrisma.ActivityLogDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogDeleteType>;
/**
 * Deletes an activityLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActivityLogDeleteManyArgs} query - An object containing information related to the activityLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted activityLog if successful.
 * @throws {Error} - If the activityLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcActivityLogDeleteMany(query: mongoPrisma.ActivityLogDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogDeleteManyType>;
/**
 * Finds and retrieves an activityLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActivityLogFindUniqueArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogRead(query: mongoPrisma.ActivityLogFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogReadType>;
/**
 * Finds and retrieves an activityLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogReadByIdType>;
/**
 * Finds and retrieves activityLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogReadManyByIdType>;
/**
 * Finds and retrieves first activityLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActivityLogFindFirstArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogReadFirst(query: mongoPrisma.ActivityLogFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogReadFirstType>;
/**
 * Finds and retrieves first activityLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ActivityLogFindFirstOrThrowArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogReadFirstorThrow(query: mongoPrisma.ActivityLogFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogReadFirstorThrowType>;
/**
 * Finds and retrieves activityLogs from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActivityLogFindManyArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogReadMany(query: mongoPrisma.ActivityLogFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogReadManyType>;
/**
 * Updates a activityLog in a database based on the provided data.
 *
 * @param {mongoPrisma.ActivityLogUpdateArgs} query - An object containing information for updating the activityLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated activityLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActivityLogUpdate(query: mongoPrisma.ActivityLogUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogUpdateType>;
/**
 * Updates activityLogs in a database based on the provided data.
 *
 * @param {mongoPrisma.ActivityLogUpdateManyArgs} query - An object containing information for updating the activityLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated activityLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActivityLogUpdateMany(query: mongoPrisma.ActivityLogUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActivityLogUpdateManyType>;
