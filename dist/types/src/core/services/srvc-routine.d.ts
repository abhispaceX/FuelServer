import { PostgresPrismaTransaction, SegmentRelation } from "./index";
import { AutomationLog, Routine, Scene, Schedule, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcRoutineCreateType = Routine & {
    Segment: SegmentRelation | null;
} & {
    Scene: Scene | null;
} & {
    Schedule: Schedule | null;
} & {
    AutomationLogs: AutomationLog[];
};
export type srvcRoutineCreateManyType = srvcRoutineCreateType[] | null;
export type srvcRoutineUpdateType = Routine & {
    Segment: SegmentRelation | null;
} & {
    Scene: Scene | null;
} & {
    Schedule: Schedule | null;
} & {
    AutomationLogs: AutomationLog[];
};
export type srvcRoutineUpdateManyType = srvcRoutineUpdateType[];
export type srvcRoutineDeleteType = Routine & {
    Segment: SegmentRelation | null;
} & {
    Scene: Scene | null;
} & {
    Schedule: Schedule | null;
} & {
    AutomationLogs: AutomationLog[];
};
export type srvcRoutineDeleteManyType = srvcRoutineDeleteType[];
export type srvcRoutineReadByIdType = (Routine & {
    Segment: SegmentRelation | null;
} & {
    Scene: Scene | null;
} & {
    Schedule: Schedule | null;
} & {
    AutomationLogs: AutomationLog[];
}) | null;
export type srvcRoutineReadManyByIdType = srvcRoutineReadByIdType[];
export type srvcRoutineReadType = (Routine & {
    Segment?: SegmentRelation | null;
} & {
    Scene?: Scene | null;
} & {
    Schedule?: Schedule | null;
} & {
    AutomationLogs?: AutomationLog[];
}) | null;
export type srvcRoutineReadManyType = (Routine & {
    Segment?: SegmentRelation | null;
} & {
    Scene?: Scene | null;
} & {
    Schedule?: Schedule | null;
} & {
    AutomationLogs?: AutomationLog[];
})[];
export type srvcRoutineReadFirstorThrowType = Routine & {
    Segment?: SegmentRelation | null;
} & {
    Scene?: Scene | null;
} & {
    Schedule?: Schedule | null;
} & {
    AutomationLogs?: AutomationLog[];
};
export type srvcRoutineReadFirstType = srvcRoutineReadFirstorThrowType | null;
export declare function srvcRoutineCacheByObject(routines: any[]): void;
/**
 * Creates an routine and an associated account in a database.
 *
 * @param {postgresPrisma.RoutineCreateArgs} query - An object containing routine and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created routine.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRoutineCreate(query: postgresPrisma.RoutineCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineCreateType>;
/**
 * Creates an routine and an associated account in a database.
 *
 * @param {postgresPrisma.RoutineCreateManyArgs} query - An object containing routine and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created routine.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRoutineCreateMany(query: postgresPrisma.RoutineCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineCreateManyType>;
/**
 * Deletes an routine, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.RoutineDeleteArgs} query - An object containing information related to the routine to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted routine if successful.
 * @throws {Error} - If the routine or associated entities are not found or the operation is not valid.
 */
export declare function srvcRoutineDelete(query: postgresPrisma.RoutineDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineDeleteType>;
/**
 * Deletes an routine, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.RoutineDeleteManyArgs} query - An object containing information related to the routine to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted routine if successful.
 * @throws {Error} - If the routine or associated entities are not found or the operation is not valid.
 */
export declare function srvcRoutineDeleteMany(query: postgresPrisma.RoutineDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineDeleteManyType>;
/**
 * Finds and retrieves an routine from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoutineFindUniqueArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineRead(query: postgresPrisma.RoutineFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineReadType>;
/**
 * Finds and retrieves an routine from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineReadByIdType>;
/**
 * Finds and retrieves routines from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineReadManyByIdType>;
/**
 * Finds and retrieves first routine from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoutineFindFirstArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineReadFirst(query: postgresPrisma.RoutineFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineReadFirstType>;
/**
 * Finds and retrieves first routine from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.RoutineFindFirstOrThrowArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineReadFirstorThrow(query: postgresPrisma.RoutineFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineReadFirstorThrowType>;
/**
 * Finds and retrieves routines from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoutineFindManyArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineReadMany(query: postgresPrisma.RoutineFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineReadManyType>;
/**
 * Updates a routine in a database based on the provided data.
 *
 * @param {postgresPrisma.RoutineUpdateArgs} query - An object containing information for updating the routine.
 * @returns {Promise<Object>} - A Promise that resolves to the updated routine if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRoutineUpdate(query: postgresPrisma.RoutineUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineUpdateType>;
/**
 * Updates routines in a database based on the provided data.
 *
 * @param {postgresPrisma.RoutineUpdateManyArgs} query - An object containing information for updating the routine.
 * @returns {Promise<Object>} - A Promise that resolves to the updated routine if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRoutineUpdateMany(query: postgresPrisma.RoutineUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcRoutineUpdateManyType>;
