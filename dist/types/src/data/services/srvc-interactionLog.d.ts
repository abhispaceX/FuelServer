import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
/**
 * Creates an interactionLog and an associated account in a database.
 *
 * @param {mongoPrisma.InteractionLogCreateArgs} query - An object containing interactionLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created interactionLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcInteractionLogCreate(query: mongoPrisma.InteractionLogCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    HistoricViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HistoricActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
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
}>;
/**
 * Creates an interactionLog and an associated account in a database.
 *
 * @param {mongoPrisma.InteractionLogCreateManyArgs} query - An object containing interactionLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created interactionLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcInteractionLogCreateMany(query: mongoPrisma.InteractionLogCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    HistoricViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HistoricActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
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
})[]>;
/**
 * Deletes an interactionLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.InteractionLogDeleteArgs} query - An object containing information related to the interactionLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted interactionLog if successful.
 * @throws {Error} - If the interactionLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcInteractionLogDelete(query: mongoPrisma.InteractionLogDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    HistoricViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HistoricActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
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
}>;
/**
 * Deletes an interactionLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.InteractionLogDeleteManyArgs} query - An object containing information related to the interactionLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted interactionLog if successful.
 * @throws {Error} - If the interactionLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcInteractionLogDeleteMany(query: mongoPrisma.InteractionLogDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    HistoricViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HistoricActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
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
})[]>;
/**
 * Finds and retrieves an interactionLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.InteractionLogFindUniqueArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogRead(query: mongoPrisma.InteractionLogFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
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
} | null>;
/**
 * Finds and retrieves an interactionLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves interactionLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first interactionLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.InteractionLogFindFirstArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogReadFirst(query: mongoPrisma.InteractionLogFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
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
} | null>;
/**
 * Finds and retrieves first interactionLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.InteractionLogFindFirstOrThrowArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogReadFirstorThrow(query: mongoPrisma.InteractionLogFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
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
}>;
/**
 * Finds and retrieves interactionLogs from a database based on specified criteria.
 *
 * @param {mongoPrisma.InteractionLogFindManyArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcInteractionLogReadMany(query: mongoPrisma.InteractionLogFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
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
}[]>;
/**
 * Updates a interactionLog in a database based on the provided data.
 *
 * @param {mongoPrisma.InteractionLogUpdateArgs} query - An object containing information for updating the interactionLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated interactionLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcInteractionLogUpdate(query: mongoPrisma.InteractionLogUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    HistoricViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HistoricActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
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
}>;
/**
 * Updates interactionLogs in a database based on the provided data.
 *
 * @param {mongoPrisma.InteractionLogUpdateManyArgs} query - An object containing information for updating the interactionLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated interactionLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcInteractionLogUpdateMany(query: mongoPrisma.InteractionLogUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        gatewaySerialNumber: string | null;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    HistoricViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedViewLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HistoricActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    SessionActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    HighlightedActivityLog: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
} & {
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
})[]>;
