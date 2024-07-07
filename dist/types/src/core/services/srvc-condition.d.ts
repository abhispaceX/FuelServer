import { PostgresPrismaTransaction } from "./index";
import { Condition, Event, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type ConditionRelation = {
    id: string;
    ParameterId: string;
};
export declare const conditionInclude: {
    select: {
        id: boolean;
        ParameterId: boolean;
    };
};
export type srvcConditionCreateType = Condition & {
    Events: Event[];
};
export type srvcConditionCreateManyType = srvcConditionCreateType[] | null;
export type srvcConditionUpdateType = Condition & {
    Events: Event[];
};
export type srvcConditionUpdateManyType = srvcConditionUpdateType[];
export type srvcConditionDeleteType = Condition & {
    Events: Event[];
};
export type srvcConditionDeleteManyType = srvcConditionDeleteType[];
export type srvcConditionReadByIdType = (Condition & {
    Events: Event[];
}) | null;
export type srvcConditionReadManyByIdType = srvcConditionReadByIdType[];
export type srvcConditionReadType = (Condition & {
    Events?: Event[];
}) | null;
export type srvcConditionReadManyType = (Condition & {
    Events?: Event[];
})[];
export type srvcConditionReadFirstorThrowType = Condition & {
    Events?: Event[];
};
export type srvcConditionReadFirstType = srvcConditionReadFirstorThrowType | null;
export declare function srvcConditionCacheByObject(conditions: any[]): void;
/**
 * Creates an condition and an associated account in a database.
 *
 * @param {postgresPrisma.ConditionCreateArgs} query - An object containing condition and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created condition.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcConditionCreate(query: postgresPrisma.ConditionCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionCreateType>;
/**
 * Creates an condition and an associated account in a database.
 *
 * @param {postgresPrisma.ConditionCreateManyArgs} query - An object containing condition and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created condition.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcConditionCreateMany(query: postgresPrisma.ConditionCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionCreateManyType>;
/**
 * Deletes an condition, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ConditionDeleteArgs} query - An object containing information related to the condition to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted condition if successful.
 * @throws {Error} - If the condition or associated entities are not found or the operation is not valid.
 */
export declare function srvcConditionDelete(query: postgresPrisma.ConditionDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionDeleteType>;
/**
 * Deletes an condition, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ConditionDeleteManyArgs} query - An object containing information related to the condition to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted condition if successful.
 * @throws {Error} - If the condition or associated entities are not found or the operation is not valid.
 */
export declare function srvcConditionDeleteMany(query: postgresPrisma.ConditionDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionDeleteManyType>;
/**
 * Finds and retrieves an condition from a database based on specified criteria.
 *
 * @param {postgresPrisma.ConditionFindUniqueArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionRead(query: postgresPrisma.ConditionFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionReadType>;
/**
 * Finds and retrieves an condition from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionReadByIdType>;
/**
 * Finds and retrieves conditions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionReadManyByIdType>;
/**
 * Finds and retrieves first condition from a database based on specified criteria.
 *
 * @param {postgresPrisma.ConditionFindFirstArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionReadFirst(query: postgresPrisma.ConditionFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionReadFirstType>;
/**
 * Finds and retrieves first condition from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ConditionFindFirstOrThrowArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionReadFirstorThrow(query: postgresPrisma.ConditionFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionReadFirstorThrowType>;
/**
 * Finds and retrieves conditions from a database based on specified criteria.
 *
 * @param {postgresPrisma.ConditionFindManyArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionReadMany(query: postgresPrisma.ConditionFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionReadManyType>;
/**
 * Updates a condition in a database based on the provided data.
 *
 * @param {postgresPrisma.ConditionUpdateArgs} query - An object containing information for updating the condition.
 * @returns {Promise<Object>} - A Promise that resolves to the updated condition if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcConditionUpdate(query: postgresPrisma.ConditionUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionUpdateType>;
/**
 * Updates conditions in a database based on the provided data.
 *
 * @param {postgresPrisma.ConditionUpdateManyArgs} query - An object containing information for updating the condition.
 * @returns {Promise<Object>} - A Promise that resolves to the updated condition if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcConditionUpdateMany(query: postgresPrisma.ConditionUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcConditionUpdateManyType>;
