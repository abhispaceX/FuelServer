import { ActionSequenceRelation, PostgresPrismaTransaction } from "./index";
import { Cycle, Routine, Schedule, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcScheduleCreateType = Schedule & {
    Cycle: Cycle;
} & {
    Routines: Routine[];
} & {
    ActionSequences: ActionSequenceRelation[];
};
export type srvcScheduleCreateManyType = srvcScheduleCreateType[] | null;
export type srvcScheduleUpdateType = Schedule & {
    Cycle: Cycle;
} & {
    Routines: Routine[];
} & {
    ActionSequences: ActionSequenceRelation[];
};
export type srvcScheduleUpdateManyType = srvcScheduleUpdateType[];
export type srvcScheduleDeleteType = Schedule & {
    Cycle: Cycle;
} & {
    Routines: Routine[];
} & {
    ActionSequences: ActionSequenceRelation[];
};
export type srvcScheduleDeleteManyType = srvcScheduleDeleteType[];
export type srvcScheduleReadByIdType = (Schedule & {
    Cycle: Cycle;
} & {
    Routines: Routine[];
} & {
    ActionSequences: ActionSequenceRelation[];
}) | null;
export type srvcScheduleReadManyByIdType = srvcScheduleReadByIdType[];
export type srvcScheduleReadType = (Schedule & {
    Cycle?: Cycle;
} & {
    Routines?: Routine[];
} & {
    ActionSequences?: ActionSequenceRelation[];
}) | null;
export type srvcScheduleReadManyType = (Schedule & {
    Cycle?: Cycle;
} & {
    Routines?: Routine[];
} & {
    ActionSequences?: ActionSequenceRelation[];
})[];
export type srvcScheduleReadFirstorThrowType = Schedule & {
    Cycle?: Cycle;
} & {
    Routines?: Routine[];
} & {
    ActionSequences?: ActionSequenceRelation[];
};
export type srvcScheduleReadFirstType = srvcScheduleReadFirstorThrowType | null;
export declare function srvcScheduleCacheByObject(schedules: any[]): void;
/**
 * Creates an schedule and an associated account in a database.
 *
 * @param {postgresPrisma.ScheduleCreateArgs} query - An object containing schedule and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created schedule.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcScheduleCreate(query: postgresPrisma.ScheduleCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleCreateType>;
/**
 * Creates an schedule and an associated account in a database.
 *
 * @param {postgresPrisma.ScheduleCreateManyArgs} query - An object containing schedule and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created schedule.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcScheduleCreateMany(query: postgresPrisma.ScheduleCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleCreateManyType>;
/**
 * Deletes an schedule, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ScheduleDeleteArgs} query - An object containing information related to the schedule to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted schedule if successful.
 * @throws {Error} - If the schedule or associated entities are not found or the operation is not valid.
 */
export declare function srvcScheduleDelete(query: postgresPrisma.ScheduleDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleDeleteType>;
/**
 * Deletes an schedule, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ScheduleDeleteManyArgs} query - An object containing information related to the schedule to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted schedule if successful.
 * @throws {Error} - If the schedule or associated entities are not found or the operation is not valid.
 */
export declare function srvcScheduleDeleteMany(query: postgresPrisma.ScheduleDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleDeleteManyType>;
/**
 * Finds and retrieves an schedule from a database based on specified criteria.
 *
 * @param {postgresPrisma.ScheduleFindUniqueArgs} query - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcScheduleRead(query: postgresPrisma.ScheduleFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleReadType>;
/**
 * Finds and retrieves an schedule from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcScheduleReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleReadByIdType>;
/**
 * Finds and retrieves schedules from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcScheduleReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleReadManyByIdType>;
/**
 * Finds and retrieves first schedule from a database based on specified criteria.
 *
 * @param {postgresPrisma.ScheduleFindFirstArgs} query - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcScheduleReadFirst(query: postgresPrisma.ScheduleFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleReadFirstType>;
/**
 * Finds and retrieves first schedule from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ScheduleFindFirstOrThrowArgs} query - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcScheduleReadFirstorThrow(query: postgresPrisma.ScheduleFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleReadFirstorThrowType>;
/**
 * Finds and retrieves schedules from a database based on specified criteria.
 *
 * @param {postgresPrisma.ScheduleFindManyArgs} query - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcScheduleReadMany(query: postgresPrisma.ScheduleFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleReadManyType>;
/**
 * Updates a schedule in a database based on the provided data.
 *
 * @param {postgresPrisma.ScheduleUpdateArgs} query - An object containing information for updating the schedule.
 * @returns {Promise<Object>} - A Promise that resolves to the updated schedule if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcScheduleUpdate(query: postgresPrisma.ScheduleUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleUpdateType>;
/**
 * Updates schedules in a database based on the provided data.
 *
 * @param {postgresPrisma.ScheduleUpdateManyArgs} query - An object containing information for updating the schedule.
 * @returns {Promise<Object>} - A Promise that resolves to the updated schedule if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcScheduleUpdateMany(query: postgresPrisma.ScheduleUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcScheduleUpdateManyType>;
