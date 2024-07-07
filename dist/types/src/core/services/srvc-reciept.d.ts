import { MongoPrismaTransaction, NotificationRelation } from "./index";
import { Reciept, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type srvcRecieptCreateType = Reciept & {
    Notification: NotificationRelation;
};
export type srvcRecieptCreateManyType = srvcRecieptCreateType[] | null;
export type srvcRecieptUpdateType = Reciept & {
    Notification: NotificationRelation;
};
export type srvcRecieptUpdateManyType = srvcRecieptUpdateType[];
export type srvcRecieptDeleteType = Reciept & {
    Notification: NotificationRelation;
};
export type srvcRecieptDeleteManyType = srvcRecieptDeleteType[];
export type srvcRecieptReadByIdType = (Reciept & {
    Notification: NotificationRelation;
}) | null;
export type srvcRecieptReadManyByIdType = srvcRecieptReadByIdType[];
export type srvcRecieptReadType = (Reciept & {
    Notification?: NotificationRelation;
}) | null;
export type srvcRecieptReadManyType = (Reciept & {
    Notification?: NotificationRelation;
})[];
export type srvcRecieptReadFirstorThrowType = Reciept & {
    Notification?: NotificationRelation;
};
export type srvcRecieptReadFirstType = srvcRecieptReadFirstorThrowType | null;
export declare function srvcRecieptCacheByObject(reciepts: any[]): void;
/**
 * Creates an reciept and an associated account in a database.
 *
 * @param {mongoPrisma.RecieptCreateArgs} query - An object containing reciept and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created reciept.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRecieptCreate(query: mongoPrisma.RecieptCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptCreateType>;
/**
 * Creates an reciept and an associated account in a database.
 *
 * @param {mongoPrisma.RecieptCreateManyArgs} query - An object containing reciept and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created reciept.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRecieptCreateMany(query: mongoPrisma.RecieptCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptCreateManyType>;
/**
 * Deletes an reciept, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.RecieptDeleteArgs} query - An object containing information related to the reciept to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted reciept if successful.
 * @throws {Error} - If the reciept or associated entities are not found or the operation is not valid.
 */
export declare function srvcRecieptDelete(query: mongoPrisma.RecieptDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptDeleteType>;
/**
 * Deletes an reciept, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.RecieptDeleteManyArgs} query - An object containing information related to the reciept to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted reciept if successful.
 * @throws {Error} - If the reciept or associated entities are not found or the operation is not valid.
 */
export declare function srvcRecieptDeleteMany(query: mongoPrisma.RecieptDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptDeleteManyType>;
/**
 * Finds and retrieves an reciept from a database based on specified criteria.
 *
 * @param {mongoPrisma.RecieptFindUniqueArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptRead(query: mongoPrisma.RecieptFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptReadType>;
/**
 * Finds and retrieves an reciept from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptReadByIdType>;
/**
 * Finds and retrieves reciepts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptReadManyByIdType>;
/**
 * Finds and retrieves first reciept from a database based on specified criteria.
 *
 * @param {mongoPrisma.RecieptFindFirstArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptReadFirst(query: mongoPrisma.RecieptFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptReadFirstType>;
/**
 * Finds and retrieves first reciept from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.RecieptFindFirstOrThrowArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptReadFirstorThrow(query: mongoPrisma.RecieptFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptReadFirstorThrowType>;
/**
 * Finds and retrieves reciepts from a database based on specified criteria.
 *
 * @param {mongoPrisma.RecieptFindManyArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRecieptReadMany(query: mongoPrisma.RecieptFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptReadManyType>;
/**
 * Updates a reciept in a database based on the provided data.
 *
 * @param {mongoPrisma.RecieptUpdateArgs} query - An object containing information for updating the reciept.
 * @returns {Promise<Object>} - A Promise that resolves to the updated reciept if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRecieptUpdate(query: mongoPrisma.RecieptUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptUpdateType>;
/**
 * Updates reciepts in a database based on the provided data.
 *
 * @param {mongoPrisma.RecieptUpdateManyArgs} query - An object containing information for updating the reciept.
 * @returns {Promise<Object>} - A Promise that resolves to the updated reciept if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRecieptUpdateMany(query: mongoPrisma.RecieptUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcRecieptUpdateManyType>;
