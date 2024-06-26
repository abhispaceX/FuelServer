import { AddressRelation, PostgresPrismaTransaction } from "./index";
import { Location, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type LocationRelation = {
    id: string;
};
export declare const locationInclude: {
    select: {
        id: boolean;
    };
};
export type srvcLocationCreateType = Location & {
    Address: AddressRelation | null;
};
export type srvcLocationCreateManyType = srvcLocationCreateType[];
export type srvcLocationUpdateType = Location & {
    Address: AddressRelation | null;
};
export type srvcLocationUpdateManyType = srvcLocationUpdateType[];
export type srvcLocationDeleteType = Location & {
    Address: AddressRelation | null;
};
export type srvcLocationDeleteManyType = srvcLocationDeleteType[];
export type srvcLocationReadByIdType = (Location & {
    Address: AddressRelation | null;
}) | null;
export type srvcLocationReadManyByIdType = srvcLocationReadByIdType[];
export type srvcLocationReadType = (Location & {
    Address?: AddressRelation | null;
}) | null;
export type srvcLocationReadManyType = (Location & {
    Address?: AddressRelation | null;
})[];
export type srvcLocationReadFirstorThrowType = Location & {
    Address?: AddressRelation | null;
};
export type srvcLocationReadFirstType = srvcLocationReadFirstorThrowType | null;
export declare function srvcLocationCacheByObject(locations: any[]): void;
/**
 * Creates an location and an associated account in a database.
 *
 * @param {postgresPrisma.LocationCreateArgs} query - An object containing location and account data.
 * @returns {Promise<srvcLocationCreateType>} - A Promise that resolves to the created location.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcLocationCreate(query: postgresPrisma.LocationCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationCreateType>;
/**
 * Creates an location and an associated account in a database.
 *
 * @param {postgresPrisma.LocationCreateManyArgs} query - An object containing location and account data.
 * @returns {Promise<srvcLocationCreateManyType>} - A Promise that resolves to the created location.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcLocationCreateMany(query: postgresPrisma.LocationCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationCreateManyType>;
/**
 * Deletes an location, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.LocationDeleteArgs} query - An object containing information related to the location to be deleted.
 * @returns {Promise<srvcLocationDeleteType>} - A Promise that resolves to the deleted location if successful.
 * @throws {Error} - If the location or associated entities are not found or the operation is not valid.
 */
export declare function srvcLocationDelete(query: postgresPrisma.LocationDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationDeleteType>;
/**
 * Deletes an location, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.LocationDeleteManyArgs} query - An object containing information related to the location to be deleted.
 * @returns {Promise<srvcLocationDeleteManyType>} - A Promise that resolves to the deleted location if successful.
 * @throws {Error} - If the location or associated entities are not found or the operation is not valid.
 */
export declare function srvcLocationDeleteMany(query: postgresPrisma.LocationDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationDeleteManyType>;
/**
 * Finds and retrieves an location from a database based on specified criteria.
 *
 * @param {postgresPrisma.LocationFindUniqueArgs} query - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcLocationRead(query: postgresPrisma.LocationFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationReadType>;
/**
 * Finds and retrieves an location from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadByIdType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcLocationReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationReadByIdType>;
/**
 * Finds and retrieves locations from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadManyByIdType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcLocationReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationReadManyByIdType>;
/**
 * Finds and retrieves first location from a database based on specified criteria.
 *
 * @param {postgresPrisma.LocationFindFirstArgs} query - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadFirstType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcLocationReadFirst(query: postgresPrisma.LocationFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationReadFirstType>;
/**
 * Finds and retrieves first location from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.LocationFindFirstOrThrowArgs} query - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadFirstorThrowType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcLocationReadFirstorThrow(query: postgresPrisma.LocationFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationReadFirstorThrowType>;
/**
 * Finds and retrieves locations from a database based on specified criteria.
 *
 * @param {postgresPrisma.LocationFindManyArgs} query - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadManyType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcLocationReadMany(query: postgresPrisma.LocationFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationReadManyType>;
/**
 * Updates a location in a database based on the provided data.
 *
 * @param {postgresPrisma.LocationUpdateArgs} query - An object containing information for updating the location.
 * @returns {Promise<srvcLocationUpdateType>} - A Promise that resolves to the updated location if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcLocationUpdate(query: postgresPrisma.LocationUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationUpdateType>;
/**
 * Updates locations in a database based on the provided data.
 *
 * @param {postgresPrisma.LocationUpdateManyArgs} query - An object containing information for updating the location.
 * @returns {Promise<srvcLocationUpdateManyType>} - A Promise that resolves to the updated location if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcLocationUpdateMany(query: postgresPrisma.LocationUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcLocationUpdateManyType>;
