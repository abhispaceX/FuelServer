import { SpaceRelation, PostgresPrismaTransaction } from "./index";
import { Segment, Routine, Scene, SegmentType, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type SegmentRelation = {
    id: string;
    name: string;
    spaceId: string;
    projectId: string;
};
export declare const segmentInclude: {
    select: {
        id: boolean;
        name: boolean;
        spaceId: boolean;
        projectId: boolean;
    };
};
export type srvcSegmentCreateType = Segment & {
    Space: SpaceRelation;
} & {
    Routines: Routine[];
} & {
    Scenes: Scene[];
} & {
    SegmentType: SegmentType | null;
};
export type srvcSegmentCreateManyType = srvcSegmentCreateType[];
export type srvcSegmentUpdateType = Segment & {
    Space: SpaceRelation;
} & {
    Routines: Routine[];
} & {
    Scenes: Scene[];
} & {
    SegmentType: SegmentType | null;
};
export type srvcSegmentUpdateManyType = srvcSegmentUpdateType[];
export type srvcSegmentDeleteType = Segment & {
    Space: SpaceRelation;
} & {
    Routines: Routine[];
} & {
    Scenes: Scene[];
} & {
    SegmentType: SegmentType | null;
};
export type srvcSegmentDeleteManyType = srvcSegmentDeleteType[];
export type srvcSegmentReadByIdType = (Segment & {
    Space: SpaceRelation;
} & {
    Routines: Routine[];
} & {
    Scenes: Scene[];
} & {
    SegmentType: SegmentType | null;
}) | null;
export type srvcSegmentReadManyByIdType = srvcSegmentReadByIdType[];
export type srvcSegmentReadType = (Segment & {
    Space?: SpaceRelation;
} & {
    Routines?: Routine[];
} & {
    Scenes?: Scene[];
} & {
    SegmentType?: SegmentType | null;
}) | null;
export type srvcSegmentReadManyType = (Segment & {
    Space?: SpaceRelation;
} & {
    Routines?: Routine[];
} & {
    Scenes?: Scene[];
} & {
    SegmentType?: SegmentType | null;
})[];
export type srvcSegmentReadFirstorThrowType = Segment & {
    Space?: SpaceRelation;
} & {
    Routines?: Routine[];
} & {
    Scenes?: Scene[];
} & {
    SegmentType?: SegmentType | null;
};
export type srvcSegmentReadFirstType = srvcSegmentReadFirstorThrowType | null;
export declare function srvcSegmentCacheByObject(segments: srvcSegmentReadType[]): void;
/**
 * Creates an segment and an associated account in a database.
 *
 * @param {postgresPrisma.SegmentCreateArgs} query - An object containing segment and account data.
 * @returns {Promise<srvcSegmentCreateType>} - A Promise that resolves to the created segment.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSegmentCreate(query: postgresPrisma.SegmentCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentCreateType>;
/**
 * Creates an segment and an associated account in a database.
 *
 * @param {postgresPrisma.SegmentCreateManyArgs} query - An object containing segment and account data.
 * @returns {Promise<srvcSegmentCreateManyType>} - A Promise that resolves to the created segment.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSegmentCreateMany(query: postgresPrisma.SegmentCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentCreateManyType>;
/**
 * Deletes an segment, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SegmentDeleteArgs} query - An object containing information related to the segment to be deleted.
 * @returns {Promise<srvcSegmentDeleteType>} - A Promise that resolves to the deleted segment if successful.
 * @throws {Error} - If the segment or associated entities are not found or the operation is not valid.
 */
export declare function srvcSegmentDelete(query: postgresPrisma.SegmentDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentDeleteType>;
/**
 * Deletes an segment, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SegmentDeleteManyArgs} query - An object containing information related to the segment to be deleted.
 * @returns {Promise<srvcSegmentDeleteManyType>} - A Promise that resolves to the deleted segment if successful.
 * @throws {Error} - If the segment or associated entities are not found or the operation is not valid.
 */
export declare function srvcSegmentDeleteMany(query: postgresPrisma.SegmentDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentDeleteManyType>;
/**
 * Finds and retrieves an segment from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentFindUniqueArgs} query - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentRead(query: postgresPrisma.SegmentFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentReadType>;
/**
 * Finds and retrieves an segment from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadByIdType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentReadByIdType>;
/**
 * Finds and retrieves segments from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadManyByIdType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentReadManyByIdType>;
/**
 * Finds and retrieves first segment from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentFindFirstArgs} query - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadFirstType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentReadFirst(query: postgresPrisma.SegmentFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentReadFirstType>;
/**
 * Finds and retrieves first segment from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SegmentFindFirstOrThrowArgs} query - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadFirstorThrowType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentReadFirstorThrow(query: postgresPrisma.SegmentFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentReadFirstorThrowType>;
/**
 * Finds and retrieves segments from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentFindManyArgs} query - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadManyType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSegmentReadMany(query: postgresPrisma.SegmentFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentReadManyType>;
/**
 * Updates a segment in a database based on the provided data.
 *
 * @param {postgresPrisma.SegmentUpdateArgs} query - An object containing information for updating the segment.
 * @returns {Promise<srvcSegmentUpdateType>} - A Promise that resolves to the updated segment if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSegmentUpdate(query: postgresPrisma.SegmentUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentUpdateType>;
/**
 * Updates segments in a database based on the provided data.
 *
 * @param {postgresPrisma.SegmentUpdateManyArgs} query - An object containing information for updating the segment.
 * @returns {Promise<srvcSegmentUpdateManyType>} - A Promise that resolves to the updated segment if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSegmentUpdateMany(query: postgresPrisma.SegmentUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSegmentUpdateManyType>;
