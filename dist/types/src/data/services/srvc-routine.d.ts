import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an routine and an associated account in a database.
 *
 * @param {postgresPrisma.RoutineCreateArgs} query - An object containing routine and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created routine.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRoutineCreate(query: postgresPrisma.RoutineCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    } | null;
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    };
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
 * Creates an routine and an associated account in a database.
 *
 * @param {postgresPrisma.RoutineCreateManyArgs} query - An object containing routine and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created routine.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcRoutineCreateMany(query: postgresPrisma.RoutineCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    } | null;
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    };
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
    name: string;
    sceneId: string;
    scheduleId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    segmentId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an routine, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.RoutineDeleteArgs} query - An object containing information related to the routine to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted routine if successful.
 * @throws {Error} - If the routine or associated entities are not found or the operation is not valid.
 */
export declare function srvcRoutineDelete(query: postgresPrisma.RoutineDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    } | null;
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    };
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
 * Deletes an routine, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.RoutineDeleteManyArgs} query - An object containing information related to the routine to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted routine if successful.
 * @throws {Error} - If the routine or associated entities are not found or the operation is not valid.
 */
export declare function srvcRoutineDeleteMany(query: postgresPrisma.RoutineDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    } | null;
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    };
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
    name: string;
    sceneId: string;
    scheduleId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    segmentId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an routine from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoutineFindUniqueArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineRead(query: postgresPrisma.RoutineFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    name: string;
    sceneId: string;
    scheduleId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    segmentId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an routine from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves routines from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first routine from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoutineFindFirstArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineReadFirst(query: postgresPrisma.RoutineFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    name: string;
    sceneId: string;
    scheduleId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    segmentId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first routine from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.RoutineFindFirstOrThrowArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineReadFirstorThrow(query: postgresPrisma.RoutineFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
 * Finds and retrieves routines from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoutineFindManyArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcRoutineReadMany(query: postgresPrisma.RoutineFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
 * Updates a routine in a database based on the provided data.
 *
 * @param {postgresPrisma.RoutineUpdateArgs} query - An object containing information for updating the routine.
 * @returns {Promise<Object>} - A Promise that resolves to the updated routine if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRoutineUpdate(query: postgresPrisma.RoutineUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    } | null;
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    };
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
 * Updates routines in a database based on the provided data.
 *
 * @param {postgresPrisma.RoutineUpdateManyArgs} query - An object containing information for updating the routine.
 * @returns {Promise<Object>} - A Promise that resolves to the updated routine if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcRoutineUpdateMany(query: postgresPrisma.RoutineUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    } | null;
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    };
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
    name: string;
    sceneId: string;
    scheduleId: string;
    projectId: string | null;
    operatingUnitId: string | null;
    segmentId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
