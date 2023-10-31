import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateScene {
    scene: postgresPrisma.XOR<postgresPrisma.SceneCreateInput, postgresPrisma.SceneUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteScene {
    scene: postgresPrisma.SceneDeleteArgs;
    actionSequence?: postgresPrisma.ActionSequenceDeleteArgs;
    [key: string]: any;
}
export interface UpdateScene {
    scene: postgresPrisma.SceneUpdateArgs;
    [key: string]: any;
}
export interface ReadScene {
    scene: postgresPrisma.SceneFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateScene} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createScene(data: CreateScene, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    projectId: string;
    segmentId: string;
    operatingUnitId: string;
    name: string;
    status: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteScene} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteScene(data: DeleteScene, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    Segment: {
        segmentId: string;
        operatingUnitId: string;
        projectId: string;
        name: string;
        segmentTypeId: string | null;
        asset: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    Routine: {
        id: string;
        name: string;
        sceneId: string;
        scheduleId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        segmentId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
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
    status: boolean;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        Segment: number;
        ActionSequence: number;
        AutomationLog: number;
        Routine: number;
    };
    name: string;
    projectId: string;
    operatingUnitId: string;
    segmentId: string;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadScene} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllScene(data: ReadScene, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    projectId: string;
    segmentId: string;
    operatingUnitId: string;
    name: string;
    status: boolean;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateScene} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateScene(data: UpdateScene, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    projectId: string;
    segmentId: string;
    operatingUnitId: string;
    name: string;
    status: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
