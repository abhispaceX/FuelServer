import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface CreateActionSequence {
    actionSequence: postgresPrisma.XOR<postgresPrisma.ActionSequenceCreateInput, postgresPrisma.ActionSequenceUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteActionSequence {
    actionSequence: postgresPrisma.ActionSequenceDeleteArgs;
    [key: string]: any;
}
export interface UpdateActionSequence {
    actionSequence: postgresPrisma.ActionSequenceUpdateArgs;
    [key: string]: any;
}
export interface ReadActionSequence {
    actionSequence: postgresPrisma.ActionSequenceFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateActionSequence} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createActionSequence(data: CreateActionSequence, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    action: string;
    time: Date;
    order: number;
    sceneId: string | null;
    triggerId: string | null;
    automationLogId: string | null;
    scheduleId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteActionSequence} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteActionSequence(data: DeleteActionSequence, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    action: string;
    time: Date;
    order: number;
    sceneId: string | null;
    triggerId: string | null;
    automationLogId: string | null;
    scheduleId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadActionSequence} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 * event,scene,trigger,automationLog
 */
export declare function readAllActionSequence(data: ReadActionSequence, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    action: string;
    time: Date;
    order: number;
    sceneId: string | null;
    triggerId: string | null;
    automationLogId: string | null;
    scheduleId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateActionSequence} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateActionSequence(data: UpdateActionSequence, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    action: string;
    time: Date;
    order: number;
    sceneId: string | null;
    triggerId: string | null;
    automationLogId: string | null;
    scheduleId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
