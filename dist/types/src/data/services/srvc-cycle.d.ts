import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an cycle and an associated account in a database.
 *
 * @param {postgresPrisma.CycleCreateArgs} query - An object containing cycle and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created cycle.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcCycleCreate(query: postgresPrisma.CycleCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Schedules: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    Occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an cycle and an associated account in a database.
 *
 * @param {postgresPrisma.CycleCreateManyArgs} query - An object containing cycle and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created cycle.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcCycleCreateMany(query: postgresPrisma.CycleCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Schedules: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    Occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an cycle, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.CycleDeleteArgs} query - An object containing information related to the cycle to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted cycle if successful.
 * @throws {Error} - If the cycle or associated entities are not found or the operation is not valid.
 */
export declare function srvcCycleDelete(query: postgresPrisma.CycleDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Schedules: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    Occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an cycle, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.CycleDeleteManyArgs} query - An object containing information related to the cycle to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted cycle if successful.
 * @throws {Error} - If the cycle or associated entities are not found or the operation is not valid.
 */
export declare function srvcCycleDeleteMany(query: postgresPrisma.CycleDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Schedules: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    Occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an cycle from a database based on specified criteria.
 *
 * @param {postgresPrisma.CycleFindUniqueArgs} query - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCycleRead(query: postgresPrisma.CycleFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    Occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an cycle from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCycleReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves cycles from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCycleReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first cycle from a database based on specified criteria.
 *
 * @param {postgresPrisma.CycleFindFirstArgs} query - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCycleReadFirst(query: postgresPrisma.CycleFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    Occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first cycle from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.CycleFindFirstOrThrowArgs} query - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCycleReadFirstorThrow(query: postgresPrisma.CycleFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    Occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves cycles from a database based on specified criteria.
 *
 * @param {postgresPrisma.CycleFindManyArgs} query - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCycleReadMany(query: postgresPrisma.CycleFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    Occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a cycle in a database based on the provided data.
 *
 * @param {postgresPrisma.CycleUpdateArgs} query - An object containing information for updating the cycle.
 * @returns {Promise<Object>} - A Promise that resolves to the updated cycle if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcCycleUpdate(query: postgresPrisma.CycleUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    Schedules: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    Occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates cycles in a database based on the provided data.
 *
 * @param {postgresPrisma.CycleUpdateManyArgs} query - An object containing information for updating the cycle.
 * @returns {Promise<Object>} - A Promise that resolves to the updated cycle if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcCycleUpdateMany(query: postgresPrisma.CycleUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    Schedules: {
        id: string;
        cycleId: string;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    Occurance: import("../prisma/generated/postgresClient").$Enums.CycleOccurance;
    createdAt: Date;
    updatedAt: Date;
})[]>;
