import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateEvent {
    event: postgresPrisma.XOR<postgresPrisma.EventCreateInput, postgresPrisma.EventUncheckedCreateInput>;
    condition: postgresPrisma.XOR<postgresPrisma.ConditionCreateInput, postgresPrisma.ConditionUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteEvent {
    event: postgresPrisma.EventDeleteArgs;
    [key: string]: any;
}
export interface UpdateEvent {
    event: postgresPrisma.EventUpdateArgs;
    [key: string]: any;
}
export interface ReadEvent {
    event: postgresPrisma.EventFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateEvent} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createEvent(data: CreateEvent, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    device: string[];
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteEvent} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteEvent(data: DeleteEvent, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    device: string[];
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadEvent} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllEvent(data: ReadEvent, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    device: string[];
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateEvent} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateEvent(data: UpdateEvent, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    device: string[];
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
