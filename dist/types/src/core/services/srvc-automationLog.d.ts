import { ActionSequenceRelation, PostgresPrismaTransaction } from "./index";
import { AutomationLog, Routine, Scene, Trigger, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcAutomationLogCreateType = AutomationLog & {
    Scene: Scene | null;
} & {
    Routine: Routine | null;
} & {
    Trigger: Trigger | null;
} & {
    ActionSequences: ActionSequenceRelation[];
};
export type srvcAutomationLogCreateManyType = srvcAutomationLogCreateType[] | null;
export type srvcAutomationLogUpdateType = AutomationLog & {
    Scene: Scene | null;
} & {
    Routine: Routine | null;
} & {
    Trigger: Trigger | null;
} & {
    ActionSequences: ActionSequenceRelation[];
};
export type srvcAutomationLogUpdateManyType = srvcAutomationLogUpdateType[];
export type srvcAutomationLogDeleteType = AutomationLog & {
    Scene: Scene | null;
} & {
    Routine: Routine | null;
} & {
    Trigger: Trigger | null;
} & {
    ActionSequences: ActionSequenceRelation[];
};
export type srvcAutomationLogDeleteManyType = srvcAutomationLogDeleteType[];
export type srvcAutomationLogReadByIdType = (AutomationLog & {
    Scene: Scene | null;
} & {
    Routine: Routine | null;
} & {
    Trigger: Trigger | null;
} & {
    ActionSequences: ActionSequenceRelation[];
}) | null;
export type srvcAutomationLogReadManyByIdType = srvcAutomationLogReadByIdType[];
export type srvcAutomationLogReadType = (AutomationLog & {
    Scene?: Scene | null;
} & {
    Routine?: Routine | null;
} & {
    Trigger?: Trigger | null;
} & {
    ActionSequences?: ActionSequenceRelation[];
}) | null;
export type srvcAutomationLogReadManyType = (AutomationLog & {
    Scene?: Scene | null;
} & {
    Routine?: Routine | null;
} & {
    Trigger?: Trigger | null;
} & {
    ActionSequences?: ActionSequenceRelation[];
})[];
export type srvcAutomationLogReadFirstorThrowType = AutomationLog & {
    Scene?: Scene | null;
} & {
    Routine?: Routine | null;
} & {
    Trigger?: Trigger | null;
} & {
    ActionSequences?: ActionSequenceRelation[];
};
export type srvcAutomationLogReadFirstType = srvcAutomationLogReadFirstorThrowType | null;
export declare function srvcAutomationLogCacheByObject(automationLogs: any): void;
/**
 * Creates an automationLog and an associated account in a database.
 *
 * @param {postgresPrisma.AutomationLogCreateArgs} query - An object containing automationLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created automationLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAutomationLogCreate(query: postgresPrisma.AutomationLogCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogCreateType>;
/**
 * Creates an automationLog and an associated account in a database.
 *
 * @param {postgresPrisma.AutomationLogCreateManyArgs} query - An object containing automationLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created automationLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAutomationLogCreateMany(query: postgresPrisma.AutomationLogCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogCreateManyType>;
/**
 * Deletes an automationLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AutomationLogDeleteArgs} query - An object containing information related to the automationLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted automationLog if successful.
 * @throws {Error} - If the automationLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcAutomationLogDelete(query: postgresPrisma.AutomationLogDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogDeleteType>;
/**
 * Deletes an automationLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AutomationLogDeleteManyArgs} query - An object containing information related to the automationLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted automationLog if successful.
 * @throws {Error} - If the automationLog or associated entities are not found or the operation is not valid.
 */
export declare function srvcAutomationLogDeleteMany(query: postgresPrisma.AutomationLogDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogDeleteManyType>;
/**
 * Finds and retrieves an automationLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.AutomationLogFindUniqueArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogRead(query: postgresPrisma.AutomationLogFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogReadType>;
/**
 * Finds and retrieves an automationLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogReadByIdType>;
/**
 * Finds and retrieves automationLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogReadManyByIdType>;
/**
 * Finds and retrieves first automationLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.AutomationLogFindFirstArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogReadFirst(query: postgresPrisma.AutomationLogFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogReadFirstType>;
/**
 * Finds and retrieves first automationLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.AutomationLogFindFirstOrThrowArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogReadFirstorThrow(query: postgresPrisma.AutomationLogFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogReadFirstorThrowType>;
/**
 * Finds and retrieves automationLogs from a database based on specified criteria.
 *
 * @param {postgresPrisma.AutomationLogFindManyArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAutomationLogReadMany(query: postgresPrisma.AutomationLogFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogReadManyType>;
/**
 * Updates a automationLog in a database based on the provided data.
 *
 * @param {postgresPrisma.AutomationLogUpdateArgs} query - An object containing information for updating the automationLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated automationLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAutomationLogUpdate(query: postgresPrisma.AutomationLogUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogUpdateType>;
/**
 * Updates automationLogs in a database based on the provided data.
 *
 * @param {postgresPrisma.AutomationLogUpdateManyArgs} query - An object containing information for updating the automationLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated automationLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAutomationLogUpdateMany(query: postgresPrisma.AutomationLogUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAutomationLogUpdateManyType>;
