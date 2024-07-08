import { ActionSequenceRelation, SpaceRelation, PostgresPrismaTransaction } from "./index";
import { AutomationLog, Event, Trigger, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcTriggerCreateType = Trigger & {
    Event: Event;
} & {
    Space: SpaceRelation | null;
} & {
    AutomationLogs: AutomationLog[];
} & {
    ActionSequences: ActionSequenceRelation[];
};
export type srvcTriggerCreateManyType = srvcTriggerCreateType[] | null;
export type srvcTriggerUpdateType = Trigger & {
    Event: Event;
} & {
    Space: SpaceRelation | null;
} & {
    AutomationLogs: AutomationLog[];
} & {
    ActionSequences: ActionSequenceRelation[];
};
export type srvcTriggerUpdateManyType = srvcTriggerUpdateType[];
export type srvcTriggerDeleteType = Trigger & {
    Event: Event;
} & {
    Space: SpaceRelation | null;
} & {
    AutomationLogs: AutomationLog[];
} & {
    ActionSequences: ActionSequenceRelation[];
};
export type srvcTriggerDeleteManyType = srvcTriggerDeleteType[];
export type srvcTriggerReadByIdType = (Trigger & {
    Event: Event;
} & {
    Space: SpaceRelation | null;
} & {
    AutomationLogs: AutomationLog[];
} & {
    ActionSequences: ActionSequenceRelation[];
}) | null;
export type srvcTriggerReadManyByIdType = srvcTriggerReadByIdType[];
export type srvcTriggerReadType = (Trigger & {
    Event?: Event;
} & {
    Space?: SpaceRelation | null;
} & {
    AutomationLogs?: AutomationLog[];
} & {
    ActionSequences?: ActionSequenceRelation[];
}) | null;
export type srvcTriggerReadManyType = (Trigger & {
    Event?: Event;
} & {
    Space?: SpaceRelation | null;
} & {
    AutomationLogs?: AutomationLog[];
} & {
    ActionSequences?: ActionSequenceRelation[];
})[];
export type srvcTriggerReadFirstorThrowType = Trigger & {
    Event?: Event;
} & {
    Space?: SpaceRelation | null;
} & {
    AutomationLogs?: AutomationLog[];
} & {
    ActionSequences?: ActionSequenceRelation[];
};
export type srvcTriggerReadFirstType = srvcTriggerReadFirstorThrowType | null;
export declare function srvcTriggerCacheByObject(triggers: any[]): void;
/**
 * Creates an trigger and an associated account in a database.
 *
 * @param {postgresPrisma.TriggerCreateArgs} query - An object containing trigger and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created trigger.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcTriggerCreate(query: postgresPrisma.TriggerCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerCreateType>;
/**
 * Creates an trigger and an associated account in a database.
 *
 * @param {postgresPrisma.TriggerCreateManyArgs} query - An object containing trigger and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created trigger.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcTriggerCreateMany(query: postgresPrisma.TriggerCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerCreateManyType>;
/**
 * Deletes an trigger, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.TriggerDeleteArgs} query - An object containing information related to the trigger to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted trigger if successful.
 * @throws {Error} - If the trigger or associated entities are not found or the operation is not valid.
 */
export declare function srvcTriggerDelete(query: postgresPrisma.TriggerDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerDeleteType>;
/**
 * Deletes an trigger, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.TriggerDeleteManyArgs} query - An object containing information related to the trigger to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted trigger if successful.
 * @throws {Error} - If the trigger or associated entities are not found or the operation is not valid.
 */
export declare function srvcTriggerDeleteMany(query: postgresPrisma.TriggerDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerDeleteManyType>;
/**
 * Finds and retrieves an trigger from a database based on specified criteria.
 *
 * @param {postgresPrisma.TriggerFindUniqueArgs} query - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTriggerRead(query: postgresPrisma.TriggerFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerReadType>;
/**
 * Finds and retrieves an trigger from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTriggerReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerReadByIdType>;
/**
 * Finds and retrieves triggers from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTriggerReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerReadManyByIdType>;
/**
 * Finds and retrieves first trigger from a database based on specified criteria.
 *
 * @param {postgresPrisma.TriggerFindFirstArgs} query - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTriggerReadFirst(query: postgresPrisma.TriggerFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerReadFirstType>;
/**
 * Finds and retrieves first trigger from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.TriggerFindFirstOrThrowArgs} query - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTriggerReadFirstorThrow(query: postgresPrisma.TriggerFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerReadFirstorThrowType>;
/**
 * Finds and retrieves triggers from a database based on specified criteria.
 *
 * @param {postgresPrisma.TriggerFindManyArgs} query - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTriggerReadMany(query: postgresPrisma.TriggerFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerReadManyType>;
/**
 * Updates a trigger in a database based on the provided data.
 *
 * @param {postgresPrisma.TriggerUpdateArgs} query - An object containing information for updating the trigger.
 * @returns {Promise<Object>} - A Promise that resolves to the updated trigger if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcTriggerUpdate(query: postgresPrisma.TriggerUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerUpdateType>;
/**
 * Updates triggers in a database based on the provided data.
 *
 * @param {postgresPrisma.TriggerUpdateManyArgs} query - An object containing information for updating the trigger.
 * @returns {Promise<Object>} - A Promise that resolves to the updated trigger if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcTriggerUpdateMany(query: postgresPrisma.TriggerUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcTriggerUpdateManyType>;
