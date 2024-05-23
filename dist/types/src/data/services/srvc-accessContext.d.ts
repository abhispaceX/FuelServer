import { ApplicationAccessContextRelation, PostgresPrismaTransaction } from "./index";
import { AccessContext, Role, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type AccessContextRelation = {
    id: string;
};
export type srvcAccessContextCreateType = AccessContext & {
    PSMApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    LHTApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    HLOApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    FUSApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    Roles: Role[];
};
export type srvcAccessContextCreateManyType = srvcAccessContextCreateType[] | null;
export type srvcAccessContextUpdateType = AccessContext & {
    PSMApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    LHTApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    HLOApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    FUSApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    Roles: Role[];
};
export type srvcAccessContextUpdateManyType = srvcAccessContextUpdateType[];
export type srvcAccessContextDeleteType = AccessContext & {
    PSMApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    LHTApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    HLOApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    FUSApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    Roles: Role[];
};
export type srvcAccessContextDeleteManyType = srvcAccessContextDeleteType[];
export type srvcAccessContextReadByIdType = (AccessContext & {
    PSMApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    LHTApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    HLOApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    FUSApplicationAccessContexts: ApplicationAccessContextRelation[];
} & {
    Roles: Role[];
}) | null;
export type srvcAccessContextReadManyByIdType = srvcAccessContextReadByIdType[];
export type srvcAccessContextReadType = (AccessContext & {
    PSMApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    LHTApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    HLOApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    FUSApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    Roles?: Role[];
}) | null;
export type srvcAccessContextReadManyType = (AccessContext & {
    PSMApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    LHTApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    HLOApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    FUSApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    Roles?: Role[];
})[];
export type srvcAccessContextReadFirstorThrowType = AccessContext & {
    PSMApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    LHTApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    HLOApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    FUSApplicationAccessContexts?: ApplicationAccessContextRelation[];
} & {
    Roles?: Role[];
};
export type srvcAccessContextReadFirstType = srvcAccessContextReadFirstorThrowType | null;
export declare function srvcAccessContextCacheByObject(accessContexts: any[]): void;
/**
 * Creates an accessContext and an associated account in a database.
 *
 * @param {postgresPrisma.AccessContextCreateArgs} query - An object containing accessContext and account data.
 * @returns {Promise<srvcAccessContextCreateType>} - A Promise that resolves to the created accessContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAccessContextCreate(query: postgresPrisma.AccessContextCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextCreateType>;
/**
 * Creates an accessContext and an associated account in a database.
 *
 * @param {postgresPrisma.AccessContextCreateManyArgs} query - An object containing accessContext and account data.
 * @returns {Promise<srvcAccessContextCreateManyType>} - A Promise that resolves to the created accessContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAccessContextCreateMany(query: postgresPrisma.AccessContextCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextCreateManyType>;
/**
 * Deletes an accessContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AccessContextDeleteArgs} query - An object containing information related to the accessContext to be deleted.
 * @returns {Promise<srvcAccessContextDeleteType>} - A Promise that resolves to the deleted accessContext if successful.
 * @throws {Error} - If the accessContext or associated entities are not found or the operation is not valid.
 */
export declare function srvcAccessContextDelete(query: postgresPrisma.AccessContextDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextDeleteType>;
/**
 * Deletes an accessContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AccessContextDeleteManyArgs} query - An object containing information related to the accessContext to be deleted.
 * @returns {Promise<srvcAccessContextDeleteManyType>} - A Promise that resolves to the deleted accessContext if successful.
 * @throws {Error} - If the accessContext or associated entities are not found or the operation is not valid.
 */
export declare function srvcAccessContextDeleteMany(query: postgresPrisma.AccessContextDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextDeleteManyType>;
/**
 * Finds and retrieves an accessContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccessContextFindUniqueArgs} query - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessContextRead(query: postgresPrisma.AccessContextFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextReadType>;
/**
 * Finds and retrieves an accessContext from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadByIdType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessContextReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextReadByIdType>;
/**
 * Finds and retrieves accessContexts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadManyByIdType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessContextReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextReadManyByIdType>;
/**
 * Finds and retrieves first accessContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccessContextFindFirstArgs} query - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadFirstType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessContextReadFirst(query: postgresPrisma.AccessContextFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextReadFirstType>;
/**
 * Finds and retrieves first accessContext from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.AccessContextFindFirstOrThrowArgs} query - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadFirstorThrowType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessContextReadFirstorThrow(query: postgresPrisma.AccessContextFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextReadFirstorThrowType>;
/**
 * Finds and retrieves accessContexts from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccessContextFindManyArgs} query - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadManyType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessContextReadMany(query: postgresPrisma.AccessContextFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextReadManyType>;
/**
 * Updates a accessContext in a database based on the provided data.
 *
 * @param {postgresPrisma.AccessContextUpdateArgs} query - An object containing information for updating the accessContext.
 * @returns {Promise<srvcAccessContextUpdateType>} - A Promise that resolves to the updated accessContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAccessContextUpdate(query: postgresPrisma.AccessContextUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextUpdateType>;
/**
 * Updates accessContexts in a database based on the provided data.
 *
 * @param {postgresPrisma.AccessContextUpdateManyArgs} query - An object containing information for updating the accessContext.
 * @returns {Promise<srvcAccessContextUpdateManyType>} - A Promise that resolves to the updated accessContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAccessContextUpdateMany(query: postgresPrisma.AccessContextUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAccessContextUpdateManyType>;
