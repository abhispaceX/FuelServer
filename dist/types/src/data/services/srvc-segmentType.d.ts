import { SpaceRelation, PostgresPrismaTransaction, SegmentRelation } from "./index";
import { SegmentType, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcSegmentTypeCreateType = SegmentType & {
    Segments: SegmentRelation[];
} & {
    Space: SpaceRelation;
};
export type srvcSegmentTypeCreateManyType = srvcSegmentTypeCreateType[];
export type srvcSegmentTypeUpdateType = SegmentType & {
    Segments: SegmentRelation[];
} & {
    Space: SpaceRelation;
};
export type srvcSegmentTypeUpdateManyType = srvcSegmentTypeUpdateType[];
export type srvcSegmentTypeDeleteType = SegmentType & {
    Segments: SegmentRelation[];
} & {
    Space: SpaceRelation;
};
export type srvcSegmentTypeDeleteManyType = srvcSegmentTypeDeleteType[];
export type srvcSegmentTypeReadByIdType = (SegmentType & {
    Segments: SegmentRelation[];
} & {
    Space: SpaceRelation;
}) | null;
export type srvcSegmentTypeReadManyByIdType = srvcSegmentTypeReadByIdType[];
export type srvcSegmentTypeReadType = (SegmentType & {
    Segments?: SegmentRelation[];
} & {
    Space?: SpaceRelation;
}) | null;
export type srvcSegmentTypeReadManyType = (SegmentType & {
    Segments?: SegmentRelation[];
} & {
    Space?: SpaceRelation;
})[];
export type srvcSegmentTypeReadFirstorThrowType = SegmentType & {
    Segments?: SegmentRelation[];
} & {
    Space?: SpaceRelation;
};
export type srvcSegmentTypeReadFirstType = srvcSegmentTypeReadFirstorThrowType | null;
export declare function srvcSegmentTypeCacheByObject(segmentTypes: srvcSegmentTypeReadType[]): void;
/**
 * Creates an segmentType and an associated account in a database.
 *
 * @param {postgresPrisma.SegmentTypeCreateArgs} query - An object containing segmentType and account data.
 * @returns {Promise<srvcSegmentTypeCreateType>} - A Promise that resolves to the created segmentType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSegmentTypeCreate(query: postgresPrisma.SegmentTypeCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeCreateType>;
/**
 * Creates an segmentType and an associated account in a database.
 *
 * @param {postgresPrisma.SegmentTypeCreateManyArgs} query - An object containing segmentType and account data.
 * @returns {Promise<srvcSegmentTypeCreateManyType>} - A Promise that resolves to the created segmentType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSegmentTypeCreateMany(query: postgresPrisma.SegmentTypeCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeCreateManyType>;
/**
 * Deletes an segmentType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SegmentTypeDeleteArgs} query - An object containing information related to the segmentType to be deleted.
 * @returns {Promise<srvcSegmentTypeDeleteType>} - A Promise that resolves to the deleted segmentType if successful.
 * @throws {Error} - If the segmentType or associated entities are not found or the operation is not valid.
 */
export declare function srvcSegmentTypeDelete(query: postgresPrisma.SegmentTypeDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeDeleteType>;
/**
 * Deletes an segmentType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SegmentTypeDeleteManyArgs} query - An object containing information related to the segmentType to be deleted.
 * @returns {Promise<srvcSegmentTypeDeleteManyType>} - A Promise that resolves to the deleted segmentType if successful.
 * @throws {Error} - If the segmentType or associated entities are not found or the operation is not valid.
 */
export declare function srvcSegmentTypeDeleteMany(query: postgresPrisma.SegmentTypeDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeDeleteManyType>;
/**
 * Finds and retrieves an segmentType from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentTypeFindUniqueArgs} query - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentTypeRead(query: postgresPrisma.SegmentTypeFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeReadType>;
/**
 * Finds and retrieves an segmentType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadByIdType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentTypeReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeReadByIdType>;
/**
 * Finds and retrieves segmentTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadManyByIdType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentTypeReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeReadManyByIdType>;
/**
 * Finds and retrieves first segmentType from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentTypeFindFirstArgs} query - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadFirstType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentTypeReadFirst(query: postgresPrisma.SegmentTypeFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeReadFirstType>;
/**
 * Finds and retrieves first segmentType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SegmentTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadFirstorThrowType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentTypeReadFirstorThrow(query: postgresPrisma.SegmentTypeFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeReadFirstorThrowType>;
/**
 * Finds and retrieves segmentTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentTypeFindManyArgs} query - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadManyType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentTypeReadMany(query: postgresPrisma.SegmentTypeFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeReadManyType>;
/**
 * Updates a segmentType in a database based on the provided data.
 *
 * @param {postgresPrisma.SegmentTypeUpdateArgs} query - An object containing information for updating the segmentType.
 * @returns {Promise<srvcSegmentTypeUpdateType>} - A Promise that resolves to the updated segmentType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSegmentTypeUpdate(query: postgresPrisma.SegmentTypeUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeUpdateType>;
/**
 * Updates segmentTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.SegmentTypeUpdateManyArgs} query - An object containing information for updating the segmentType.
 * @returns {Promise<srvcSegmentTypeUpdateManyType>} - A Promise that resolves to the updated segmentType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSegmentTypeUpdateMany(query: postgresPrisma.SegmentTypeUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentTypeUpdateManyType>;
