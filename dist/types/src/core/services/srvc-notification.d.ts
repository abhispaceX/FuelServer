import { ActionRelation, MongoPrismaTransaction } from "./index";
import { Notification, Reciept, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type NotificationRelation = {
    id: string;
    message: string;
    receipientId: string;
};
export declare const notificationInclude: {
    select: {
        id: boolean;
        message: boolean;
        receipientId: boolean;
    };
};
export type srvcNotificationCreateType = Notification & {
    Action: ActionRelation | null;
} & {
    Reciepts: Reciept[];
};
export type srvcNotificationCreateManyType = srvcNotificationCreateType[] | null;
export type srvcNotificationUpdateType = Notification & {
    Action: ActionRelation | null;
} & {
    Reciepts: Reciept[];
};
export type srvcNotificationUpdateManyType = srvcNotificationUpdateType[];
export type srvcNotificationDeleteType = Notification & {
    Action: ActionRelation | null;
} & {
    Reciepts: Reciept[];
};
export type srvcNotificationDeleteManyType = srvcNotificationDeleteType[];
export type srvcNotificationReadByIdType = (Notification & {
    Action: ActionRelation | null;
} & {
    Reciepts: Reciept[];
}) | null;
export type srvcNotificationReadManyByIdType = srvcNotificationReadByIdType[];
export type srvcNotificationReadType = (Notification & {
    Action?: ActionRelation | null;
} & {
    Reciepts?: Reciept[];
}) | null;
export type srvcNotificationReadManyType = (Notification & {
    Action?: ActionRelation | null;
} & {
    Reciepts?: Reciept[];
})[];
export type srvcNotificationReadFirstorThrowType = Notification & {
    Action?: ActionRelation | null;
} & {
    Reciepts?: Reciept[];
};
export type srvcNotificationReadFirstType = srvcNotificationReadFirstorThrowType | null;
export declare function srvcNotificationCacheByObject(notifications: any): void;
/**
 * Creates an notification and an associated account in a database.
 *
 * @param {mongoPrisma.NotificationCreateArgs} query - An object containing notification and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created notification.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcNotificationCreate(query: mongoPrisma.NotificationCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationCreateType>;
/**
 * Creates an notification and an associated account in a database.
 *
 * @param {mongoPrisma.NotificationCreateManyArgs} query - An object containing notification and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created notification.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcNotificationCreateMany(query: mongoPrisma.NotificationCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationCreateManyType>;
/**
 * Deletes an notification, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.NotificationDeleteArgs} query - An object containing information related to the notification to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted notification if successful.
 * @throws {Error} - If the notification or associated entities are not found or the operation is not valid.
 */
export declare function srvcNotificationDelete(query: mongoPrisma.NotificationDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationDeleteType>;
/**
 * Deletes an notification, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.NotificationDeleteManyArgs} query - An object containing information related to the notification to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted notification if successful.
 * @throws {Error} - If the notification or associated entities are not found or the operation is not valid.
 */
export declare function srvcNotificationDeleteMany(query: mongoPrisma.NotificationDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationDeleteManyType>;
/**
 * Finds and retrieves an notification from a database based on specified criteria.
 *
 * @param {mongoPrisma.NotificationFindUniqueArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationRead(query: mongoPrisma.NotificationFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationReadType>;
/**
 * Finds and retrieves an notification from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationReadByIdType>;
/**
 * Finds and retrieves notifications from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationReadManyByIdType>;
/**
 * Finds and retrieves first notification from a database based on specified criteria.
 *
 * @param {mongoPrisma.NotificationFindFirstArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationReadFirst(query: mongoPrisma.NotificationFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationReadFirstType>;
/**
 * Finds and retrieves first notification from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.NotificationFindFirstOrThrowArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationReadFirstorThrow(query: mongoPrisma.NotificationFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationReadFirstorThrowType>;
/**
 * Finds and retrieves notifications from a database based on specified criteria.
 *
 * @param {mongoPrisma.NotificationFindManyArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNotificationReadMany(query: mongoPrisma.NotificationFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationReadManyType>;
/**
 * Updates a notification in a database based on the provided data.
 *
 * @param {mongoPrisma.NotificationUpdateArgs} query - An object containing information for updating the notification.
 * @returns {Promise<Object>} - A Promise that resolves to the updated notification if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcNotificationUpdate(query: mongoPrisma.NotificationUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationUpdateType>;
/**
 * Updates notifications in a database based on the provided data.
 *
 * @param {mongoPrisma.NotificationUpdateManyArgs} query - An object containing information for updating the notification.
 * @returns {Promise<Object>} - A Promise that resolves to the updated notification if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcNotificationUpdateMany(query: mongoPrisma.NotificationUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcNotificationUpdateManyType>;
