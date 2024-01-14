import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an scene and an associated account in a database.
 *
 * @param {postgresPrisma.SceneCreateArgs} query - An object containing scene and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created scene.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSceneCreate(query: postgresPrisma.SceneCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Segment: {
        id: string;
        operatingUnitId: string;
        projectId: string;
        name: string;
        segmentTypeId: string | null;
        DeviceIds: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequences: {
        id: string;
        ActionId: string;
        time: Date;
        order: number;
        sceneId: string | null;
        triggerId: string | null;
        automationLogId: string | null;
        scheduleId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Routines: {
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
    AutomationLogs: {
        id: string;
        fromDate: Date;
        toDate: Date | null;
        sceneId: string | null;
        routineId: string | null;
        triggerId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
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
 * Creates an scene and an associated account in a database.
 *
 * @param {postgresPrisma.SceneCreateManyArgs} query - An object containing scene and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created scene.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSceneCreateMany(query: postgresPrisma.SceneCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Segment: {
        id: string;
        operatingUnitId: string;
        projectId: string;
        name: string;
        segmentTypeId: string | null;
        DeviceIds: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequences: {
        id: string;
        ActionId: string;
        time: Date;
        order: number;
        sceneId: string | null;
        triggerId: string | null;
        automationLogId: string | null;
        scheduleId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Routines: {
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
    AutomationLogs: {
        id: string;
        fromDate: Date;
        toDate: Date | null;
        sceneId: string | null;
        routineId: string | null;
        triggerId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    projectId: string;
    segmentId: string;
    operatingUnitId: string;
    name: string;
    status: boolean;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an scene, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SceneDeleteArgs} query - An object containing information related to the scene to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted scene if successful.
 * @throws {Error} - If the scene or associated entities are not found or the operation is not valid.
 */
export declare function srvcSceneDelete(query: postgresPrisma.SceneDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Segment: {
        id: string;
        operatingUnitId: string;
        projectId: string;
        name: string;
        segmentTypeId: string | null;
        DeviceIds: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequences: {
        id: string;
        ActionId: string;
        time: Date;
        order: number;
        sceneId: string | null;
        triggerId: string | null;
        automationLogId: string | null;
        scheduleId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Routines: {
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
    AutomationLogs: {
        id: string;
        fromDate: Date;
        toDate: Date | null;
        sceneId: string | null;
        routineId: string | null;
        triggerId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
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
 * Deletes an scene, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SceneDeleteManyArgs} query - An object containing information related to the scene to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted scene if successful.
 * @throws {Error} - If the scene or associated entities are not found or the operation is not valid.
 */
export declare function srvcSceneDeleteMany(query: postgresPrisma.SceneDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Segment: {
        id: string;
        operatingUnitId: string;
        projectId: string;
        name: string;
        segmentTypeId: string | null;
        DeviceIds: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequences: {
        id: string;
        ActionId: string;
        time: Date;
        order: number;
        sceneId: string | null;
        triggerId: string | null;
        automationLogId: string | null;
        scheduleId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Routines: {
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
    AutomationLogs: {
        id: string;
        fromDate: Date;
        toDate: Date | null;
        sceneId: string | null;
        routineId: string | null;
        triggerId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    projectId: string;
    segmentId: string;
    operatingUnitId: string;
    name: string;
    status: boolean;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an scene from a database based on specified criteria.
 *
 * @param {postgresPrisma.SceneFindUniqueArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneRead(query: postgresPrisma.SceneFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    projectId: string;
    segmentId: string;
    operatingUnitId: string;
    name: string;
    status: boolean;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an scene from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves scenes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first scene from a database based on specified criteria.
 *
 * @param {postgresPrisma.SceneFindFirstArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneReadFirst(query: postgresPrisma.SceneFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    projectId: string;
    segmentId: string;
    operatingUnitId: string;
    name: string;
    status: boolean;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first scene from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SceneFindFirstOrThrowArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneReadFirstorThrow(query: postgresPrisma.SceneFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
 * Finds and retrieves scenes from a database based on specified criteria.
 *
 * @param {postgresPrisma.SceneFindManyArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneReadMany(query: postgresPrisma.SceneFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
 * Updates a scene in a database based on the provided data.
 *
 * @param {postgresPrisma.SceneUpdateArgs} query - An object containing information for updating the scene.
 * @returns {Promise<Object>} - A Promise that resolves to the updated scene if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSceneUpdate(query: postgresPrisma.SceneUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Segment: {
        id: string;
        operatingUnitId: string;
        projectId: string;
        name: string;
        segmentTypeId: string | null;
        DeviceIds: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequences: {
        id: string;
        ActionId: string;
        time: Date;
        order: number;
        sceneId: string | null;
        triggerId: string | null;
        automationLogId: string | null;
        scheduleId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Routines: {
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
    AutomationLogs: {
        id: string;
        fromDate: Date;
        toDate: Date | null;
        sceneId: string | null;
        routineId: string | null;
        triggerId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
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
 * Updates scenes in a database based on the provided data.
 *
 * @param {postgresPrisma.SceneUpdateManyArgs} query - An object containing information for updating the scene.
 * @returns {Promise<Object>} - A Promise that resolves to the updated scene if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSceneUpdateMany(query: postgresPrisma.SceneUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Segment: {
        id: string;
        operatingUnitId: string;
        projectId: string;
        name: string;
        segmentTypeId: string | null;
        DeviceIds: string[];
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequences: {
        id: string;
        ActionId: string;
        time: Date;
        order: number;
        sceneId: string | null;
        triggerId: string | null;
        automationLogId: string | null;
        scheduleId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Routines: {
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
    AutomationLogs: {
        id: string;
        fromDate: Date;
        toDate: Date | null;
        sceneId: string | null;
        routineId: string | null;
        triggerId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    projectId: string;
    segmentId: string;
    operatingUnitId: string;
    name: string;
    status: boolean;
    createdAt: Date;
    updatedAt: Date;
})[]>;
