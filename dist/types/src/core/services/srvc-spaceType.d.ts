import { SpaceRelation, PostgresPrismaTransaction, ProjectRelation } from "./index";
import { SpaceType, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcSpaceTypeCreateType = SpaceType & {
    Spaces: SpaceRelation[];
} & {
    Project: ProjectRelation;
};
export type srvcSpaceTypeCreateManyType = srvcSpaceTypeCreateType[];
export type srvcSpaceTypeUpdateType = SpaceType & {
    Spaces: SpaceRelation[];
} & {
    Project: ProjectRelation;
};
export type srvcSpaceTypeUpdateManyType = srvcSpaceTypeUpdateType[];
export type srvcSpaceTypeDeleteType = SpaceType & {
    Spaces: SpaceRelation[];
} & {
    Project: ProjectRelation;
};
export type srvcSpaceTypeDeleteManyType = srvcSpaceTypeDeleteType[];
export type srvcSpaceTypeReadByIdType = (SpaceType & {
    Spaces: SpaceRelation[];
} & {
    Project: ProjectRelation;
}) | null;
export type srvcSpaceTypeReadManyByIdType = srvcSpaceTypeReadByIdType[];
export type srvcSpaceTypeReadType = (SpaceType & {
    Spaces?: SpaceRelation[];
} & {
    Project?: ProjectRelation;
}) | null;
export type srvcSpaceTypeReadManyType = (SpaceType & {
    Spaces?: SpaceRelation[];
} & {
    Project?: ProjectRelation;
})[];
export type srvcSpaceTypeReadFirstorThrowType = SpaceType & {
    Spaces?: SpaceRelation[];
} & {
    Project?: ProjectRelation;
};
export type srvcSpaceTypeReadFirstType = srvcSpaceTypeReadFirstorThrowType | null;
export declare function srvcSpaceTypeCacheByObject(spaceTypes: any[]): void;
/**
 * Creates an spaceType and an associated account in a database.
 *
 * @param {postgresPrisma.SpaceTypeCreateArgs} query - An object containing spaceType and account data.
 * @returns {Promise<srvcSpaceTypeCreateType>} - A Promise that resolves to the created spaceType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSpaceTypeCreate(query: postgresPrisma.SpaceTypeCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeCreateType>;
/**
 * Creates an spaceType and an associated account in a database.
 *
 * @param {postgresPrisma.SpaceTypeCreateManyArgs} query - An object containing spaceType and account data.
 * @returns {Promise<srvcSpaceTypeCreateManyType>} - A Promise that resolves to the created spaceType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSpaceTypeCreateMany(query: postgresPrisma.SpaceTypeCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeCreateManyType>;
/**
 * Deletes an spaceType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SpaceTypeDeleteArgs} query - An object containing information related to the spaceType to be deleted.
 * @returns {Promise<srvcSpaceTypeDeleteType>} - A Promise that resolves to the deleted spaceType if successful.
 * @throws {Error} - If the spaceType or associated entities are not found or the operation is not valid.
 */
export declare function srvcSpaceTypeDelete(query: postgresPrisma.SpaceTypeDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeDeleteType>;
/**
 * Deletes an spaceType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SpaceTypeDeleteManyArgs} query - An object containing information related to the spaceType to be deleted.
 * @returns {Promise<srvcSpaceTypeDeleteManyType>} - A Promise that resolves to the deleted spaceType if successful.
 * @throws {Error} - If the spaceType or associated entities are not found or the operation is not valid.
 */
export declare function srvcSpaceTypeDeleteMany(query: postgresPrisma.SpaceTypeDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeDeleteManyType>;
/**
 * Finds and retrieves an spaceType from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceTypeFindUniqueArgs} query - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceTypeRead(query: postgresPrisma.SpaceTypeFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeReadType>;
/**
 * Finds and retrieves an spaceType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadByIdType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceTypeReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeReadByIdType>;
/**
 * Finds and retrieves spaceTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadManyByIdType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceTypeReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeReadManyByIdType>;
/**
 * Finds and retrieves first spaceType from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceTypeFindFirstArgs} query - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadFirstType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceTypeReadFirst(query: postgresPrisma.SpaceTypeFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeReadFirstType>;
/**
 * Finds and retrieves first spaceType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SpaceTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadFirstorThrowType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceTypeReadFirstorThrow(query: postgresPrisma.SpaceTypeFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeReadFirstorThrowType>;
/**
 * Finds and retrieves spaceTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceTypeFindManyArgs} query - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadManyType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceTypeReadMany(query: postgresPrisma.SpaceTypeFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeReadManyType>;
/**
 * Updates a spaceType in a database based on the provided data.
 *
 * @param {postgresPrisma.SpaceTypeUpdateArgs} query - An object containing information for updating the spaceType.
 * @returns {Promise<srvcSpaceTypeUpdateType>} - A Promise that resolves to the updated spaceType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSpaceTypeUpdate(query: postgresPrisma.SpaceTypeUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeUpdateType>;
/**
 * Updates spaceTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.SpaceTypeUpdateManyArgs} query - An object containing information for updating the spaceType.
 * @returns {Promise<srvcSpaceTypeUpdateManyType>} - A Promise that resolves to the updated spaceType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSpaceTypeUpdateMany(query: postgresPrisma.SpaceTypeUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceTypeUpdateManyType>;
