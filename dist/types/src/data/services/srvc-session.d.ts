import { PostgresPrismaTransaction } from "./index";
import { Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
/**
 * Creates an session and an associated account in a database.
 *
 * @param {postgresPrisma.SessionCreateArgs} query - An object containing session and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created session.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSessionCreate(query: postgresPrisma.SessionCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    User: {
        id: string;
        SilhouetteId: string | null;
        firstName: string;
        lastName: string;
        dob: Date | null;
        occupation: import("../prisma/generated/postgresClient").$Enums.Occupation | null;
        profileStatus: boolean | null;
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an session and an associated account in a database.
 *
 * @param {postgresPrisma.SessionCreateManyArgs} query - An object containing session and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created session.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSessionCreateMany(query: postgresPrisma.SessionCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    User: {
        id: string;
        SilhouetteId: string | null;
        firstName: string;
        lastName: string;
        dob: Date | null;
        occupation: import("../prisma/generated/postgresClient").$Enums.Occupation | null;
        profileStatus: boolean | null;
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an session, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SessionDeleteArgs} query - An object containing information related to the session to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted session if successful.
 * @throws {Error} - If the session or associated entities are not found or the operation is not valid.
 */
export declare function srvcSessionDelete(query: postgresPrisma.SessionDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    User: {
        id: string;
        SilhouetteId: string | null;
        firstName: string;
        lastName: string;
        dob: Date | null;
        occupation: import("../prisma/generated/postgresClient").$Enums.Occupation | null;
        profileStatus: boolean | null;
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an session, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SessionDeleteManyArgs} query - An object containing information related to the session to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted session if successful.
 * @throws {Error} - If the session or associated entities are not found or the operation is not valid.
 */
export declare function srvcSessionDeleteMany(query: postgresPrisma.SessionDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    User: {
        id: string;
        SilhouetteId: string | null;
        firstName: string;
        lastName: string;
        dob: Date | null;
        occupation: import("../prisma/generated/postgresClient").$Enums.Occupation | null;
        profileStatus: boolean | null;
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an session from a database based on specified criteria.
 *
 * @param {postgresPrisma.SessionFindUniqueArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionRead(query: postgresPrisma.SessionFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an session from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves sessions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first session from a database based on specified criteria.
 *
 * @param {postgresPrisma.SessionFindFirstArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionReadFirst(query: postgresPrisma.SessionFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first session from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SessionFindFirstOrThrowArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionReadFirstorThrow(query: postgresPrisma.SessionFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves sessions from a database based on specified criteria.
 *
 * @param {postgresPrisma.SessionFindManyArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSessionReadMany(query: postgresPrisma.SessionFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a session in a database based on the provided data.
 *
 * @param {postgresPrisma.SessionUpdateArgs} query - An object containing information for updating the session.
 * @returns {Promise<Object>} - A Promise that resolves to the updated session if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSessionUpdate(query: postgresPrisma.SessionUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<{
    User: {
        id: string;
        SilhouetteId: string | null;
        firstName: string;
        lastName: string;
        dob: Date | null;
        occupation: import("../prisma/generated/postgresClient").$Enums.Occupation | null;
        profileStatus: boolean | null;
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates sessions in a database based on the provided data.
 *
 * @param {postgresPrisma.SessionUpdateManyArgs} query - An object containing information for updating the session.
 * @returns {Promise<Object>} - A Promise that resolves to the updated session if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSessionUpdateMany(query: postgresPrisma.SessionUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<({
    User: {
        id: string;
        SilhouetteId: string | null;
        firstName: string;
        lastName: string;
        dob: Date | null;
        occupation: import("../prisma/generated/postgresClient").$Enums.Occupation | null;
        profileStatus: boolean | null;
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
    updatedAt: Date;
})[]>;
