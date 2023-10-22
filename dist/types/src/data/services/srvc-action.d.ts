import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateAction {
    action: mongoPrisma.XOR<mongoPrisma.ActionCreateInput, mongoPrisma.ActionUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteAction {
    action: mongoPrisma.ActionDeleteArgs;
    [key: string]: any;
}
export interface UpdateAction {
    action: mongoPrisma.ActionUpdateArgs;
    [key: string]: any;
}
export interface ReadAction {
    action: mongoPrisma.ActionFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateAction} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createAction(data: CreateAction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteAction} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteAction(data: DeleteAction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
    createdAt: Date;
    updatedAt: Date;
    _count: {
        Connection: number;
        Notification: number;
    };
    actionType: import("../prisma/generated/mongoClient").$Enums.ActionType;
    confTransaction: string[];
    status: boolean | null;
    isUserGenerated: boolean | null;
    isautomated: boolean | null;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadAction} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAction(data: ReadAction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateAction} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateAction(data: UpdateAction, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
