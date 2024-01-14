import { PostgresPrismaTransaction } from "./index";
import { OperatingUnit, OperatingUnitType, Project, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcOperatingUnitTypeCreateType = OperatingUnitType & {
    OperatingUnits: OperatingUnit[];
} & {
    Project: Project;
};
export type srvcOperatingUnitTypeCreateManyType = srvcOperatingUnitTypeCreateType[];
export type srvcOperatingUnitTypeUpdateType = OperatingUnitType & {
    OperatingUnits: OperatingUnit[];
} & {
    Project: Project;
};
export type srvcOperatingUnitTypeUpdateManyType = srvcOperatingUnitTypeUpdateType[];
export type srvcOperatingUnitTypeDeleteType = OperatingUnitType & {
    OperatingUnits: OperatingUnit[];
} & {
    Project: Project;
};
export type srvcOperatingUnitTypeDeleteManyType = srvcOperatingUnitTypeDeleteType[];
export type srvcOperatingUnitTypeReadByIdType = (OperatingUnitType & {
    OperatingUnits: OperatingUnit[];
} & {
    Project: Project;
}) | null;
export type srvcOperatingUnitTypeReadManyByIdType = srvcOperatingUnitTypeReadByIdType[];
export type srvcOperatingUnitTypeReadType = (OperatingUnitType & {
    OperatingUnits?: OperatingUnit[];
} & {
    Project?: Project;
}) | null;
export type srvcOperatingUnitTypeReadManyType = (OperatingUnitType & {
    OperatingUnits?: OperatingUnit[];
} & {
    Project?: Project;
})[];
export type srvcOperatingUnitTypeReadFirstorThrowType = OperatingUnitType & {
    OperatingUnits?: OperatingUnit[];
} & {
    Project?: Project;
};
export type srvcOperatingUnitTypeReadFirstType = srvcOperatingUnitTypeReadFirstorThrowType | null;
export declare function srvcOperatingUnitTypeCacheByObject(operatingUnitTypes: srvcOperatingUnitTypeReadType[]): void;
/**
 * Creates an operatingUnitType and an associated account in a database.
 *
 * @param {postgresPrisma.OperatingUnitTypeCreateArgs} query - An object containing operatingUnitType and account data.
 * @returns {Promise<srvcOperatingUnitTypeCreateType>} - A Promise that resolves to the created operatingUnitType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcOperatingUnitTypeCreate(query: postgresPrisma.OperatingUnitTypeCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeCreateType>;
/**
 * Creates an operatingUnitType and an associated account in a database.
 *
 * @param {postgresPrisma.OperatingUnitTypeCreateManyArgs} query - An object containing operatingUnitType and account data.
 * @returns {Promise<srvcOperatingUnitTypeCreateManyType>} - A Promise that resolves to the created operatingUnitType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcOperatingUnitTypeCreateMany(query: postgresPrisma.OperatingUnitTypeCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeCreateManyType>;
/**
 * Deletes an operatingUnitType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OperatingUnitTypeDeleteArgs} query - An object containing information related to the operatingUnitType to be deleted.
 * @returns {Promise<srvcOperatingUnitTypeDeleteType>} - A Promise that resolves to the deleted operatingUnitType if successful.
 * @throws {Error} - If the operatingUnitType or associated entities are not found or the operation is not valid.
 */
export declare function srvcOperatingUnitTypeDelete(query: postgresPrisma.OperatingUnitTypeDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeDeleteType>;
/**
 * Deletes an operatingUnitType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OperatingUnitTypeDeleteManyArgs} query - An object containing information related to the operatingUnitType to be deleted.
 * @returns {Promise<srvcOperatingUnitTypeDeleteManyType>} - A Promise that resolves to the deleted operatingUnitType if successful.
 * @throws {Error} - If the operatingUnitType or associated entities are not found or the operation is not valid.
 */
export declare function srvcOperatingUnitTypeDeleteMany(query: postgresPrisma.OperatingUnitTypeDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeDeleteManyType>;
/**
 * Finds and retrieves an operatingUnitType from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitTypeFindUniqueArgs} query - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitTypeRead(query: postgresPrisma.OperatingUnitTypeFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeReadType>;
/**
 * Finds and retrieves an operatingUnitType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadByIdType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitTypeReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeReadByIdType>;
/**
 * Finds and retrieves operatingUnitTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadManyByIdType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitTypeReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeReadManyByIdType>;
/**
 * Finds and retrieves first operatingUnitType from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitTypeFindFirstArgs} query - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadFirstType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitTypeReadFirst(query: postgresPrisma.OperatingUnitTypeFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeReadFirstType>;
/**
 * Finds and retrieves first operatingUnitType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.OperatingUnitTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadFirstorThrowType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitTypeReadFirstorThrow(query: postgresPrisma.OperatingUnitTypeFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeReadFirstorThrowType>;
/**
 * Finds and retrieves operatingUnitTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitTypeFindManyArgs} query - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadManyType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcOperatingUnitTypeReadMany(query: postgresPrisma.OperatingUnitTypeFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeReadManyType>;
/**
 * Updates a operatingUnitType in a database based on the provided data.
 *
 * @param {postgresPrisma.OperatingUnitTypeUpdateArgs} query - An object containing information for updating the operatingUnitType.
 * @returns {Promise<srvcOperatingUnitTypeUpdateType>} - A Promise that resolves to the updated operatingUnitType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcOperatingUnitTypeUpdate(query: postgresPrisma.OperatingUnitTypeUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeUpdateType>;
/**
 * Updates operatingUnitTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.OperatingUnitTypeUpdateManyArgs} query - An object containing information for updating the operatingUnitType.
 * @returns {Promise<srvcOperatingUnitTypeUpdateManyType>} - A Promise that resolves to the updated operatingUnitType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcOperatingUnitTypeUpdateMany(query: postgresPrisma.OperatingUnitTypeUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcOperatingUnitTypeUpdateManyType>;
