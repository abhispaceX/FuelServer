import { DeviceRelation, MongoPrismaTransaction } from "./index";
import { ActivityLog, InteractionLog, ViewLog, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type InteractionLogRelation = {
    id: string;
    deviceId: string;
};
export declare const interactionLogInclude: {
    select: {
        id: boolean;
        deviceId: boolean;
    };
};
export type srvcInteractionLogCreateType = InteractionLog & {
    Device: DeviceRelation;
} & {
    HighlightedActivityLog: ActivityLog | null;
} & {
    HistoricActivityLog: ActivityLog | null;
} & {
    SessionActivityLog: ActivityLog | null;
} & {
    HighlightedViewLog: ViewLog | null;
} & {
    HistoricViewLog: ViewLog | null;
} & {
    SessionViewLog: ViewLog | null;
};
export type srvcInteractionLogCreateManyType = srvcInteractionLogCreateType[] | null;
export type srvcInteractionLogUpdateType = InteractionLog & {
    Device: DeviceRelation;
} & {
    HighlightedActivityLog: ActivityLog | null;
} & {
    HistoricActivityLog: ActivityLog | null;
} & {
    SessionActivityLog: ActivityLog | null;
} & {
    HighlightedViewLog: ViewLog | null;
} & {
    HistoricViewLog: ViewLog | null;
} & {
    SessionViewLog: ViewLog | null;
};
export type srvcInteractionLogUpdateManyType = srvcInteractionLogUpdateType[];
export type srvcInteractionLogDeleteType = InteractionLog & {
    Device: DeviceRelation;
} & {
    HighlightedActivityLog: ActivityLog | null;
} & {
    HistoricActivityLog: ActivityLog | null;
} & {
    SessionActivityLog: ActivityLog | null;
} & {
    HighlightedViewLog: ViewLog | null;
} & {
    HistoricViewLog: ViewLog | null;
} & {
    SessionViewLog: ViewLog | null;
};
export type srvcInteractionLogDeleteManyType = srvcInteractionLogDeleteType[];
export type srvcInteractionLogReadByIdType = (InteractionLog & {
    Device: DeviceRelation;
} & {
    HighlightedActivityLog: ActivityLog | null;
} & {
    HistoricActivityLog: ActivityLog | null;
} & {
    SessionActivityLog: ActivityLog | null;
} & {
    HighlightedViewLog: ViewLog | null;
} & {
    HistoricViewLog: ViewLog | null;
} & {
    SessionViewLog: ViewLog | null;
}) | null;
export type srvcInteractionLogReadManyByIdType = srvcInteractionLogReadByIdType[];
export type srvcInteractionLogReadType = (InteractionLog & {
    Device?: DeviceRelation;
} & {
    HighlightedActivityLog?: ActivityLog | null;
} & {
    HistoricActivityLog?: ActivityLog | null;
} & {
    SessionActivityLog?: ActivityLog | null;
} & {
    HighlightedViewLog?: ViewLog | null;
} & {
    HistoricViewLog?: ViewLog | null;
} & {
    SessionViewLog?: ViewLog | null;
}) | null;
export type srvcInteractionLogReadManyType = (InteractionLog & {
    Device?: DeviceRelation;
} & {
    HighlightedActivityLog?: ActivityLog | null;
} & {
    HistoricActivityLog?: ActivityLog | null;
} & {
    SessionActivityLog?: ActivityLog | null;
} & {
    HighlightedViewLog?: ViewLog | null;
} & {
    HistoricViewLog?: ViewLog | null;
} & {
    SessionViewLog?: ViewLog | null;
})[];
export type srvcInteractionLogReadFirstorThrowType = InteractionLog & {
    Device?: DeviceRelation;
} & {
    HighlightedActivityLog?: ActivityLog | null;
} & {
    HistoricActivityLog?: ActivityLog | null;
} & {
    SessionActivityLog?: ActivityLog | null;
} & {
    HighlightedViewLog?: ViewLog | null;
} & {
    HistoricViewLog?: ViewLog | null;
} & {
    SessionViewLog?: ViewLog | null;
};
export type srvcInteractionLogReadFirstType = srvcInteractionLogReadFirstorThrowType | null;
export declare function srvcInteractionLogCacheByObject(interactionLogs: any[]): void;
/**
 * Creates an interactionLog and an associated account in a database.
 *
 * @param {mongoPrisma.InteractionLogCreateArgs} query - An object containing interactionLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created interactionLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcInteractionLogCreate(query: mongoPrisma.InteractionLogCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogCreateType>;
/**
 * Creates an interactionLog and an associated account in a database.
 *
 * @param {mongoPrisma.InteractionLogCreateManyArgs} query - An object containing interactionLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created interactionLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcInteractionLogCreateMany(query: mongoPrisma.InteractionLogCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogCreateManyType>;
/**
 * Deletes an interactionLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.InteractionLogDeleteArgs} query - An object containing information related to the interactionLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted interactionLog if successful.
 * @throws {Error} - If the interactionLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcInteractionLogDelete(query: mongoPrisma.InteractionLogDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogDeleteType>;
/**
 * Deletes an interactionLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.InteractionLogDeleteManyArgs} query - An object containing information related to the interactionLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted interactionLog if successful.
 * @throws {Error} - If the interactionLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcInteractionLogDeleteMany(query: mongoPrisma.InteractionLogDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogDeleteManyType>;
/**
 * Finds and retrieves an interactionLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.InteractionLogFindUniqueArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogRead(query: mongoPrisma.InteractionLogFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogReadType>;
/**
 * Finds and retrieves an interactionLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogReadByIdType>;
/**
 * Finds and retrieves interactionLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogReadManyByIdType>;
/**
 * Finds and retrieves first interactionLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.InteractionLogFindFirstArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogReadFirst(query: mongoPrisma.InteractionLogFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogReadFirstType>;
/**
 * Finds and retrieves first interactionLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.InteractionLogFindFirstOrThrowArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogReadFirstorThrow(query: mongoPrisma.InteractionLogFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogReadFirstorThrowType>;
/**
 * Finds and retrieves interactionLogs from a database based on specified criteria.
 *
 * @param {mongoPrisma.InteractionLogFindManyArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogReadMany(query: mongoPrisma.InteractionLogFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogReadManyType>;
/**
 * Updates a interactionLog in a database based on the provided data.
 *
 * @param {mongoPrisma.InteractionLogUpdateArgs} query - An object containing information for updating the interactionLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated interactionLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcInteractionLogUpdate(query: mongoPrisma.InteractionLogUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogUpdateType>;
/**
 * Updates interactionLogs in a database based on the provided data.
 *
 * @param {mongoPrisma.InteractionLogUpdateManyArgs} query - An object containing information for updating the interactionLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated interactionLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcInteractionLogUpdateMany(query: mongoPrisma.InteractionLogUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcInteractionLogUpdateManyType>;
