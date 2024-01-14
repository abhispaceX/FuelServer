import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an event and an associated account in a database.
 *
 * @param {postgresPrisma.EventCreateArgs} query - An object containing event and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created event.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcEventCreate(query: postgresPrisma.EventCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    EventType: {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequence: {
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
    };
    Condition: {
        id: string;
        ParameterId: string;
        rangeMin: number | null;
        rangeMax: number | null;
        isMet: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Triggers: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    DeviceId: string;
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an event and an associated account in a database.
 *
 * @param {postgresPrisma.EventCreateManyArgs} query - An object containing event and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created event.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcEventCreateMany(query: postgresPrisma.EventCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    EventType: {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequence: {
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
    };
    Condition: {
        id: string;
        ParameterId: string;
        rangeMin: number | null;
        rangeMax: number | null;
        isMet: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Triggers: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    DeviceId: string;
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an event, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.EventDeleteArgs} query - An object containing information related to the event to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted event if successful.
 * @throws {Error} - If the event or associated entities are not found or the operation is not valid.
 */
export declare function srvcEventDelete(query: postgresPrisma.EventDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    EventType: {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequence: {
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
    };
    Condition: {
        id: string;
        ParameterId: string;
        rangeMin: number | null;
        rangeMax: number | null;
        isMet: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Triggers: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    DeviceId: string;
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an event, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.EventDeleteManyArgs} query - An object containing information related to the event to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted event if successful.
 * @throws {Error} - If the event or associated entities are not found or the operation is not valid.
 */
export declare function srvcEventDeleteMany(query: postgresPrisma.EventDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    EventType: {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequence: {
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
    };
    Condition: {
        id: string;
        ParameterId: string;
        rangeMin: number | null;
        rangeMax: number | null;
        isMet: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Triggers: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    DeviceId: string;
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an event from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventFindUniqueArgs} query - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventRead(query: postgresPrisma.EventFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    DeviceId: string;
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an event from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves events from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first event from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventFindFirstArgs} query - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventReadFirst(query: postgresPrisma.EventFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    DeviceId: string;
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first event from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.EventFindFirstOrThrowArgs} query - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventReadFirstorThrow(query: postgresPrisma.EventFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    DeviceId: string;
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves events from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventFindManyArgs} query - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventReadMany(query: postgresPrisma.EventFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    DeviceId: string;
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a event in a database based on the provided data.
 *
 * @param {postgresPrisma.EventUpdateArgs} query - An object containing information for updating the event.
 * @returns {Promise<Object>} - A Promise that resolves to the updated event if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcEventUpdate(query: postgresPrisma.EventUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    EventType: {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequence: {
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
    };
    Condition: {
        id: string;
        ParameterId: string;
        rangeMin: number | null;
        rangeMax: number | null;
        isMet: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Triggers: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    DeviceId: string;
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates events in a database based on the provided data.
 *
 * @param {postgresPrisma.EventUpdateManyArgs} query - An object containing information for updating the event.
 * @returns {Promise<Object>} - A Promise that resolves to the updated event if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcEventUpdateMany(query: postgresPrisma.EventUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    EventType: {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    };
    ActionSequence: {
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
    };
    Condition: {
        id: string;
        ParameterId: string;
        rangeMin: number | null;
        rangeMax: number | null;
        isMet: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Triggers: {
        id: string;
        name: string;
        eventId: string;
        projectId: string | null;
        operatingUnitId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    DeviceId: string;
    conditionId: string | null;
    actionSequenceId: string;
    eventTypeId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
