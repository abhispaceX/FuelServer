import { CoreApplication, Node, Organization, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PostgresPrismaTransaction } from "./index";
export type srvcCoreApplicationCreateType = CoreApplication & {
    Organization: Organization;
} & {
    Nodes: Node[];
};
export type srvcCoreApplicationCreateManyType = srvcCoreApplicationCreateType[];
export type srvcCoreApplicationUpdateType = CoreApplication & {
    Organization: Organization;
} & {
    Nodes: Node[];
};
export type srvcCoreApplicationUpdateManyType = srvcCoreApplicationUpdateType[];
export type srvcCoreApplicationDeleteType = CoreApplication & {
    Organization: Organization;
} & {
    Nodes: Node[];
};
export type srvcCoreApplicationDeleteManyType = srvcCoreApplicationDeleteType[];
export type srvcCoreApplicationReadByIdType = (CoreApplication & {
    Organization: Organization;
} & {
    Nodes: Node[];
}) | null;
export type srvcCoreApplicationReadManyByIdType = srvcCoreApplicationReadByIdType[];
export type srvcCoreApplicationReadType = (CoreApplication & {
    Organization?: Organization;
} & {
    Nodes?: Node[];
}) | null;
export type srvcCoreApplicationReadManyType = (CoreApplication & {
    Organization?: Organization;
} & {
    Nodes?: Node[];
})[];
export type srvcCoreApplicationReadFirstorThrowType = CoreApplication & {
    Organization?: Organization;
} & {
    Nodes?: Node[];
};
export type srvcCoreApplicationReadFirstType = srvcCoreApplicationReadFirstorThrowType | null;
export declare function srvcCoreApplicationCacheByObject(coreApplications: any[]): void;
/**
 * Creates an coreApplication and an associated account in a database.
 *
 * @param {postgresPrisma.CoreApplicationCreateArgs} query - An object containing coreApplication and account data.
 * @returns {Promise<srvcCoreApplicationCreateType>} - A Promise that resolves to the created coreApplication.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcCoreApplicationCreate(query: postgresPrisma.CoreApplicationCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationCreateType>;
/**
 * Creates an coreApplication and an associated account in a database.
 *
 * @param {postgresPrisma.CoreApplicationCreateManyArgs} query - An object containing coreApplication and account data.
 * @returns {Promise<srvcCoreApplicationCreateManyType>} - A Promise that resolves to the created coreApplication.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcCoreApplicationCreateMany(query: postgresPrisma.CoreApplicationCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationCreateManyType>;
/**
 * Deletes an coreApplication, its associated accounts, coreApplications, and projects from the database.
 *
 * @param {postgresPrisma.CoreApplicationDeleteArgs} query - An object containing information related to the coreApplication to be deleted.
 * @returns {Promise<srvcCoreApplicationDeleteType>} - A Promise that resolves to the deleted coreApplication if successful.
 * @throws {Error} - If the coreApplication or associated entities are not found or the operation is not valid.
 */
export declare function srvcCoreApplicationDelete(query: postgresPrisma.CoreApplicationDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationDeleteType>;
/**
 * Deletes an coreApplication, its associated accounts, coreApplications, and projects from the database.
 *
 * @param {postgresPrisma.CoreApplicationDeleteManyArgs} query - An object containing information related to the coreApplication to be deleted.
 * @returns {Promise<srvcCoreApplicationDeleteManyType>} - A Promise that resolves to the deleted coreApplication if successful.
 * @throws {Error} - If the coreApplication or associated entities are not found or the operation is not valid.
 */
export declare function srvcCoreApplicationDeleteMany(query: postgresPrisma.CoreApplicationDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationDeleteManyType>;
/**
 * Finds and retrieves an coreApplication from a database based on specified criteria.
 *
 * @param {postgresPrisma.CoreApplicationFindUniqueArgs} query - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCoreApplicationRead(query: postgresPrisma.CoreApplicationFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationReadType>;
/**
 * Finds and retrieves an coreApplication from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadByIdType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCoreApplicationReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationReadByIdType | null>;
/**
 * Finds and retrieves coreApplications from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadManyByIdType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCoreApplicationReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationReadManyByIdType>;
/**
 * Finds and retrieves first coreApplication from a database based on specified criteria.
 *
 * @param {postgresPrisma.CoreApplicationFindFirstArgs} query - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadFirstType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCoreApplicationReadFirst(query: postgresPrisma.CoreApplicationFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationReadFirstType>;
/**
 * Finds and retrieves first coreApplication from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.CoreApplicationFindFirstOrThrowArgs} query - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadFirstorThrowType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCoreApplicationReadFirstorThrow(query: postgresPrisma.CoreApplicationFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationReadFirstorThrowType>;
/**
 * Finds and retrieves coreApplications from a database based on specified criteria.
 *
 * @param {postgresPrisma.CoreApplicationFindManyArgs} query - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadManyType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCoreApplicationReadMany(query: postgresPrisma.CoreApplicationFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationReadManyType>;
/**
 * Updates a coreApplication in a database based on the provided data.
 *
 * @param {postgresPrisma.CoreApplicationUpdateArgs} query - An object containing information for updating the coreApplication.
 * @returns {Promise<srvcCoreApplicationUpdateType>} - A Promise that resolves to the updated coreApplication if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcCoreApplicationUpdate(query: postgresPrisma.CoreApplicationUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationUpdateType>;
/**
 * Updates coreApplications in a database based on the provided data.
 *
 * @param {postgresPrisma.CoreApplicationUpdateManyArgs} query - An object containing information for updating the coreApplication.
 * @returns {Promise<srvcCoreApplicationUpdateManyType>} - A Promise that resolves to the updated coreApplication if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcCoreApplicationUpdateMany(query: postgresPrisma.CoreApplicationUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcCoreApplicationUpdateManyType>;
