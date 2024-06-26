import { AccountRelation, AddressRelation, PostgresPrismaTransaction, ServiceLogRelation, ServiceReportRelation, TicketRelation } from "./index";
import { UserSession, User, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type UserRelation = {
    id: string;
    firstName: string | null;
    lastName: string | null;
};
export declare const userInclude: {
    select: {
        id: boolean;
        firstName: boolean;
        lastName: boolean;
    };
};
export type srvcUserCreateType = User & {
    Account: AccountRelation | null;
} & {
    Address: AddressRelation | null;
} & {
    ServiceLogs: ServiceLogRelation[];
} & {
    ServiceReports: ServiceReportRelation[];
} & {
    UserSessions: UserSession[];
} & {
    Tickets: TicketRelation[];
};
export type srvcUserCreateManyType = srvcUserCreateType[];
export type srvcUserUpdateType = User & {
    Account: AccountRelation | null;
} & {
    Address: AddressRelation | null;
} & {
    ServiceLogs: ServiceLogRelation[];
} & {
    ServiceReports: ServiceReportRelation[];
} & {
    UserSessions: UserSession[];
} & {
    Tickets: TicketRelation[];
};
export type srvcUserUpdateManyType = srvcUserUpdateType[];
export type srvcUserDeleteType = User & {
    Account: AccountRelation | null;
} & {
    Address: AddressRelation | null;
} & {
    ServiceLogs: ServiceLogRelation[];
} & {
    ServiceReports: ServiceReportRelation[];
} & {
    UserSessions: UserSession[];
} & {
    Tickets: TicketRelation[];
};
export type srvcUserDeleteManyType = srvcUserDeleteType[];
export type srvcUserReadByIdType = (User & {
    Account: AccountRelation | null;
} & {
    Address: AddressRelation | null;
} & {
    ServiceLogs: ServiceLogRelation[];
} & {
    ServiceReports: ServiceReportRelation[];
} & {
    UserSessions: UserSession[];
} & {
    Tickets: TicketRelation[];
}) | null;
export type srvcUserReadManyByIdType = srvcUserReadByIdType[];
export type srvcUserReadType = (User & {
    Account?: AccountRelation | null;
} & {
    Address?: AddressRelation | null;
} & {
    ServiceLogs?: ServiceLogRelation[];
} & {
    ServiceReports?: ServiceReportRelation[];
} & {
    UserSessions?: UserSession[];
} & {
    Tickets?: TicketRelation[];
}) | null;
export type srvcUserReadManyType = (User & {
    Account?: AccountRelation | null;
} & {
    Address?: AddressRelation | null;
} & {
    ServiceLogs?: ServiceLogRelation[];
} & {
    ServiceReports?: ServiceReportRelation[];
} & {
    UserSessions?: UserSession[];
} & {
    Tickets?: TicketRelation[];
})[];
export type srvcUserReadFirstorThrowType = User & {
    Account?: AccountRelation | null;
} & {
    Address?: AddressRelation | null;
} & {
    ServiceLogs?: ServiceLogRelation[];
} & {
    ServiceReports?: ServiceReportRelation[];
} & {
    UserSessions?: UserSession[];
} & {
    Tickets?: TicketRelation[];
};
export type srvcUserReadFirstType = srvcUserReadFirstorThrowType | null;
export declare function srvcUserCacheByObject(users: any[]): void;
/**
 * Creates an user and an associated account in a database.
 *
 * @param {postgresPrisma.UserCreateArgs} query - An object containing user and account data.
 * @returns {Promise<srvcUserCreateType>} - A Promise that resolves to the created user.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcUserCreate(query: postgresPrisma.UserCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserCreateType>;
/**
 * Creates an user and an associated account in a database.
 *
 * @param {postgresPrisma.UserCreateManyArgs} query - An object containing user and account data.
 * @returns {Promise<srvcUserCreateManyType>} - A Promise that resolves to the created user.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcUserCreateMany(query: postgresPrisma.UserCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserCreateManyType>;
/**
 * Deletes an user, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.UserDeleteArgs} query - An object containing information related to the user to be deleted.
 * @returns {Promise<srvcUserDeleteType>} - A Promise that resolves to the deleted user if successful.
 * @throws {Error} - If the user or associated entities are not found or the operation is not valid.
 */
export declare function srvcUserDelete(query: postgresPrisma.UserDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserDeleteType>;
/**
 * Deletes an user, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.UserDeleteManyArgs} query - An object containing information related to the user to be deleted.
 * @returns {Promise<srvcUserDeleteManyType>} - A Promise that resolves to the deleted user if successful.
 * @throws {Error} - If the user or associated entities are not found or the operation is not valid.
 */
export declare function srvcUserDeleteMany(query: postgresPrisma.UserDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserDeleteManyType>;
/**
 * Finds and retrieves an user from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserFindUniqueArgs} query - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserRead(query: postgresPrisma.UserFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserReadType>;
/**
 * Finds and retrieves an user from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadByIdType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserReadByIdType | null>;
/**
 * Finds and retrieves users from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadManyByIdType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcUserReadManyByIdType>;
/**
 * Finds and retrieves first user from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserFindFirstArgs} query - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadFirstType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserReadFirst(query: postgresPrisma.UserFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserReadFirstType>;
/**
 * Finds and retrieves first user from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.UserFindFirstOrThrowArgs} query - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadFirstorThrowType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserReadFirstorThrow(query: postgresPrisma.UserFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserReadFirstorThrowType>;
/**
 * Finds and retrieves users from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserFindManyArgs} query - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadManyType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcUserReadMany(query: postgresPrisma.UserFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserReadManyType>;
/**
 * Updates a user in a database based on the provided data.
 *
 * @param {postgresPrisma.UserUpdateArgs} query - An object containing information for updating the user.
 * @returns {Promise<srvcUserUpdateType>} - A Promise that resolves to the updated user if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcUserUpdate(query: postgresPrisma.UserUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserUpdateType>;
/**
 * Updates users in a database based on the provided data.
 *
 * @param {postgresPrisma.UserUpdateManyArgs} query - An object containing information for updating the user.
 * @returns {Promise<srvcUserUpdateManyType>} - A Promise that resolves to the updated user if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcUserUpdateMany(query: postgresPrisma.UserUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcUserUpdateManyType>;
