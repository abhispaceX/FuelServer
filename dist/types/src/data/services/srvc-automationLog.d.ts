import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an automationLog and an associated account in a database.
 *
 * @param {postgresPrisma.AutomationLogCreateArgs} query - An object containing automationLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created automationLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAutomationLogCreate(query: postgresPrisma.AutomationLogCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    } | null;
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
} & {
    id: string;
    fromDate: Date;
    toDate: Date | null;
    sceneId: string | null;
    routineId: string | null;
    triggerId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an automationLog and an associated account in a database.
 *
 * @param {postgresPrisma.AutomationLogCreateManyArgs} query - An object containing automationLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created automationLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAutomationLogCreateMany(query: postgresPrisma.AutomationLogCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    } | null;
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
} & {
    id: string;
    fromDate: Date;
    toDate: Date | null;
    sceneId: string | null;
    routineId: string | null;
    triggerId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an automationLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AutomationLogDeleteArgs} query - An object containing information related to the automationLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted automationLog if successful.
 * @throws {Error} - If the automationLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcAutomationLogDelete(query: postgresPrisma.AutomationLogDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    } | null;
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
} & {
    id: string;
    fromDate: Date;
    toDate: Date | null;
    sceneId: string | null;
    routineId: string | null;
    triggerId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an automationLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AutomationLogDeleteManyArgs} query - An object containing information related to the automationLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted automationLog if successful.
 * @throws {Error} - If the automationLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcAutomationLogDeleteMany(query: postgresPrisma.AutomationLogDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    } | null;
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
} & {
    id: string;
    fromDate: Date;
    toDate: Date | null;
    sceneId: string | null;
    routineId: string | null;
    triggerId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an automationLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.AutomationLogFindUniqueArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogRead(query: postgresPrisma.AutomationLogFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    fromDate: Date;
    toDate: Date | null;
    sceneId: string | null;
    routineId: string | null;
    triggerId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an automationLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves automationLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first automationLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.AutomationLogFindFirstArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogReadFirst(query: postgresPrisma.AutomationLogFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    fromDate: Date;
    toDate: Date | null;
    sceneId: string | null;
    routineId: string | null;
    triggerId: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first automationLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.AutomationLogFindFirstOrThrowArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogReadFirstorThrow(query: postgresPrisma.AutomationLogFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    fromDate: Date;
    toDate: Date | null;
    sceneId: string | null;
    routineId: string | null;
    triggerId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves automationLogs from a database based on specified criteria.
 *
 * @param {postgresPrisma.AutomationLogFindManyArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogReadMany(query: postgresPrisma.AutomationLogFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    fromDate: Date;
    toDate: Date | null;
    sceneId: string | null;
    routineId: string | null;
    triggerId: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a automationLog in a database based on the provided data.
 *
 * @param {postgresPrisma.AutomationLogUpdateArgs} query - An object containing information for updating the automationLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated automationLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAutomationLogUpdate(query: postgresPrisma.AutomationLogUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    } | null;
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
} & {
    id: string;
    fromDate: Date;
    toDate: Date | null;
    sceneId: string | null;
    routineId: string | null;
    triggerId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates automationLogs in a database based on the provided data.
 *
 * @param {postgresPrisma.AutomationLogUpdateManyArgs} query - An object containing information for updating the automationLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated automationLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAutomationLogUpdateMany(query: postgresPrisma.AutomationLogUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Scene: {
        id: string;
        projectId: string;
        segmentId: string;
        operatingUnitId: string;
        name: string;
        status: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
    } | null;
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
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
} & {
    id: string;
    fromDate: Date;
    toDate: Date | null;
    sceneId: string | null;
    routineId: string | null;
    triggerId: string | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
