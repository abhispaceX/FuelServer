import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateTrigger {
    trigger: postgresPrisma.XOR<postgresPrisma.TriggerCreateInput, postgresPrisma.TriggerUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteTrigger {
    trigger: postgresPrisma.TriggerDeleteArgs;
    event?: postgresPrisma.EventDeleteArgs;
    actionSequence?: postgresPrisma.ActionSequenceDeleteArgs;
    [key: string]: any;
}
export interface UpdateTrigger {
    trigger: postgresPrisma.TriggerUpdateArgs;
    [key: string]: any;
}
export interface ReadTrigger {
    trigger: postgresPrisma.TriggerFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateTrigger} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createTrigger(data: CreateTrigger, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    eventId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteTrigger} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteTrigger(data: DeleteTrigger, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    event: {
        id: string;
        device: string[];
        conditionId: string | null;
        actionSequenceId: string;
        eventTypeId: string;
        createdAt: Date;
        updatedAt: Date;
    };
    OperatingUnit: {
        operatingUnitId: string;
        projectId: string;
        name: string;
        operatingUnitTypeId: string | null;
        assets: string[];
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    AutomationLog: {
        id: string;
        fromDate: Date;
        toDate: Date | null;
        sceneId: string | null;
        routineId: string | null;
        triggerId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    ActionSequence: {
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
    }[];
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        ActionSequence: number;
        event: number;
        AutomationLog: number;
        OperatingUnit: number;
    };
    name: string;
    projectId: string | null;
    operatingUnitId: string | null;
    eventId: string;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadTrigger} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllTrigger(data: ReadTrigger, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    eventId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateTrigger} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateTrigger(data: UpdateTrigger, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    eventId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
