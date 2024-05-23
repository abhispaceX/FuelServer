import { OrganizationRelation, PostgresPrismaTransaction, ProjectRelation } from "./index";
import { ProjectType, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcProjectTypeCreateType = ProjectType & {
    Organization: OrganizationRelation;
} & {
    Projects: ProjectRelation[];
};
export type srvcProjectTypeCreateManyType = srvcProjectTypeCreateType[];
export type srvcProjectTypeUpdateType = ProjectType & {
    Organization: OrganizationRelation;
} & {
    Projects: ProjectRelation[];
};
export type srvcProjectTypeUpdateManyType = srvcProjectTypeUpdateType[];
export type srvcProjectTypeDeleteType = ProjectType & {
    Organization: OrganizationRelation;
} & {
    Projects: ProjectRelation[];
};
export type srvcProjectTypeDeleteManyType = srvcProjectTypeDeleteType[];
export type srvcProjectTypeReadByIdType = (ProjectType & {
    Organization: OrganizationRelation;
} & {
    Projects: ProjectRelation[];
}) | null;
export type srvcProjectTypeReadManyByIdType = srvcProjectTypeReadByIdType[];
export type srvcProjectTypeReadType = (ProjectType & {
    Organization?: OrganizationRelation;
} & {
    Projects?: ProjectRelation[];
}) | null;
export type srvcProjectTypeReadManyType = (ProjectType & {
    Organization?: OrganizationRelation;
} & {
    Projects?: ProjectRelation[];
})[];
export type srvcProjectTypeReadFirstorThrowType = ProjectType & {
    Organization?: OrganizationRelation;
} & {
    Projects?: ProjectRelation[];
};
export type srvcProjectTypeReadFirstType = srvcProjectTypeReadFirstorThrowType | null;
export declare function srvcProjectTypeCacheByObject(projectTypes: srvcProjectTypeReadType[]): void;
/**
 * Creates an projectType and an associated account in a database.
 *
 * @param {postgresPrisma.ProjectTypeCreateArgs} query - An object containing projectType and account data.
 * @returns {Promise<srvcProjectTypeCreateType>} - A Promise that resolves to the created projectType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcProjectTypeCreate(query: postgresPrisma.ProjectTypeCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeCreateType>;
/**
 * Creates an projectType and an associated account in a database.
 *
 * @param {postgresPrisma.ProjectTypeCreateManyArgs} query - An object containing projectType and account data.
 * @returns {Promise<srvcProjectTypeCreateManyType>} - A Promise that resolves to the created projectType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcProjectTypeCreateMany(query: postgresPrisma.ProjectTypeCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeCreateManyType>;
/**
 * Deletes an projectType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ProjectTypeDeleteArgs} query - An object containing information related to the projectType to be deleted.
 * @returns {Promise<srvcProjectTypeDeleteType>} - A Promise that resolves to the deleted projectType if successful.
 * @throws {Error} - If the projectType or associated entities are not found or the operation is not valid.
 */
export declare function srvcProjectTypeDelete(query: postgresPrisma.ProjectTypeDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeDeleteType>;
/**
 * Deletes an projectType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ProjectTypeDeleteManyArgs} query - An object containing information related to the projectType to be deleted.
 * @returns {Promise<srvcProjectTypeDeleteManyType>} - A Promise that resolves to the deleted projectType if successful.
 * @throws {Error} - If the projectType or associated entities are not found or the operation is not valid.
 */
export declare function srvcProjectTypeDeleteMany(query: postgresPrisma.ProjectTypeDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeDeleteManyType>;
/**
 * Finds and retrieves an projectType from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectTypeFindUniqueArgs} query - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectTypeRead(query: postgresPrisma.ProjectTypeFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeReadType>;
/**
 * Finds and retrieves an projectType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadByIdType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectTypeReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeReadByIdType>;
/**
 * Finds and retrieves projectTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadManyByIdType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectTypeReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeReadManyByIdType>;
/**
 * Finds and retrieves first projectType from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectTypeFindFirstArgs} query - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadFirstType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectTypeReadFirst(query: postgresPrisma.ProjectTypeFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeReadFirstType>;
/**
 * Finds and retrieves first projectType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ProjectTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadFirstorThrowType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectTypeReadFirstorThrow(query: postgresPrisma.ProjectTypeFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeReadFirstorThrowType>;
/**
 * Finds and retrieves projectTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectTypeFindManyArgs} query - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadManyType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcProjectTypeReadMany(query: postgresPrisma.ProjectTypeFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeReadManyType>;
/**
 * Updates a projectType in a database based on the provided data.
 *
 * @param {postgresPrisma.ProjectTypeUpdateArgs} query - An object containing information for updating the projectType.
 * @returns {Promise<srvcProjectTypeDeleteType>} - A Promise that resolves to the updated projectType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcProjectTypeUpdate(query: postgresPrisma.ProjectTypeUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeDeleteType>;
/**
 * Updates projectTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.ProjectTypeUpdateManyArgs} query - An object containing information for updating the projectType.
 * @returns {Promise<srvcProjectTypeDeleteManyType>} - A Promise that resolves to the updated projectType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcProjectTypeUpdateMany(query: postgresPrisma.ProjectTypeUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcProjectTypeDeleteManyType>;
