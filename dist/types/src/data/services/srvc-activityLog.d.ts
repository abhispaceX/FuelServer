import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
/**
 * Creates an activityLog and an associated account in a database.
 *
 * @param {mongoPrisma.ActivityLogCreateArgs} query - An object containing activityLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created activityLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActivityLogCreate(query: mongoPrisma.ActivityLogCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    HistoricActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    SessionActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    HighlightedActivities: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an activityLog and an associated account in a database.
 *
 * @param {mongoPrisma.ActivityLogCreateManyArgs} query - An object containing activityLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created activityLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActivityLogCreateMany(query: mongoPrisma.ActivityLogCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    HistoricActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    SessionActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    HighlightedActivities: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an activityLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActivityLogDeleteArgs} query - An object containing information related to the activityLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted activityLog if successful.
 * @throws {Error} - If the activityLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcActivityLogDelete(query: mongoPrisma.ActivityLogDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    HistoricActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    SessionActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    HighlightedActivities: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an activityLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActivityLogDeleteManyArgs} query - An object containing information related to the activityLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted activityLog if successful.
 * @throws {Error} - If the activityLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcActivityLogDeleteMany(query: mongoPrisma.ActivityLogDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    HistoricActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    SessionActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    HighlightedActivities: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an activityLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActivityLogFindUniqueArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogRead(query: mongoPrisma.ActivityLogFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an activityLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves activityLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first activityLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActivityLogFindFirstArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogReadFirst(query: mongoPrisma.ActivityLogFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first activityLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ActivityLogFindFirstOrThrowArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogReadFirstorThrow(query: mongoPrisma.ActivityLogFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves activityLogs from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActivityLogFindManyArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActivityLogReadMany(query: mongoPrisma.ActivityLogFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a activityLog in a database based on the provided data.
 *
 * @param {mongoPrisma.ActivityLogUpdateArgs} query - An object containing information for updating the activityLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated activityLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActivityLogUpdate(query: mongoPrisma.ActivityLogUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    HistoricActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    SessionActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    HighlightedActivities: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates activityLogs in a database based on the provided data.
 *
 * @param {mongoPrisma.ActivityLogUpdateManyArgs} query - An object containing information for updating the activityLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated activityLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActivityLogUpdateMany(query: mongoPrisma.ActivityLogUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    HistoricActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    SessionActivityLogs: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    HighlightedActivities: {
        id: string;
        log: mongoPrisma.JsonValue;
        ipAddress: string | null;
        deviceId: string;
        os: string | null;
        metadata: mongoPrisma.JsonValue;
        fromDate: Date | null;
        toDate: Date | null;
        historicViewLogId: string | null;
        sessionViewLogId: string | null;
        highlightedViewLogId: string | null;
        historicActivityLogId: string | null;
        sessionActivityLogId: string | null;
        highlightedActivityLogId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
