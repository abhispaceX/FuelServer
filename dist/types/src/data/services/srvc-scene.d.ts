import { ActionSequenceRelation, PostgresPrismaTransaction, SegmentRelation } from "./index";
import { AutomationLog, Routine, Scene, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcSceneCreateType = Scene & {
    Segment: SegmentRelation;
} & {
    ActionSequences: ActionSequenceRelation[];
} & {
    AutomationLogs: AutomationLog[];
} & {
    Routines: Routine[];
};
export type srvcSceneCreateManyType = srvcSceneCreateType[] | null;
export type srvcSceneUpdateType = Scene & {
    Segment: SegmentRelation;
} & {
    ActionSequences: ActionSequenceRelation[];
} & {
    AutomationLogs: AutomationLog[];
} & {
    Routines: Routine[];
};
export type srvcSceneUpdateManyType = srvcSceneUpdateType[];
export type srvcSceneDeleteType = Scene & {
    Segment: SegmentRelation;
} & {
    ActionSequences: ActionSequenceRelation[];
} & {
    AutomationLogs: AutomationLog[];
} & {
    Routines: Routine[];
};
export type srvcSceneDeleteManyType = srvcSceneDeleteType[];
export type srvcSceneReadByIdType = (Scene & {
    Segment: SegmentRelation;
} & {
    ActionSequences: ActionSequenceRelation[];
} & {
    AutomationLogs: AutomationLog[];
} & {
    Routines: Routine[];
}) | null;
export type srvcSceneReadManyByIdType = srvcSceneReadByIdType[];
export type srvcSceneReadType = (Scene & {
    Segment?: SegmentRelation;
} & {
    ActionSequences?: ActionSequenceRelation[];
} & {
    AutomationLogs?: AutomationLog[];
} & {
    Routines?: Routine[];
}) | null;
export type srvcSceneReadManyType = (Scene & {
    Segment?: SegmentRelation;
} & {
    ActionSequences?: ActionSequenceRelation[];
} & {
    AutomationLogs?: AutomationLog[];
} & {
    Routines?: Routine[];
})[];
export type srvcSceneReadFirstorThrowType = Scene & {
    Segment?: SegmentRelation;
} & {
    ActionSequences?: ActionSequenceRelation[];
} & {
    AutomationLogs?: AutomationLog[];
} & {
    Routines?: Routine[];
};
export type srvcSceneReadFirstType = srvcSceneReadFirstorThrowType | null;
export declare function srvcSceneCacheByObject(scenes: any[]): void;
/**
 * Creates an scene and an associated account in a database.
 *
 * @param {postgresPrisma.SceneCreateArgs} query - An object containing scene and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created scene.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSceneCreate(query: postgresPrisma.SceneCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneCreateType>;
/**
 * Creates an scene and an associated account in a database.
 *
 * @param {postgresPrisma.SceneCreateManyArgs} query - An object containing scene and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created scene.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSceneCreateMany(query: postgresPrisma.SceneCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneCreateManyType>;
/**
 * Deletes an scene, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SceneDeleteArgs} query - An object containing information related to the scene to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted scene if successful.
 * @throws {Error} - If the scene or associated entities are not found or the operation is not valid.
 */
export declare function srvcSceneDelete(query: postgresPrisma.SceneDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneDeleteType>;
/**
 * Deletes an scene, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SceneDeleteManyArgs} query - An object containing information related to the scene to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted scene if successful.
 * @throws {Error} - If the scene or associated entities are not found or the operation is not valid.
 */
export declare function srvcSceneDeleteMany(query: postgresPrisma.SceneDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneDeleteManyType>;
/**
 * Finds and retrieves an scene from a database based on specified criteria.
 *
 * @param {postgresPrisma.SceneFindUniqueArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneRead(query: postgresPrisma.SceneFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneReadType>;
/**
 * Finds and retrieves an scene from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneReadByIdType>;
/**
 * Finds and retrieves scenes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneReadManyByIdType>;
/**
 * Finds and retrieves first scene from a database based on specified criteria.
 *
 * @param {postgresPrisma.SceneFindFirstArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneReadFirst(query: postgresPrisma.SceneFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneReadFirstType>;
/**
 * Finds and retrieves first scene from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SceneFindFirstOrThrowArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneReadFirstorThrow(query: postgresPrisma.SceneFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneReadFirstorThrowType>;
/**
 * Finds and retrieves scenes from a database based on specified criteria.
 *
 * @param {postgresPrisma.SceneFindManyArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSceneReadMany(query: postgresPrisma.SceneFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneReadManyType>;
/**
 * Updates a scene in a database based on the provided data.
 *
 * @param {postgresPrisma.SceneUpdateArgs} query - An object containing information for updating the scene.
 * @returns {Promise<Object>} - A Promise that resolves to the updated scene if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSceneUpdate(query: postgresPrisma.SceneUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneUpdateType>;
/**
 * Updates scenes in a database based on the provided data.
 *
 * @param {postgresPrisma.SceneUpdateManyArgs} query - An object containing information for updating the scene.
 * @returns {Promise<Object>} - A Promise that resolves to the updated scene if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSceneUpdateMany(query: postgresPrisma.SceneUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSceneUpdateManyType>;
