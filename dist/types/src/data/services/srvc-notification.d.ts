import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateNotification {
    notification: mongoPrisma.XOR<mongoPrisma.NotificationCreateInput, mongoPrisma.NotificationUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteNotification {
    notification: mongoPrisma.NotificationDeleteArgs;
    [key: string]: any;
}
export interface UpdateOneNotification {
    notification: mongoPrisma.NotificationUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyNotification {
    notification: mongoPrisma.NotificationUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneNotification {
    notification: mongoPrisma.NotificationFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyNotification {
    notification: mongoPrisma.NotificationFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateNotification} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createNotification(data: CreateNotification, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextAction: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteNotification} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteNotification(data: DeleteNotification, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextAction: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves a notification from a database based on specified criteria.
 *
 * @param {ReadOneNotification} data - An object containing search criteria and options for notification retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneNotification(data: ReadOneNotification, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextAction: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves notifications from a database based on specified criteria.
 *
 * @param {ReadManyNotification} data - An object containing search criteria and options for notification retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyNotification(data: ReadManyNotification, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextAction: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a notification in a database based on the provided data.
 *
 * @param {UpdateOneNotification} data - An object containing information for updating the notification.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated notification if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneNotification(data: UpdateOneNotification, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    message: string;
    receipientId: string;
    notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
    applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
    contextAction: string | null;
    queueWeight: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates notifications in a database based on the provided data.
 *
 * @param {UpdateManyNotification} data - An object containing information for updating the notification.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated notification if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyNotification(data: UpdateManyNotification, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
