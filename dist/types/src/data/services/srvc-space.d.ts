import { AddressRelation, PostgresPrismaTransaction, ProjectRelation, SegmentRelation } from "./index";
import { Space, SpaceType, SegmentType, Trigger, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type SpaceRelation = {
    id: string;
    name: string;
    projectId: string;
};
export declare const spaceInclude: {
    select: {
        id: boolean;
        name: boolean;
        projectId: boolean;
    };
};
export type srvcSpaceCreateType = Space & {
    Address: AddressRelation | null;
} & {
    SpaceType: SpaceType | null;
} & {
    Project: ProjectRelation;
} & {
    Segments: SegmentRelation[];
} & {
    SegmentTypes: SegmentType[];
} & {
    Triggers: Trigger[];
};
export type srvcSpaceCreateManyType = srvcSpaceCreateType[];
export type srvcSpaceUpdateType = Space & {
    Address: AddressRelation | null;
} & {
    SpaceType: SpaceType | null;
} & {
    Project: ProjectRelation;
} & {
    Segments: SegmentRelation[];
} & {
    SegmentTypes: SegmentType[];
} & {
    Triggers: Trigger[];
};
export type srvcSpaceUpdateManyType = srvcSpaceUpdateType[];
export type srvcSpaceDeleteType = Space & {
    Address: AddressRelation | null;
} & {
    SpaceType: SpaceType | null;
} & {
    Project: ProjectRelation;
} & {
    Segments: SegmentRelation[];
} & {
    SegmentTypes: SegmentType[];
} & {
    Triggers: Trigger[];
};
export type srvcSpaceDeleteManyType = srvcSpaceDeleteType[];
export type srvcSpaceReadByIdType = (Space & {
    Address: AddressRelation | null;
} & {
    SpaceType: SpaceType | null;
} & {
    Project: ProjectRelation;
} & {
    Segments: SegmentRelation[];
} & {
    SegmentTypes: SegmentType[];
} & {
    Triggers: Trigger[];
}) | null;
export type srvcSpaceReadManyByIdType = srvcSpaceReadByIdType[];
export type srvcSpaceReadType = (Space & {
    Address?: AddressRelation | null;
} & {
    SpaceType?: SpaceType | null;
} & {
    Project?: ProjectRelation;
} & {
    Segments?: SegmentRelation[];
} & {
    SegmentTypes?: SegmentType[];
} & {
    Triggers?: Trigger[];
}) | null;
export type srvcSpaceReadManyType = (Space & {
    Address?: AddressRelation | null;
} & {
    SpaceType?: SpaceType | null;
} & {
    Project?: ProjectRelation;
} & {
    Segments?: SegmentRelation[];
} & {
    SegmentTypes?: SegmentType[];
} & {
    Triggers?: Trigger[];
})[];
export type srvcSpaceReadFirstorThrowType = Space & {
    Address?: AddressRelation | null;
} & {
    SpaceType?: SpaceType | null;
} & {
    Project?: ProjectRelation;
} & {
    Segments?: SegmentRelation[];
} & {
    SegmentTypes?: SegmentType[];
} & {
    Triggers?: Trigger[];
};
export type srvcSpaceReadFirstType = srvcSpaceReadFirstorThrowType | null;
export declare function srvcSpaceCacheByObject(spaces: any[]): void;
/**
 * Creates an space and an associated account in a database.
 *
 * @param {postgresPrisma.SpaceCreateArgs} query - An object containing space and account data.
 * @returns {Promise<srvcSpaceCreateType>} - A Promise that resolves to the created space.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSpaceCreate(query: postgresPrisma.SpaceCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceCreateType>;
/**
 * Creates an space and an associated account in a database.
 *
 * @param {postgresPrisma.SpaceCreateManyArgs} query - An object containing space and account data.
 * @returns {Promise<srvcSpaceCreateManyType>} - A Promise that resolves to the created space.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcSpaceCreateMany(query: postgresPrisma.SpaceCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceCreateManyType>;
/**
 * Deletes an space, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SpaceDeleteArgs} query - An object containing information related to the space to be deleted.
 * @returns {Promise<srvcSpaceDeleteType>} - A Promise that resolves to the deleted space if successful.
 * @throws {Error} - If the space or associated entities are not found or the operation is not valid.
 */
export declare function srvcSpaceDelete(query: postgresPrisma.SpaceDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceDeleteType>;
/**
 * Deletes an space, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SpaceDeleteManyArgs} query - An object containing information related to the space to be deleted.
 * @returns {Promise<srvcSpaceDeleteManyType>} - A Promise that resolves to the deleted space if successful.
 * @throws {Error} - If the space or associated entities are not found or the operation is not valid.
 */
export declare function srvcSpaceDeleteMany(query: postgresPrisma.SpaceDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceDeleteManyType>;
/**
 * Finds and retrieves an space from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceFindUniqueArgs} query - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceRead(query: postgresPrisma.SpaceFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceReadType>;
/**
 * Finds and retrieves an space from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadByIdType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceReadByIdType>;
/**
 * Finds and retrieves spaces from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadManyByIdType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceReadManyByIdType>;
/**
 * Finds and retrieves first space from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceFindFirstArgs} query - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadFirstType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceReadFirst(query: postgresPrisma.SpaceFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceReadFirstType>;
/**
 * Finds and retrieves first space from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SpaceFindFirstOrThrowArgs} query - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadFirstorThrowType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceReadFirstorThrow(query: postgresPrisma.SpaceFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceReadFirstorThrowType>;
/**
 * Finds and retrieves spaces from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceFindManyArgs} query - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadManyType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcSpaceReadMany(query: postgresPrisma.SpaceFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceReadManyType>;
/**
 * Updates a space in a database based on the provided data.
 *
 * @param {postgresPrisma.SpaceUpdateArgs} query - An object containing information for updating the space.
 * @returns {Promise<srvcSpaceUpdateType>} - A Promise that resolves to the updated space if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSpaceUpdate(query: postgresPrisma.SpaceUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceUpdateType>;
/**
 * Updates spaces in a database based on the provided data.
 *
 * @param {postgresPrisma.SpaceUpdateManyArgs} query - An object containing information for updating the space.
 * @returns {Promise<srvcSpaceUpdateManyType>} - A Promise that resolves to the updated space if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcSpaceUpdateMany(query: postgresPrisma.SpaceUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcSpaceUpdateManyType>;
