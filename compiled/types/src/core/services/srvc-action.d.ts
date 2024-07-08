import { Action, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { DeviceRelation, DeviceSessionRelation, MongoPrismaTransaction, NotificationRelation, TransactionRelation } from "./index";
export type ActionRelation = {
    id: string;
};
export declare const actionInclude: {
    select: {
        id: boolean;
    };
};
export type srvcActionCreateType = Action & {
    Notifications: NotificationRelation[];
} & {
    DeviceSessions: DeviceSessionRelation[];
} & {
    Transactions: TransactionRelation[];
} & {
    Devices: DeviceRelation[];
};
export type srvcActionCreateManyType = srvcActionCreateType[];
export type srvcActionUpdateType = Action & {
    Notifications: NotificationRelation[];
} & {
    DeviceSessions: DeviceSessionRelation[];
} & {
    Transactions: TransactionRelation[];
} & {
    Devices: DeviceRelation[];
};
export type srvcActionUpdateManyType = srvcActionUpdateType[];
export type srvcActionDeleteType = Action & {
    Notifications: NotificationRelation[];
} & {
    DeviceSessions: DeviceSessionRelation[];
} & {
    Transactions: TransactionRelation[];
} & {
    Devices: DeviceRelation[];
};
export type srvcActionDeleteManyType = srvcActionDeleteType[];
export type srvcActionReadByIdType = (Action & {
    Notifications: NotificationRelation[];
} & {
    DeviceSessions: DeviceSessionRelation[];
} & {
    Transactions: TransactionRelation[];
} & {
    Devices: DeviceRelation[];
}) | null;
export type srvcActionReadManyByIdType = srvcActionReadByIdType[];
export type srvcActionReadType = (Action & {
    Notifications?: NotificationRelation[];
} & {
    DeviceSessions?: DeviceSessionRelation[];
} & {
    Transactions?: TransactionRelation[];
} & {
    Devices?: DeviceRelation[];
}) | null;
export type srvcActionReadManyType = (Action & {
    Notifications?: NotificationRelation[];
} & {
    DeviceSessions?: DeviceSessionRelation[];
} & {
    Transactions?: TransactionRelation[];
} & {
    Devices?: DeviceRelation[];
})[];
export type srvcActionReadFirstorThrowType = Action & {
    Notifications?: NotificationRelation[];
} & {
    DeviceSessions?: DeviceSessionRelation[];
} & {
    Transactions?: TransactionRelation[];
} & {
    Devices?: DeviceRelation[];
};
export type srvcActionReadFirstType = srvcActionReadFirstorThrowType | null;
export declare function srvcActionCacheByObject(actions: any[]): void;
/**
 * Creates an action and an associated account in a database.
 *
 * @param {mongoPrisma.ActionCreateArgs} query - An object containing action and account data.
 * @returns {Promise<srvcActionCreateType>} - A Promise that resolves to the created action.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActionCreate(query: mongoPrisma.ActionCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionCreateType>;
/**
 * Creates an action and an associated account in a database.
 *
 * @param {mongoPrisma.ActionCreateManyArgs} query - An object containing action and account data.
 * @returns {Promise<srvcActionCreateManyType>} - A Promise that resolves to the created action.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActionCreateMany(query: mongoPrisma.ActionCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionCreateManyType>;
/**
 * Deletes an action, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionDeleteArgs} query - An object containing information related to the action to be deleted.
 * @returns {Promise<srvcActionDeleteType>} - A Promise that resolves to the deleted action if successful.
 * @throws {Error} - If the action or associated entities are not found or the operation is not valid.
 */
export declare function srvcActionDelete(query: mongoPrisma.ActionDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionDeleteType>;
/**
 * Deletes an action, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionDeleteManyArgs} query - An object containing information related to the action to be deleted.
 * @returns {Promise<srvcActionDeleteManyType>} - A Promise that resolves to the deleted action if successful.
 * @throws {Error} - If the action or associated entities are not found or the operation is not valid.
 */
export declare function srvcActionDeleteMany(query: mongoPrisma.ActionDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionDeleteManyType>;
/**
 * Finds and retrieves an action from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionFindUniqueArgs} query - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionRead(query: mongoPrisma.ActionFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionReadType>;
/**
 * Finds and retrieves an action from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadByIdType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcActionReadByIdType>;
/**
 * Finds and retrieves actions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadManyByIdType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcActionReadManyByIdType>;
/**
 * Finds and retrieves first action from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionFindFirstArgs} query - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadFirstType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionReadFirst(query: mongoPrisma.ActionFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionReadFirstType>;
/**
 * Finds and retrieves first action from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ActionFindFirstOrThrowArgs} query - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadFirstorThrowType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionReadFirstorThrow(query: mongoPrisma.ActionFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionReadFirstorThrowType>;
/**
 * Finds and retrieves actions from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionFindManyArgs} query - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadManyType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionReadMany(query: mongoPrisma.ActionFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionReadManyType>;
/**
 * Updates a action in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionUpdateArgs} query - An object containing information for updating the action.
 * @returns {Promise<srvcActionUpdateType>} - A Promise that resolves to the updated action if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActionUpdate(query: mongoPrisma.ActionUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionUpdateType>;
/**
 * Updates actions in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionUpdateManyArgs} query - An object containing information for updating the action.
 * @returns {Promise<srvcActionUpdateManyType>} - A Promise that resolves to the updated action if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActionUpdateMany(query: mongoPrisma.ActionUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcActionUpdateManyType>;
