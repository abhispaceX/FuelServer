import { $Enums, AccessContext, Application, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { ClusterRelation, PostgresPrismaTransaction } from "./index";
export type ApplicationRelation = {
    id: string;
    name: string;
    clusterId: string;
    domain: string;
    accessContextId: string;
    applicationCode: $Enums.ApplicationCode;
};
export declare const applicationInclude: {
    select: {
        id: boolean;
        name: boolean;
        clusterId: boolean;
        domain: boolean;
        accessContextId: boolean;
        applicationCode: boolean;
    };
};
export type srvcApplicationCreateType = Application & {
    Cluster: ClusterRelation;
} & {
    AccessContext: AccessContext;
};
export type srvcApplicationCreateManyType = srvcApplicationCreateType[];
export type srvcApplicationUpdateType = Application & {
    Cluster: ClusterRelation;
} & {
    AccessContext: AccessContext;
};
export type srvcApplicationUpdateManyType = srvcApplicationUpdateType[];
export type srvcApplicationDeleteType = Application & {
    Cluster: ClusterRelation;
} & {
    AccessContext: AccessContext;
};
export type srvcApplicationDeleteManyType = srvcApplicationDeleteType[];
export type srvcApplicationReadByIdType = (Application & {
    Cluster: ClusterRelation;
} & {
    AccessContext: AccessContext;
}) | null;
export type srvcApplicationReadManyByIdType = srvcApplicationReadByIdType[];
export type srvcApplicationReadType = (Application & {
    Cluster?: ClusterRelation;
} & {
    AccessContext?: AccessContext;
}) | null;
export type srvcApplicationReadManyType = (Application & {
    Cluster?: ClusterRelation;
} & {
    AccessContext?: AccessContext;
})[];
export type srvcApplicationReadFirstorThrowType = Application & {
    Cluster?: ClusterRelation;
} & {
    AccessContext?: AccessContext;
};
export type srvcApplicationReadFirstType = srvcApplicationReadFirstorThrowType | null;
export declare function srvcApplicationCacheByObject(applications: any[]): void;
/**
 * Creates an application and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationCreateArgs} query - An object containing application and account data.
 * @returns {Promise<srvcApplicationCreateType>} - A Promise that resolves to the created application.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcApplicationCreate(query: postgresPrisma.ApplicationCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationCreateType>;
/**
 * Creates an application and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationCreateManyArgs} query - An object containing application and account data.
 * @returns {Promise<srvcApplicationCreateManyType>} - A Promise that resolves to the created application.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcApplicationCreateMany(query: postgresPrisma.ApplicationCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationCreateManyType>;
/**
 * Deletes an application, its associated accounts, applications, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationDeleteArgs} query - An object containing information related to the application to be deleted.
 * @returns {Promise<srvcApplicationDeleteType>} - A Promise that resolves to the deleted application if successful.
 * @throws {Error} - If the application or associated entities are not found or the operation is not valid.
 */
export declare function srvcApplicationDelete(query: postgresPrisma.ApplicationDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationDeleteType>;
/**
 * Deletes an application, its associated accounts, applications, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationDeleteManyArgs} query - An object containing information related to the application to be deleted.
 * @returns {Promise<srvcApplicationDeleteManyType>} - A Promise that resolves to the deleted application if successful.
 * @throws {Error} - If the application or associated entities are not found or the operation is not valid.
 */
export declare function srvcApplicationDeleteMany(query: postgresPrisma.ApplicationDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationDeleteManyType>;
/**
 * Finds and retrieves an application from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationFindUniqueArgs} query - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationRead(query: postgresPrisma.ApplicationFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationReadType>;
/**
 * Finds and retrieves an application from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadByIdType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationReadByIdType | null>;
/**
 * Finds and retrieves applications from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadManyByIdType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationReadManyByIdType>;
/**
 * Finds and retrieves first application from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationFindFirstArgs} query - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadFirstType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationReadFirst(query: postgresPrisma.ApplicationFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationReadFirstType>;
/**
 * Finds and retrieves first application from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ApplicationFindFirstOrThrowArgs} query - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadFirstorThrowType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationReadFirstorThrow(query: postgresPrisma.ApplicationFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationReadFirstorThrowType>;
/**
 * Finds and retrieves applications from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationFindManyArgs} query - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadManyType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcApplicationReadMany(query: postgresPrisma.ApplicationFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationReadManyType>;
/**
 * Updates a application in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationUpdateArgs} query - An object containing information for updating the application.
 * @returns {Promise<srvcApplicationUpdateType>} - A Promise that resolves to the updated application if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcApplicationUpdate(query: postgresPrisma.ApplicationUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationUpdateType>;
/**
 * Updates applications in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationUpdateManyArgs} query - An object containing information for updating the application.
 * @returns {Promise<srvcApplicationUpdateManyType>} - A Promise that resolves to the updated application if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcApplicationUpdateMany(query: postgresPrisma.ApplicationUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcApplicationUpdateManyType>;
