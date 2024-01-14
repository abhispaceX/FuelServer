import { PostgresPrismaTransaction } from "./index";
import { Address, OperatingUnit, OperatingUnitType, Project, Segment, SegmentType, Trigger, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcOperatingUnitCreateType = OperatingUnit & {
    Address: Address | null;
} & {
    OperatingUnitType: OperatingUnitType | null;
} & {
    Project: Project;
} & {
    Segments: Segment[];
} & {
    SegmentTypes: SegmentType[];
} & {
    Triggers: Trigger[];
};
export type srvcOperatingUnitCreateManyType = srvcOperatingUnitCreateType[];
export type srvcOperatingUnitUpdateType = OperatingUnit & {
    Address: Address | null;
} & {
    OperatingUnitType: OperatingUnitType | null;
} & {
    Project: Project;
} & {
    Segments: Segment[];
} & {
    SegmentTypes: SegmentType[];
} & {
    Triggers: Trigger[];
};
export type srvcOperatingUnitUpdateManyType = srvcOperatingUnitUpdateType[];
export type srvcOperatingUnitDeleteType = OperatingUnit & {
    Address: Address | null;
} & {
    OperatingUnitType: OperatingUnitType | null;
} & {
    Project: Project;
} & {
    Segments: Segment[];
} & {
    SegmentTypes: SegmentType[];
} & {
    Triggers: Trigger[];
};
export type srvcOperatingUnitDeleteManyType = srvcOperatingUnitDeleteType[];
export type srvcOperatingUnitReadByIdType = (OperatingUnit & {
    Address: Address | null;
} & {
    OperatingUnitType: OperatingUnitType | null;
} & {
    Project: Project;
} & {
    Segments: Segment[];
} & {
    SegmentTypes: SegmentType[];
} & {
    Triggers: Trigger[];
}) | null;
export type srvcOperatingUnitReadManyByIdType = srvcOperatingUnitReadByIdType[];
export type srvcOperatingUnitReadType = (OperatingUnit & {
    Address?: Address | null;
} & {
    OperatingUnitType?: OperatingUnitType | null;
} & {
    Project?: Project;
} & {
    Segments?: Segment[];
} & {
    SegmentTypes?: SegmentType[];
} & {
    Triggers?: Trigger[];
}) | null;
export type srvcOperatingUnitReadManyType = (OperatingUnit & {
    Address?: Address | null;
} & {
    OperatingUnitType?: OperatingUnitType | null;
} & {
    Project?: Project;
} & {
    Segments?: Segment[];
} & {
    SegmentTypes?: SegmentType[];
} & {
    Triggers?: Trigger[];
})[];
export type srvcOperatingUnitReadFirstorThrowType = OperatingUnit & {
    Address?: Address | null;
} & {
    OperatingUnitType?: OperatingUnitType | null;
} & {
    Project?: Project;
} & {
    Segments?: Segment[];
} & {
    SegmentTypes?: SegmentType[];
} & {
    Triggers?: Trigger[];
};
export type srvcOperatingUnitReadFirstType = srvcOperatingUnitReadFirstorThrowType | null;
export declare function srvcOperatingUnitCacheByObject(operatingUnits: srvcOperatingUnitReadType[]): void;
/**
 * Creates an operatingUnit and an associated account in a database.
 *
 * @param {postgresPrisma.OperatingUnitCreateArgs} query - An object containing operatingUnit and account data.
 * @returns {Promise<srvcOperatingUnitCreateType>} - A Promise that resolves to the created operatingUnit.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcOperatingUnitCreate(query: postgresPrisma.OperatingUnitCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitCreateType>;
/**
 * Creates an operatingUnit and an associated account in a database.
 *
 * @param {postgresPrisma.OperatingUnitCreateManyArgs} query - An object containing operatingUnit and account data.
 * @returns {Promise<srvcOperatingUnitCreateManyType>} - A Promise that resolves to the created operatingUnit.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcOperatingUnitCreateMany(query: postgresPrisma.OperatingUnitCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitCreateManyType>;
/**
 * Deletes an operatingUnit, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OperatingUnitDeleteArgs} query - An object containing information related to the operatingUnit to be deleted.
 * @returns {Promise<srvcOperatingUnitDeleteType>} - A Promise that resolves to the deleted operatingUnit if successful.
 * @throws {Error} - If the operatingUnit or associated entities are not found or the operation is not valid.
 */
export declare function srvcOperatingUnitDelete(query: postgresPrisma.OperatingUnitDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitDeleteType>;
/**
 * Deletes an operatingUnit, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OperatingUnitDeleteManyArgs} query - An object containing information related to the operatingUnit to be deleted.
 * @returns {Promise<srvcOperatingUnitDeleteManyType>} - A Promise that resolves to the deleted operatingUnit if successful.
 * @throws {Error} - If the operatingUnit or associated entities are not found or the operation is not valid.
 */
export declare function srvcOperatingUnitDeleteMany(query: postgresPrisma.OperatingUnitDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitDeleteManyType>;
/**
 * Finds and retrieves an operatingUnit from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitFindUniqueArgs} query - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitRead(query: postgresPrisma.OperatingUnitFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitReadType>;
/**
 * Finds and retrieves an operatingUnit from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadByIdType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitReadByIdType>;
/**
 * Finds and retrieves operatingUnits from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadManyByIdType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitReadManyByIdType>;
/**
 * Finds and retrieves first operatingUnit from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitFindFirstArgs} query - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadFirstType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitReadFirst(query: postgresPrisma.OperatingUnitFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitReadFirstType>;
/**
 * Finds and retrieves first operatingUnit from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.OperatingUnitFindFirstOrThrowArgs} query - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadFirstorThrowType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitReadFirstorThrow(query: postgresPrisma.OperatingUnitFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitReadFirstorThrowType>;
/**
 * Finds and retrieves operatingUnits from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitFindManyArgs} query - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadManyType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitReadMany(query: postgresPrisma.OperatingUnitFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitReadManyType>;
/**
 * Updates a operatingUnit in a database based on the provided data.
 *
 * @param {postgresPrisma.OperatingUnitUpdateArgs} query - An object containing information for updating the operatingUnit.
 * @returns {Promise<srvcOperatingUnitUpdateType>} - A Promise that resolves to the updated operatingUnit if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcOperatingUnitUpdate(query: postgresPrisma.OperatingUnitUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitUpdateType>;
/**
 * Updates operatingUnits in a database based on the provided data.
 *
 * @param {postgresPrisma.OperatingUnitUpdateManyArgs} query - An object containing information for updating the operatingUnit.
 * @returns {Promise<srvcOperatingUnitUpdateManyType>} - A Promise that resolves to the updated operatingUnit if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcOperatingUnitUpdateMany(query: postgresPrisma.OperatingUnitUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitUpdateManyType>;
