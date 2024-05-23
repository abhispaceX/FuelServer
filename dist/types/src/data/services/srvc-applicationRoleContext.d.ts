import { AccountRelation, PostgresPrismaTransaction } from "./index";
import { ApplicationRoleContext, Role, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type ApplicationRoleContextReturn = {
    id: string;
};
export type srvcApplicationRoleContextCreateType = ApplicationRoleContext & {
    Accounts: AccountRelation[];
} & {
    PSM: Role | null;
} & {
    LHT: Role | null;
} & {
    HLO: Role | null;
} & {
    FUS: Role | null;
};
export type srvcApplicationRoleContextCreateManyType = srvcApplicationRoleContextCreateType[];
export type srvcApplicationRoleContextUpdateType = ApplicationRoleContext & {
    Accounts: AccountRelation[];
} & {
    PSM: Role | null;
} & {
    LHT: Role | null;
} & {
    HLO: Role | null;
} & {
    FUS: Role | null;
};
export type srvcApplicationRoleContextUpdateManyType = srvcApplicationRoleContextUpdateType[];
export type srvcApplicationRoleContextDeleteType = ApplicationRoleContext & {
    Accounts: AccountRelation[];
} & {
    PSM: Role | null;
} & {
    LHT: Role | null;
} & {
    HLO: Role | null;
} & {
    FUS: Role | null;
};
export type srvcApplicationRoleContextDeleteManyType = srvcApplicationRoleContextDeleteType[];
export type srvcApplicationRoleContextReadByIdType = (ApplicationRoleContext & {
    Accounts: AccountRelation[];
} & {
    PSM: Role | null;
} & {
    LHT: Role | null;
} & {
    HLO: Role | null;
} & {
    FUS: Role | null;
}) | null;
export type srvcApplicationRoleContextReadManyByIdType = srvcApplicationRoleContextReadByIdType[];
export type srvcApplicationRoleContextReadType = (ApplicationRoleContext & {
    Accounts?: AccountRelation[];
} & {
    PSM?: Role | null;
} & {
    LHT?: Role | null;
} & {
    HLO?: Role | null;
} & {
    FUS?: Role | null;
}) | null;
export type srvcApplicationRoleContextReadManyType = (ApplicationRoleContext & {
    Accounts?: AccountRelation[];
} & {
    PSM?: Role | null;
} & {
    LHT?: Role | null;
} & {
    HLO?: Role | null;
} & {
    FUS?: Role | null;
})[];
export type srvcApplicationRoleContextReadFirstorThrowType = ApplicationRoleContext & {
    Accounts?: AccountRelation[];
} & {
    PSM?: Role | null;
} & {
    LHT?: Role | null;
} & {
    HLO?: Role | null;
} & {
    FUS?: Role | null;
};
export type srvcApplicationRoleContextReadFirstType = srvcApplicationRoleContextReadFirstorThrowType | null;
export declare function srvcApplicationRoleContextCacheByObject(applicationRoleContexts: any[]): void;
/**
 * Creates an applicationRoleContext and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationRoleContextCreateArgs} query - An object containing applicationRoleContext and account data.
 * @returns {Promise<srvcApplicationRoleContextCreateType>} - A Promise that resolves to the created applicationRoleContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcApplicationRoleContextCreate(query: postgresPrisma.ApplicationRoleContextCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextCreateType>;
/**
 * Creates an applicationRoleContext and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationRoleContextCreateManyArgs} query - An object containing applicationRoleContext and account data.
 * @returns {Promise<srvcApplicationRoleContextCreateManyType>} - A Promise that resolves to the created applicationRoleContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcApplicationRoleContextCreateMany(query: postgresPrisma.ApplicationRoleContextCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextCreateManyType>;
/**
 * Deletes an applicationRoleContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationRoleContextDeleteArgs} query - An object containing information related to the applicationRoleContext to be deleted.
 * @returns {Promise<srvcApplicationRoleContextDeleteType>} - A Promise that resolves to the deleted applicationRoleContext if successful.
 * @throws {Error} - If the applicationRoleContext or associated entities are not found or the operation is not valid.
 */
export declare function srvcApplicationRoleContextDelete(query: postgresPrisma.ApplicationRoleContextDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextDeleteType>;
/**
 * Deletes an applicationRoleContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationRoleContextDeleteManyArgs} query - An object containing information related to the applicationRoleContext to be deleted.
 * @returns {Promise<srvcApplicationRoleContextDeleteManyType>} - A Promise that resolves to the deleted applicationRoleContext if successful.
 * @throws {Error} - If the applicationRoleContext or associated entities are not found or the operation is not valid.
 */
export declare function srvcApplicationRoleContextDeleteMany(query: postgresPrisma.ApplicationRoleContextDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextDeleteManyType>;
/**
 * Finds and retrieves an applicationRoleContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationRoleContextFindUniqueArgs} query - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationRoleContextRead(query: postgresPrisma.ApplicationRoleContextFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextReadType>;
/**
 * Finds and retrieves an applicationRoleContext from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadByIdType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationRoleContextReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextReadByIdType>;
/**
 * Finds and retrieves applicationRoleContexts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadManyByIdType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationRoleContextReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextReadManyByIdType>;
/**
 * Finds and retrieves first applicationRoleContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationRoleContextFindFirstArgs} query - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadFirstType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationRoleContextReadFirst(query: postgresPrisma.ApplicationRoleContextFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextReadFirstType>;
/**
 * Finds and retrieves first applicationRoleContext from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ApplicationRoleContextFindFirstOrThrowArgs} query - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadFirstorThrowType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationRoleContextReadFirstorThrow(query: postgresPrisma.ApplicationRoleContextFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextReadFirstorThrowType>;
/**
 * Finds and retrieves applicationRoleContexts from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationRoleContextFindManyArgs} query - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadManyType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationRoleContextReadMany(query: postgresPrisma.ApplicationRoleContextFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextReadManyType>;
/**
 * Updates a applicationRoleContext in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationRoleContextUpdateArgs} query - An object containing information for updating the applicationRoleContext.
 * @returns {Promise<srvcApplicationRoleContextUpdateType>} - A Promise that resolves to the updated applicationRoleContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcApplicationRoleContextUpdate(query: postgresPrisma.ApplicationRoleContextUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextUpdateType>;
/**
 * Updates applicationRoleContexts in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationRoleContextUpdateManyArgs} query - An object containing information for updating the applicationRoleContext.
 * @returns {Promise<srvcApplicationRoleContextUpdateManyType>} - A Promise that resolves to the updated applicationRoleContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcApplicationRoleContextUpdateMany(query: postgresPrisma.ApplicationRoleContextUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationRoleContextUpdateManyType>;
