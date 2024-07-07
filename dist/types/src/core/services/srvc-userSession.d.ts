import { PostgresPrismaTransaction, UserRelation } from "./index";
import { UserSession, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcUserSessionCreateType = UserSession & {
    User: UserRelation;
};
export type srvcUserSessionCreateManyType = srvcUserSessionCreateType[] | null;
export type srvcUserSessionUpdateType = UserSession & {
    User: UserRelation;
};
export type srvcUserSessionUpdateManyType = srvcUserSessionUpdateType[];
export type srvcUserSessionDeleteType = UserSession & {
    User: UserRelation;
};
export type srvcUserSessionDeleteManyType = srvcUserSessionDeleteType[];
export type srvcUserSessionReadByIdType = (UserSession & {
    User: UserRelation;
}) | null;
export type srvcUserSessionReadManyByIdType = srvcUserSessionReadByIdType[];
export type srvcUserSessionReadType = (UserSession & {
    User?: UserRelation;
}) | null;
export type srvcUserSessionReadManyType = (UserSession & {
    User?: UserRelation;
})[];
export type srvcUserSessionReadFirstorThrowType = UserSession & {
    User?: UserRelation;
};
export type srvcUserSessionReadFirstType = srvcUserSessionReadFirstorThrowType | null;
export declare function srvcUserSessionCacheByObject(userSessions: any[]): void;
/**
 * Creates an userSession and an associated account in a database.
 *
 * @param {postgresPrisma.UserSessionCreateArgs} query - An object containing userSession and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created userSession.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcUserSessionCreate(query: postgresPrisma.UserSessionCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionCreateType>;
/**
 * Creates an userSession and an associated account in a database.
 *
 * @param {postgresPrisma.UserSessionCreateManyArgs} query - An object containing userSession and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created userSession.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcUserSessionCreateMany(query: postgresPrisma.UserSessionCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionCreateManyType>;
/**
 * Deletes an userSession, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.UserSessionDeleteArgs} query - An object containing information related to the userSession to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted userSession if successful.
 * @throws {Error} - If the userSession or associated entities are not found or the operation is not valid.
 */
export declare function srvcUserSessionDelete(query: postgresPrisma.UserSessionDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionDeleteType>;
/**
 * Deletes an userSession, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.UserSessionDeleteManyArgs} query - An object containing information related to the userSession to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted userSession if successful.
 * @throws {Error} - If the userSession or associated entities are not found or the operation is not valid.
 */
export declare function srvcUserSessionDeleteMany(query: postgresPrisma.UserSessionDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionDeleteManyType>;
/**
 * Finds and retrieves an userSession from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserSessionFindUniqueArgs} query - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserSessionRead(query: postgresPrisma.UserSessionFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionReadType>;
/**
 * Finds and retrieves an userSession from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserSessionReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionReadByIdType>;
/**
 * Finds and retrieves userSessions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserSessionReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionReadManyByIdType>;
/**
 * Finds and retrieves first userSession from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserSessionFindFirstArgs} query - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserSessionReadFirst(query: postgresPrisma.UserSessionFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionReadFirstType>;
/**
 * Finds and retrieves first userSession from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.UserSessionFindFirstOrThrowArgs} query - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserSessionReadFirstorThrow(query: postgresPrisma.UserSessionFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionReadFirstorThrowType>;
/**
 * Finds and retrieves userSessions from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserSessionFindManyArgs} query - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserSessionReadMany(query: postgresPrisma.UserSessionFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionReadManyType>;
/**
 * Updates a userSession in a database based on the provided data.
 *
 * @param {postgresPrisma.UserSessionUpdateArgs} query - An object containing information for updating the userSession.
 * @returns {Promise<Object>} - A Promise that resolves to the updated userSession if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcUserSessionUpdate(query: postgresPrisma.UserSessionUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionUpdateType>;
/**
 * Updates userSessions in a database based on the provided data.
 *
 * @param {postgresPrisma.UserSessionUpdateManyArgs} query - An object containing information for updating the userSession.
 * @returns {Promise<Object>} - A Promise that resolves to the updated userSession if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcUserSessionUpdateMany(query: postgresPrisma.UserSessionUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserSessionUpdateManyType>;
