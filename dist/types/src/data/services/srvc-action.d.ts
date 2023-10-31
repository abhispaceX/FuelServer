import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneAction {
    action: mongoPrisma.ActionCreateArgs;
    [key: string]: any;
}
export interface DeleteOneAction {
    action: mongoPrisma.ActionDeleteArgs;
    [key: string]: any;
}
export interface UpdateOneAction {
    action: mongoPrisma.ActionUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyAction {
    action: mongoPrisma.ActionUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneAction {
    action: mongoPrisma.ActionFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyAction {
    action: mongoPrisma.ActionFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneAction} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneAction(data: CreateOneAction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    actionType: import("../prisma/generated/mongoClient").$Enums.ActionType;
    account: string | null;
    transaction: string[];
    confTransaction: string[];
    status: boolean | null;
    isUserGenerated: boolean | null;
    isautomated: boolean | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyActions} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyAction(data: CreateOneAction[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneAction} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneAction(data: DeleteOneAction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    transaction: string[];
    Connection: {
        id: string;
        asset: string;
        connectionString: string;
        initiationTime: Date | null;
        bootAction: string | null;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Notification: {
        id: string;
        message: string;
        receipientId: string;
        notificationType: import("../prisma/generated/mongoClient").$Enums.NotificationType;
        applicationId: import("../prisma/generated/mongoClient").$Enums.ApplicationId;
        contextAction: string | null;
        queueWeight: number | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    account: string | null;
    id: string;
    actionType: import("../prisma/generated/mongoClient").$Enums.ActionType;
    confTransaction: string[];
    status: boolean | null;
    isUserGenerated: boolean | null;
    isautomated: boolean | null;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        Connection: number;
        Notification: number;
    };
}>;
export declare function deleteManyAction(data: DeleteOneAction[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a action from a database based on specified criteria.
 *
 * @param {ReadOneAction} data - An object containing search criteria and options for action retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneAction(data: ReadOneAction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    actionType: import("../prisma/generated/mongoClient").$Enums.ActionType;
    account: string | null;
    transaction: string[];
    confTransaction: string[];
    status: boolean | null;
    isUserGenerated: boolean | null;
    isautomated: boolean | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves actions from a database based on specified criteria.
 *
 * @param {ReadManyAction} data - An object containing search criteria and options for action retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyAction(data: ReadManyAction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    actionType: import("../prisma/generated/mongoClient").$Enums.ActionType;
    account: string | null;
    transaction: string[];
    confTransaction: string[];
    status: boolean | null;
    isUserGenerated: boolean | null;
    isautomated: boolean | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a action in a database based on the provided data.
 *
 * @param {UpdateOneAction} data - An object containing information for updating the action.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated action if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneAction(data: UpdateOneAction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    actionType: import("../prisma/generated/mongoClient").$Enums.ActionType;
    account: string | null;
    transaction: string[];
    confTransaction: string[];
    status: boolean | null;
    isUserGenerated: boolean | null;
    isautomated: boolean | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates actions in a database based on the provided data.
 *
 * @param {UpdateManyAction} data - An object containing information for updating the action.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated action if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyAction(data: UpdateManyAction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
