import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an condition and an associated account in a database.
 *
 * @param {postgresPrisma.ConditionCreateArgs} query - An object containing condition and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created condition.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcConditionCreate(query: postgresPrisma.ConditionCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    ParameterId: string;
    rangeMin: number | null;
    rangeMax: number | null;
    isMet: boolean | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an condition and an associated account in a database.
 *
 * @param {postgresPrisma.ConditionCreateManyArgs} query - An object containing condition and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created condition.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcConditionCreateMany(query: postgresPrisma.ConditionCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    ParameterId: string;
    rangeMin: number | null;
    rangeMax: number | null;
    isMet: boolean | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an condition, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ConditionDeleteArgs} query - An object containing information related to the condition to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted condition if successful.
 * @throws {Error} - If the condition or associated entities are not found or the operation is not valid.
 */
export declare function srvcConditionDelete(query: postgresPrisma.ConditionDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    ParameterId: string;
    rangeMin: number | null;
    rangeMax: number | null;
    isMet: boolean | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an condition, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ConditionDeleteManyArgs} query - An object containing information related to the condition to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted condition if successful.
 * @throws {Error} - If the condition or associated entities are not found or the operation is not valid.
 */
export declare function srvcConditionDeleteMany(query: postgresPrisma.ConditionDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    ParameterId: string;
    rangeMin: number | null;
    rangeMax: number | null;
    isMet: boolean | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an condition from a database based on specified criteria.
 *
 * @param {postgresPrisma.ConditionFindUniqueArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionRead(query: postgresPrisma.ConditionFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    ParameterId: string;
    rangeMin: number | null;
    rangeMax: number | null;
    isMet: boolean | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an condition from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves conditions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first condition from a database based on specified criteria.
 *
 * @param {postgresPrisma.ConditionFindFirstArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionReadFirst(query: postgresPrisma.ConditionFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    ParameterId: string;
    rangeMin: number | null;
    rangeMax: number | null;
    isMet: boolean | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first condition from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ConditionFindFirstOrThrowArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionReadFirstorThrow(query: postgresPrisma.ConditionFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    ParameterId: string;
    rangeMin: number | null;
    rangeMax: number | null;
    isMet: boolean | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves conditions from a database based on specified criteria.
 *
 * @param {postgresPrisma.ConditionFindManyArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConditionReadMany(query: postgresPrisma.ConditionFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    ParameterId: string;
    rangeMin: number | null;
    rangeMax: number | null;
    isMet: boolean | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a condition in a database based on the provided data.
 *
 * @param {postgresPrisma.ConditionUpdateArgs} query - An object containing information for updating the condition.
 * @returns {Promise<Object>} - A Promise that resolves to the updated condition if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcConditionUpdate(query: postgresPrisma.ConditionUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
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
    ParameterId: string;
    rangeMin: number | null;
    rangeMax: number | null;
    isMet: boolean | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates conditions in a database based on the provided data.
 *
 * @param {postgresPrisma.ConditionUpdateManyArgs} query - An object containing information for updating the condition.
 * @returns {Promise<Object>} - A Promise that resolves to the updated condition if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcConditionUpdateMany(query: postgresPrisma.ConditionUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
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
    ParameterId: string;
    rangeMin: number | null;
    rangeMax: number | null;
    isMet: boolean | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
