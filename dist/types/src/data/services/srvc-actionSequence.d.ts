import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an actionSequence and an associated account in a database.
 *
 * @param {postgresPrisma.ActionSequenceCreateArgs} query - An object containing actionSequence and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created actionSequence.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActionSequenceCreate(query: postgresPrisma.ActionSequenceCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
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
    } | null;
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Events: {
        id: string;
        DeviceId: string;
        conditionId: string | null;
        actionSequenceId: string;
        eventTypeId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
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
}>;
/**
 * Creates an actionSequence and an associated account in a database.
 *
 * @param {postgresPrisma.ActionSequenceCreateManyArgs} query - An object containing actionSequence and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created actionSequence.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcActionSequenceCreateMany(query: postgresPrisma.ActionSequenceCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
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
    } | null;
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Events: {
        id: string;
        DeviceId: string;
        conditionId: string | null;
        actionSequenceId: string;
        eventTypeId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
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
})[]>;
/**
 * Deletes an actionSequence, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ActionSequenceDeleteArgs} query - An object containing information related to the actionSequence to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted actionSequence if successful.
 * @throws {Error} - If the actionSequence or associated entities are not found or the operation is not valid.
 */
export declare function srvcActionSequenceDelete(query: postgresPrisma.ActionSequenceDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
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
    } | null;
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Events: {
        id: string;
        DeviceId: string;
        conditionId: string | null;
        actionSequenceId: string;
        eventTypeId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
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
}>;
/**
 * Deletes an actionSequence, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ActionSequenceDeleteManyArgs} query - An object containing information related to the actionSequence to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted actionSequence if successful.
 * @throws {Error} - If the actionSequence or associated entities are not found or the operation is not valid.
 */
export declare function srvcActionSequenceDeleteMany(query: postgresPrisma.ActionSequenceDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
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
    } | null;
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Events: {
        id: string;
        DeviceId: string;
        conditionId: string | null;
        actionSequenceId: string;
        eventTypeId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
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
})[]>;
/**
 * Finds and retrieves an actionSequence from a database based on specified criteria.
 *
 * @param {postgresPrisma.ActionSequenceFindUniqueArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionSequenceRead(query: postgresPrisma.ActionSequenceFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
} | null>;
/**
 * Finds and retrieves an actionSequence from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionSequenceReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves actionSequences from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionSequenceReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first actionSequence from a database based on specified criteria.
 *
 * @param {postgresPrisma.ActionSequenceFindFirstArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionSequenceReadFirst(query: postgresPrisma.ActionSequenceFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
} | null>;
/**
 * Finds and retrieves first actionSequence from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ActionSequenceFindFirstOrThrowArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionSequenceReadFirstorThrow(query: postgresPrisma.ActionSequenceFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
}>;
/**
 * Finds and retrieves actionSequences from a database based on specified criteria.
 *
 * @param {postgresPrisma.ActionSequenceFindManyArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcActionSequenceReadMany(query: postgresPrisma.ActionSequenceFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
}[]>;
/**
 * Updates a actionSequence in a database based on the provided data.
 *
 * @param {postgresPrisma.ActionSequenceUpdateArgs} query - An object containing information for updating the actionSequence.
 * @returns {Promise<Object>} - A Promise that resolves to the updated actionSequence if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActionSequenceUpdate(query: postgresPrisma.ActionSequenceUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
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
    } | null;
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Events: {
        id: string;
        DeviceId: string;
        conditionId: string | null;
        actionSequenceId: string;
        eventTypeId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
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
}>;
/**
 * Updates actionSequences in a database based on the provided data.
 *
 * @param {postgresPrisma.ActionSequenceUpdateManyArgs} query - An object containing information for updating the actionSequence.
 * @returns {Promise<Object>} - A Promise that resolves to the updated actionSequence if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcActionSequenceUpdateMany(query: postgresPrisma.ActionSequenceUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    Trigger: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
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
    } | null;
    Schedule: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Events: {
        id: string;
        DeviceId: string;
        conditionId: string | null;
        actionSequenceId: string;
        eventTypeId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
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
})[]>;
