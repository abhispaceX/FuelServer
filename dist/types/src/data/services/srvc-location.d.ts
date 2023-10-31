import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface CreateLocation {
    location: postgresPrisma.XOR<postgresPrisma.LocationCreateInput, postgresPrisma.LocationUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteLocation {
    location: postgresPrisma.LocationDeleteArgs;
    [key: string]: any;
}
export interface UpdateLocation {
    location: postgresPrisma.LocationUpdateArgs;
    [key: string]: any;
}
export interface ReadLocation {
    location: postgresPrisma.LocationFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateLocation} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createLocation(data: CreateLocation, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    addressId: string | null;
    lat: number | null;
    lon: number | null;
    isDeleted: boolean;
    LocationType: import("../prisma/generated/postgresClient").$Enums.LocationType;
    hierarcy: postgresPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteLocation} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteLocation(data: DeleteLocation, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    addressId: string | null;
    lat: number | null;
    lon: number | null;
    isDeleted: boolean;
    LocationType: import("../prisma/generated/postgresClient").$Enums.LocationType;
    hierarcy: postgresPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadLocation} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllLocation(data: ReadLocation, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    addressId: string | null;
    lat: number | null;
    lon: number | null;
    isDeleted: boolean;
    LocationType: import("../prisma/generated/postgresClient").$Enums.LocationType;
    hierarcy: postgresPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateLocation} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateLocation(data: UpdateLocation, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    addressId: string | null;
    lat: number | null;
    lon: number | null;
    isDeleted: boolean;
    LocationType: import("../prisma/generated/postgresClient").$Enums.LocationType;
    hierarcy: postgresPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
}>;
