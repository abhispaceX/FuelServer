import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an eventType and an associated account in a database.
 *
 * @param {postgresPrisma.EventTypeCreateArgs} query - An object containing eventType and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created eventType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcEventTypeCreate(query: postgresPrisma.EventTypeCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    name: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an eventType and an associated account in a database.
 *
 * @param {postgresPrisma.EventTypeCreateManyArgs} query - An object containing eventType and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created eventType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcEventTypeCreateMany(query: postgresPrisma.EventTypeCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    name: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an eventType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.EventTypeDeleteArgs} query - An object containing information related to the eventType to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted eventType if successful.
 * @throws {Error} - If the eventType or associated entities are not found or the operation is not valid.
 */
export declare function srvcEventTypeDelete(query: postgresPrisma.EventTypeDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    name: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an eventType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.EventTypeDeleteManyArgs} query - An object containing information related to the eventType to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted eventType if successful.
 * @throws {Error} - If the eventType or associated entities are not found or the operation is not valid.
 */
export declare function srvcEventTypeDeleteMany(query: postgresPrisma.EventTypeDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    name: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an eventType from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventTypeFindUniqueArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeRead(query: postgresPrisma.EventTypeFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an eventType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves eventTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first eventType from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventTypeFindFirstArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeReadFirst(query: postgresPrisma.EventTypeFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first eventType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.EventTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeReadFirstorThrow(query: postgresPrisma.EventTypeFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves eventTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventTypeFindManyArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeReadMany(query: postgresPrisma.EventTypeFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a eventType in a database based on the provided data.
 *
 * @param {postgresPrisma.EventTypeUpdateArgs} query - An object containing information for updating the eventType.
 * @returns {Promise<Object>} - A Promise that resolves to the updated eventType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcEventTypeUpdate(query: postgresPrisma.EventTypeUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    name: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates eventTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.EventTypeUpdateManyArgs} query - An object containing information for updating the eventType.
 * @returns {Promise<Object>} - A Promise that resolves to the updated eventType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcEventTypeUpdateMany(query: postgresPrisma.EventTypeUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    name: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
