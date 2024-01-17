import { MongoPrismaTransaction } from "./index";
import { Action, Device, Session, SessionConfig, Transaction, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type srvcSessionCreateType = Session & {
    SessionConfig: SessionConfig;
} & {
    Device: Device;
} & {
    ActiveAction: Action;
} & {
    Transactions: Transaction[];
};
export type srvcSessionCreateManyType = srvcSessionCreateType[];
export type srvcSessionUpdateType = Session & {
    SessionConfig: SessionConfig;
} & {
    Device: Device;
} & {
    ActiveAction: Action;
} & {
    Transactions: Transaction[];
};
export type srvcSessionUpdateManyType = srvcSessionUpdateType[];
export type srvcSessionDeleteType = Session & {
    SessionConfig: SessionConfig;
} & {
    Device: Device;
} & {
    ActiveAction: Action;
} & {
    Transactions: Transaction[];
};
export type srvcSessionDeleteManyType = srvcSessionDeleteType[];
export type srvcSessionReadByIdType = (Session & {
    SessionConfig: SessionConfig;
} & {
    Device: Device;
} & {
    ActiveAction: Action;
} & {
    Transactions: Transaction[];
}) | null;
export type srvcSessionReadManyByIdType = srvcSessionReadByIdType[];
export type srvcSessionReadType = (Session & {
    SessionConfig?: SessionConfig;
} & {
    Device?: Device;
} & {
    ActiveAction?: Action;
} & {
    Transactions?: Transaction[];
}) | null;
export type srvcSessionReadManyType = (Session & {
    SessionConfig?: SessionConfig;
} & {
    Device?: Device;
} & {
    ActiveAction?: Action;
} & {
    Transactions?: Transaction[];
})[];
export type srvcSessionReadFirstorThrowType = Session & {
    SessionConfig?: SessionConfig;
} & {
    Device?: Device;
} & {
    ActiveAction?: Action;
} & {
    Transactions?: Transaction[];
};
export type srvcSessionReadFirstType = srvcSessionReadFirstorThrowType | null;
export declare function srvcSessionCacheByObject(sessions: srvcSessionReadType[]): void;
/**
 * Creates an session and an associated account in a database.
 *
 * @param {mongoPrisma.SessionCreateArgs} query - An object containing session and account data.
 * @returns {Promise<srvcSessionCreateType>} - A Promise that resolves to the created session.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSessionCreate(query: mongoPrisma.SessionCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionCreateType>;
/**
 * Creates an session and an associated account in a database.
 *
 * @param {mongoPrisma.SessionCreateManyArgs} query - An object containing session and account data.
 * @returns {Promise<srvcSessionCreateManyType>} - A Promise that resolves to the created session.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSessionCreateMany(query: mongoPrisma.SessionCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionCreateManyType>;
/**
 * Deletes an session, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SessionDeleteArgs} query - An object containing information related to the session to be deleted.
 * @returns {Promise<srvcSessionDeleteType>} - A Promise that resolves to the deleted session if successful.
 * @throws {Error} - If the session or associated entities are not found or the operation is not valid.
 */
export declare function srvcSessionDelete(query: mongoPrisma.SessionDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionDeleteType>;
/**
 * Deletes an session, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SessionDeleteManyArgs} query - An object containing information related to the session to be deleted.
 * @returns {Promise<srvcSessionDeleteManyType>} - A Promise that resolves to the deleted session if successful.
 * @throws {Error} - If the session or associated entities are not found or the operation is not valid.
 */
export declare function srvcSessionDeleteMany(query: mongoPrisma.SessionDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionDeleteManyType>;
/**
 * Finds and retrieves an session from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionFindUniqueArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionRead(query: mongoPrisma.SessionFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionReadType>;
/**
 * Finds and retrieves an session from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadByIdType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionReadByIdType>;
/**
 * Finds and retrieves sessions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadManyByIdType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcSessionReadManyByIdType>;
/**
 * Finds and retrieves first session from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionFindFirstArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadFirstType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionReadFirst(query: mongoPrisma.SessionFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionReadFirstType>;
/**
 * Finds and retrieves first session from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.SessionFindFirstOrThrowArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadFirstorThrowType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionReadFirstorThrow(query: mongoPrisma.SessionFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionReadFirstorThrowType>;
/**
 * Finds and retrieves sessions from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionFindManyArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadManyType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionReadMany(query: mongoPrisma.SessionFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionReadManyType>;
/**
 * Updates a session in a database based on the provided data.
 *
 * @param {mongoPrisma.SessionUpdateArgs} query - An object containing information for updating the session.
 * @returns {Promise<srvcSessionUpdateType>} - A Promise that resolves to the updated session if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSessionUpdate(query: mongoPrisma.SessionUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionUpdateType>;
/**
 * Updates sessions in a database based on the provided data.
 *
 * @param {mongoPrisma.SessionUpdateManyArgs} query - An object containing information for updating the session.
 * @returns {Promise<srvcSessionUpdateManyType>} - A Promise that resolves to the updated session if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSessionUpdateMany(query: mongoPrisma.SessionUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcSessionUpdateManyType>;
