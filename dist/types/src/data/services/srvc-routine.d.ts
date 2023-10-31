import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateRoutine {
    routine: postgresPrisma.XOR<postgresPrisma.RoutineCreateInput, postgresPrisma.RoutineUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteRoutine {
    routine: postgresPrisma.RoutineDeleteArgs;
    schedule?: postgresPrisma.ScheduleDeleteArgs;
    [key: string]: any;
}
export interface UpdateRoutine {
    routine: postgresPrisma.RoutineUpdateArgs;
    [key: string]: any;
}
export interface ReadRoutine {
    routine: postgresPrisma.RoutineFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateRoutine} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createRoutine(data: CreateRoutine, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    sceneId: string;
    scheduleId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    segmentId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteRoutine} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteRoutine(data: DeleteRoutine, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    sceneId: string;
    scheduleId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    segmentId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadRoutine} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllRoutine(data: ReadRoutine, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    sceneId: string;
    scheduleId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    segmentId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateRoutine} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateRoutine(data: UpdateRoutine, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    sceneId: string;
    scheduleId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    segmentId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
