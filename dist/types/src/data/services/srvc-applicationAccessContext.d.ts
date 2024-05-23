import { AccessContextRelation, AccountRelation, PostgresPrismaTransaction } from "./index";
import { ApplicationAccessContext, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type ApplicationAccessContextRelation = {
    id: string;
};
export type srvcApplicationAccessContextCreateType = ApplicationAccessContext & {
    Account: AccountRelation | null;
} & {
    PSM: AccessContextRelation | null;
} & {
    LHT: AccessContextRelation | null;
} & {
    HLO: AccessContextRelation | null;
} & {
    FUS: AccessContextRelation | null;
};
export type srvcApplicationAccessContextCreateManyType = srvcApplicationAccessContextCreateType[];
export type srvcApplicationAccessContextUpdateType = ApplicationAccessContext & {
    Account: AccountRelation | null;
} & {
    PSM: AccessContextRelation | null;
} & {
    LHT: AccessContextRelation | null;
} & {
    HLO: AccessContextRelation | null;
} & {
    FUS: AccessContextRelation | null;
};
export type srvcApplicationAccessContextUpdateManyType = srvcApplicationAccessContextUpdateType[];
export type srvcApplicationAccessContextDeleteType = ApplicationAccessContext & {
    Account: AccountRelation | null;
} & {
    PSM: AccessContextRelation | null;
} & {
    LHT: AccessContextRelation | null;
} & {
    HLO: AccessContextRelation | null;
} & {
    FUS: AccessContextRelation | null;
};
export type srvcApplicationAccessContextDeleteManyType = srvcApplicationAccessContextDeleteType[];
export type srvcApplicationAccessContextReadByIdType = (ApplicationAccessContext & {
    Account: AccountRelation | null;
} & {
    PSM: AccessContextRelation | null;
} & {
    LHT: AccessContextRelation | null;
} & {
    HLO: AccessContextRelation | null;
} & {
    FUS: AccessContextRelation | null;
}) | null;
export type srvcApplicationAccessContextReadManyByIdType = srvcApplicationAccessContextReadByIdType[];
export type srvcApplicationAccessContextReadType = (ApplicationAccessContext & {
    Account?: AccountRelation | null;
} & {
    PSM?: AccessContextRelation | null;
} & {
    LHT?: AccessContextRelation | null;
} & {
    HLO?: AccessContextRelation | null;
} & {
    FUS?: AccessContextRelation | null;
}) | null;
export type srvcApplicationAccessContextReadManyType = (ApplicationAccessContext & {
    Account?: AccountRelation | null;
} & {
    PSM?: AccessContextRelation | null;
} & {
    LHT?: AccessContextRelation | null;
} & {
    HLO?: AccessContextRelation | null;
} & {
    FUS?: AccessContextRelation | null;
})[];
export type srvcApplicationAccessContextReadFirstorThrowType = ApplicationAccessContext & {
    Account?: AccountRelation | null;
} & {
    PSM?: AccessContextRelation | null;
} & {
    LHT?: AccessContextRelation | null;
} & {
    HLO?: AccessContextRelation | null;
} & {
    FUS?: AccessContextRelation | null;
};
export type srvcApplicationAccessContextReadFirstType = srvcApplicationAccessContextReadFirstorThrowType | null;
export declare function srvcApplicationAccessContextCacheByObject(applicationAccessContexts: any[]): void;
/**
 * Creates an applicationAccessContext and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationAccessContextCreateArgs} query - An object containing applicationAccessContext and account data.
 * @returns {Promise<srvcApplicationAccessContextCreateType>} - A Promise that resolves to the created applicationAccessContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcApplicationAccessContextCreate(query: postgresPrisma.ApplicationAccessContextCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextCreateType>;
/**
 * Creates an applicationAccessContext and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationAccessContextCreateManyArgs} query - An object containing applicationAccessContext and account data.
 * @returns {Promise<srvcApplicationAccessContextCreateManyType>} - A Promise that resolves to the created applicationAccessContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcApplicationAccessContextCreateMany(query: postgresPrisma.ApplicationAccessContextCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextCreateManyType>;
/**
 * Deletes an applicationAccessContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationAccessContextDeleteArgs} query - An object containing information related to the applicationAccessContext to be deleted.
 * @returns {Promise<srvcApplicationAccessContextDeleteType>} - A Promise that resolves to the deleted applicationAccessContext if successful.
 * @throws {Error} - If the applicationAccessContext or associated entities are not found or the operation is not valid.
 */
export declare function srvcApplicationAccessContextDelete(query: postgresPrisma.ApplicationAccessContextDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextDeleteType>;
/**
 * Deletes an applicationAccessContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationAccessContextDeleteManyArgs} query - An object containing information related to the applicationAccessContext to be deleted.
 * @returns {Promise<srvcApplicationAccessContextDeleteManyType>} - A Promise that resolves to the deleted applicationAccessContext if successful.
 * @throws {Error} - If the applicationAccessContext or associated entities are not found or the operation is not valid.
 */
export declare function srvcApplicationAccessContextDeleteMany(query: postgresPrisma.ApplicationAccessContextDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextDeleteManyType>;
/**
 * Finds and retrieves an applicationAccessContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationAccessContextFindUniqueArgs} query - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationAccessContextRead(query: postgresPrisma.ApplicationAccessContextFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextReadType>;
/**
 * Finds and retrieves an applicationAccessContext from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadByIdType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationAccessContextReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextReadByIdType>;
/**
 * Finds and retrieves applicationAccessContexts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadManyByIdType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationAccessContextReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextReadManyByIdType>;
/**
 * Finds and retrieves first applicationAccessContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationAccessContextFindFirstArgs} query - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadFirstType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationAccessContextReadFirst(query: postgresPrisma.ApplicationAccessContextFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextReadFirstType>;
/**
 * Finds and retrieves first applicationAccessContext from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ApplicationAccessContextFindFirstOrThrowArgs} query - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadFirstorThrowType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationAccessContextReadFirstorThrow(query: postgresPrisma.ApplicationAccessContextFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextReadFirstorThrowType>;
/**
 * Finds and retrieves applicationAccessContexts from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationAccessContextFindManyArgs} query - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadManyType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationAccessContextReadMany(query: postgresPrisma.ApplicationAccessContextFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextReadManyType>;
/**
 * Updates a applicationAccessContext in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationAccessContextUpdateArgs} query - An object containing information for updating the applicationAccessContext.
 * @returns {Promise<srvcApplicationAccessContextUpdateType>} - A Promise that resolves to the updated applicationAccessContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcApplicationAccessContextUpdate(query: postgresPrisma.ApplicationAccessContextUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextUpdateType>;
/**
 * Updates applicationAccessContexts in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationAccessContextUpdateManyArgs} query - An object containing information for updating the applicationAccessContext.
 * @returns {Promise<srvcApplicationAccessContextUpdateManyType>} - A Promise that resolves to the updated applicationAccessContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcApplicationAccessContextUpdateMany(query: postgresPrisma.ApplicationAccessContextUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationAccessContextUpdateManyType>;
