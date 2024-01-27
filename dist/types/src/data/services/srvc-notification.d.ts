import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export declare function srvcNotificationCacheByObject(notifications: any): void;
/**
 * Creates an notification and an associated account in a database.
 *
 * @param {mongoPrisma.NotificationCreateArgs} query - An object containing notification and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created notification.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcNotificationCreate(query: mongoPrisma.NotificationCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Action: {
        id: string;
        actionType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        accountId: string | null;
        status: boolean | null;
        isUserGenerated: boolean | null;
        isAutomated: boolean | null;
        isValid: boolean | null;
        metadata: mongoPrisma.JsonValue;
        deviceIds: string[];
        componentIds: string[];
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Reciepts: {
        id: string;
        notificationId: string;
        receipientId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextActionId: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an notification and an associated account in a database.
 *
 * @param {mongoPrisma.NotificationCreateManyArgs} query - An object containing notification and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created notification.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcNotificationCreateMany(query: mongoPrisma.NotificationCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Action: {
        id: string;
        actionType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        accountId: string | null;
        status: boolean | null;
        isUserGenerated: boolean | null;
        isAutomated: boolean | null;
        isValid: boolean | null;
        metadata: mongoPrisma.JsonValue;
        deviceIds: string[];
        componentIds: string[];
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Reciepts: {
        id: string;
        notificationId: string;
        receipientId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextActionId: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an notification, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.NotificationDeleteArgs} query - An object containing information related to the notification to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted notification if successful.
 * @throws {Error} - If the notification or associated entities are not found or the operation is not valid.
 */
export declare function srvcNotificationDelete(query: mongoPrisma.NotificationDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Action: {
        id: string;
        actionType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        accountId: string | null;
        status: boolean | null;
        isUserGenerated: boolean | null;
        isAutomated: boolean | null;
        isValid: boolean | null;
        metadata: mongoPrisma.JsonValue;
        deviceIds: string[];
        componentIds: string[];
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Reciepts: {
        id: string;
        notificationId: string;
        receipientId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextActionId: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an notification, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.NotificationDeleteManyArgs} query - An object containing information related to the notification to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted notification if successful.
 * @throws {Error} - If the notification or associated entities are not found or the operation is not valid.
 */
export declare function srvcNotificationDeleteMany(query: mongoPrisma.NotificationDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Action: {
        id: string;
        actionType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        accountId: string | null;
        status: boolean | null;
        isUserGenerated: boolean | null;
        isAutomated: boolean | null;
        isValid: boolean | null;
        metadata: mongoPrisma.JsonValue;
        deviceIds: string[];
        componentIds: string[];
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Reciepts: {
        id: string;
        notificationId: string;
        receipientId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextActionId: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an notification from a database based on specified criteria.
 *
 * @param {mongoPrisma.NotificationFindUniqueArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationRead(query: mongoPrisma.NotificationFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextActionId: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an notification from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves notifications from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first notification from a database based on specified criteria.
 *
 * @param {mongoPrisma.NotificationFindFirstArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationReadFirst(query: mongoPrisma.NotificationFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextActionId: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first notification from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.NotificationFindFirstOrThrowArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationReadFirstorThrow(query: mongoPrisma.NotificationFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextActionId: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves notifications from a database based on specified criteria.
 *
 * @param {mongoPrisma.NotificationFindManyArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationReadMany(query: mongoPrisma.NotificationFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextActionId: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a notification in a database based on the provided data.
 *
 * @param {mongoPrisma.NotificationUpdateArgs} query - An object containing information for updating the notification.
 * @returns {Promise<Object>} - A Promise that resolves to the updated notification if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcNotificationUpdate(query: mongoPrisma.NotificationUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Action: {
        id: string;
        actionType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        accountId: string | null;
        status: boolean | null;
        isUserGenerated: boolean | null;
        isAutomated: boolean | null;
        isValid: boolean | null;
        metadata: mongoPrisma.JsonValue;
        deviceIds: string[];
        componentIds: string[];
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Reciepts: {
        id: string;
        notificationId: string;
        receipientId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextActionId: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates notifications in a database based on the provided data.
 *
 * @param {mongoPrisma.NotificationUpdateManyArgs} query - An object containing information for updating the notification.
 * @returns {Promise<Object>} - A Promise that resolves to the updated notification if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcNotificationUpdateMany(query: mongoPrisma.NotificationUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Action: {
        id: string;
        actionType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        accountId: string | null;
        status: boolean | null;
        isUserGenerated: boolean | null;
        isAutomated: boolean | null;
        isValid: boolean | null;
        metadata: mongoPrisma.JsonValue;
        deviceIds: string[];
        componentIds: string[];
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Reciepts: {
        id: string;
        notificationId: string;
        receipientId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextActionId: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
