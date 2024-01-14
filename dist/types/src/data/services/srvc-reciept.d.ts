import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
/**
 * Creates an reciept and an associated account in a database.
 *
 * @param {mongoPrisma.RecieptCreateArgs} query - An object containing reciept and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created reciept.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRecieptCreate(query: mongoPrisma.RecieptCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Notification: {
        id: string;
        message: string;
        receipientId: string;
        notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
        applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
        contextActionId: string | null;
        queueWeight: number | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an reciept and an associated account in a database.
 *
 * @param {mongoPrisma.RecieptCreateManyArgs} query - An object containing reciept and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created reciept.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRecieptCreateMany(query: mongoPrisma.RecieptCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Notification: {
        id: string;
        message: string;
        receipientId: string;
        notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
        applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
        contextActionId: string | null;
        queueWeight: number | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an reciept, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.RecieptDeleteArgs} query - An object containing information related to the reciept to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted reciept if successful.
 * @throws {Error} - If the reciept or associated entities are not found or the operation is not valid.
 */
export declare function srvcRecieptDelete(query: mongoPrisma.RecieptDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Notification: {
        id: string;
        message: string;
        receipientId: string;
        notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
        applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
        contextActionId: string | null;
        queueWeight: number | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an reciept, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.RecieptDeleteManyArgs} query - An object containing information related to the reciept to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted reciept if successful.
 * @throws {Error} - If the reciept or associated entities are not found or the operation is not valid.
 */
export declare function srvcRecieptDeleteMany(query: mongoPrisma.RecieptDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Notification: {
        id: string;
        message: string;
        receipientId: string;
        notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
        applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
        contextActionId: string | null;
        queueWeight: number | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an reciept from a database based on specified criteria.
 *
 * @param {mongoPrisma.RecieptFindUniqueArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptRead(query: mongoPrisma.RecieptFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an reciept from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves reciepts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first reciept from a database based on specified criteria.
 *
 * @param {mongoPrisma.RecieptFindFirstArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptReadFirst(query: mongoPrisma.RecieptFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first reciept from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.RecieptFindFirstOrThrowArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptReadFirstorThrow(query: mongoPrisma.RecieptFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves reciepts from a database based on specified criteria.
 *
 * @param {mongoPrisma.RecieptFindManyArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptReadMany(query: mongoPrisma.RecieptFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a reciept in a database based on the provided data.
 *
 * @param {mongoPrisma.RecieptUpdateArgs} query - An object containing information for updating the reciept.
 * @returns {Promise<Object>} - A Promise that resolves to the updated reciept if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRecieptUpdate(query: mongoPrisma.RecieptUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Notification: {
        id: string;
        message: string;
        receipientId: string;
        notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
        applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
        contextActionId: string | null;
        queueWeight: number | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates reciepts in a database based on the provided data.
 *
 * @param {mongoPrisma.RecieptUpdateManyArgs} query - An object containing information for updating the reciept.
 * @returns {Promise<Object>} - A Promise that resolves to the updated reciept if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRecieptUpdateMany(query: mongoPrisma.RecieptUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Notification: {
        id: string;
        message: string;
        receipientId: string;
        notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
        applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
        contextActionId: string | null;
        queueWeight: number | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    notificationId: string;
    receipientId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
