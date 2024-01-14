import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
/**
 * Creates an viewLog and an associated account in a database.
 *
 * @param {mongoPrisma.ViewLogCreateArgs} query - An object containing viewLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created viewLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcViewLogCreate(query: mongoPrisma.ViewLogCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    HistoricViewLogs: {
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
    SessionViewLogs: {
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
    HighlightedViews: {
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
 * Creates an viewLog and an associated account in a database.
 *
 * @param {mongoPrisma.ViewLogCreateManyArgs} query - An object containing viewLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created viewLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcViewLogCreateMany(query: mongoPrisma.ViewLogCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    HistoricViewLogs: {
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
    SessionViewLogs: {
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
    HighlightedViews: {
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
 * Deletes an viewLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ViewLogDeleteArgs} query - An object containing information related to the viewLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted viewLog if successful.
 * @throws {Error} - If the viewLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcViewLogDelete(query: mongoPrisma.ViewLogDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    HistoricViewLogs: {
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
    SessionViewLogs: {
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
    HighlightedViews: {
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
 * Deletes an viewLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ViewLogDeleteManyArgs} query - An object containing information related to the viewLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted viewLog if successful.
 * @throws {Error} - If the viewLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcViewLogDeleteMany(query: mongoPrisma.ViewLogDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    HistoricViewLogs: {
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
    SessionViewLogs: {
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
    HighlightedViews: {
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
 * Finds and retrieves an viewLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.ViewLogFindUniqueArgs} query - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcViewLogRead(query: mongoPrisma.ViewLogFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an viewLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcViewLogReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves viewLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcViewLogReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first viewLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.ViewLogFindFirstArgs} query - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcViewLogReadFirst(query: mongoPrisma.ViewLogFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first viewLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ViewLogFindFirstOrThrowArgs} query - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcViewLogReadFirstorThrow(query: mongoPrisma.ViewLogFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves viewLogs from a database based on specified criteria.
 *
 * @param {mongoPrisma.ViewLogFindManyArgs} query - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcViewLogReadMany(query: mongoPrisma.ViewLogFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a viewLog in a database based on the provided data.
 *
 * @param {mongoPrisma.ViewLogUpdateArgs} query - An object containing information for updating the viewLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated viewLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcViewLogUpdate(query: mongoPrisma.ViewLogUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    HistoricViewLogs: {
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
    SessionViewLogs: {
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
    HighlightedViews: {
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
 * Updates viewLogs in a database based on the provided data.
 *
 * @param {mongoPrisma.ViewLogUpdateManyArgs} query - An object containing information for updating the viewLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated viewLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcViewLogUpdateMany(query: mongoPrisma.ViewLogUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    HistoricViewLogs: {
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
    SessionViewLogs: {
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
    HighlightedViews: {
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
