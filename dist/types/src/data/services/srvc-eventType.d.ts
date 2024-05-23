import { PostgresPrismaTransaction } from "./index";
import { Event, EventType, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcEventTypeCreateType = EventType & {
    Events: Event[];
};
export type srvcEventTypeCreateManyType = srvcEventTypeCreateType[] | null;
export type srvcEventTypeUpdateType = EventType & {
    Events: Event[];
};
export type srvcEventTypeUpdateManyType = srvcEventTypeUpdateType[];
export type srvcEventTypeDeleteType = EventType & {
    Events: Event[];
};
export type srvcEventTypeDeleteManyType = srvcEventTypeDeleteType[];
export type srvcEventTypeReadByIdType = (EventType & {
    Events: Event[];
}) | null;
export type srvcEventTypeReadManyByIdType = srvcEventTypeReadByIdType[];
export type srvcEventTypeReadType = (EventType & {
    Events?: Event[];
}) | null;
export type srvcEventTypeReadManyType = (EventType & {
    Events?: Event[];
})[];
export type srvcEventTypeReadFirstorThrowType = EventType & {
    Events?: Event[];
};
export type srvcEventTypeReadFirstType = srvcEventTypeReadFirstorThrowType | null;
export declare function srvcEventTypeCacheByObject(eventTypes: any[]): void;
/**
 * Creates an eventType and an associated account in a database.
 *
 * @param {postgresPrisma.EventTypeCreateArgs} query - An object containing eventType and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created eventType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcEventTypeCreate(query: postgresPrisma.EventTypeCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeCreateType>;
/**
 * Creates an eventType and an associated account in a database.
 *
 * @param {postgresPrisma.EventTypeCreateManyArgs} query - An object containing eventType and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created eventType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcEventTypeCreateMany(query: postgresPrisma.EventTypeCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeCreateManyType>;
/**
 * Deletes an eventType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.EventTypeDeleteArgs} query - An object containing information related to the eventType to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted eventType if successful.
 * @throws {Error} - If the eventType or associated entities are not found or the operation is not valid.
 */
export declare function srvcEventTypeDelete(query: postgresPrisma.EventTypeDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeDeleteType>;
/**
 * Deletes an eventType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.EventTypeDeleteManyArgs} query - An object containing information related to the eventType to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted eventType if successful.
 * @throws {Error} - If the eventType or associated entities are not found or the operation is not valid.
 */
export declare function srvcEventTypeDeleteMany(query: postgresPrisma.EventTypeDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeDeleteManyType>;
/**
 * Finds and retrieves an eventType from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventTypeFindUniqueArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeRead(query: postgresPrisma.EventTypeFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeReadType>;
/**
 * Finds and retrieves an eventType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeReadByIdType>;
/**
 * Finds and retrieves eventTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeReadManyByIdType>;
/**
 * Finds and retrieves first eventType from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventTypeFindFirstArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeReadFirst(query: postgresPrisma.EventTypeFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeReadFirstType>;
/**
 * Finds and retrieves first eventType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.EventTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeReadFirstorThrow(query: postgresPrisma.EventTypeFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeReadFirstorThrowType>;
/**
 * Finds and retrieves eventTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventTypeFindManyArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcEventTypeReadMany(query: postgresPrisma.EventTypeFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeReadManyType>;
/**
 * Updates a eventType in a database based on the provided data.
 *
 * @param {postgresPrisma.EventTypeUpdateArgs} query - An object containing information for updating the eventType.
 * @returns {Promise<Object>} - A Promise that resolves to the updated eventType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcEventTypeUpdate(query: postgresPrisma.EventTypeUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeUpdateType>;
/**
 * Updates eventTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.EventTypeUpdateManyArgs} query - An object containing information for updating the eventType.
 * @returns {Promise<Object>} - A Promise that resolves to the updated eventType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcEventTypeUpdateMany(query: postgresPrisma.EventTypeUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcEventTypeUpdateManyType>;
