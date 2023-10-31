import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface CreateAddress {
    address: postgresPrisma.XOR<postgresPrisma.AddressCreateInput, postgresPrisma.AddressUncheckedCreateInput>;
    location: postgresPrisma.XOR<postgresPrisma.LocationCreateInput, postgresPrisma.LocationUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteAddress {
    address: postgresPrisma.AddressDeleteArgs;
    location?: postgresPrisma.LocationDeleteArgs;
    [key: string]: any;
}
export interface UpdateAddress {
    address: postgresPrisma.AddressUpdateArgs;
    [key: string]: any;
}
export interface ReadAddress {
    address: postgresPrisma.AddressFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateAddress} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createAddress(data: CreateAddress, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    house: string | null;
    block: string | null;
    street: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    zip: number;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteAddress} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteAddress(data: DeleteAddress, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    User: {
        id: string;
        silhouetteId: string | null;
        firstName: string;
        lastName: string;
        dob: Date | null;
        occupation: import("../prisma/generated/postgresClient").$Enums.Occupation | null;
        profileStatus: boolean | null;
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Project: {
        id: string;
        name: string;
        description: string | null;
        status: boolean | null;
        projectTypeId: string | null;
        assets: string[];
        accessCategory: string | null;
        installationDate: Date | null;
        serviceReport: string | null;
        isLocked: boolean;
        isDeleted: boolean;
        organizationId: string;
        addressId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    OperatingUnit: {
        operatingUnitId: string;
        projectId: string;
        name: string;
        operatingUnitTypeId: string | null;
        assets: string[];
        addressId: string | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[];
    Location: {
        id: string;
        addressId: string | null;
        lat: number | null;
        lon: number | null;
        isDeleted: boolean;
        LocationType: import("../prisma/generated/postgresClient").$Enums.LocationType;
        hierarcy: postgresPrisma.JsonValue;
        createdAt: Date;
        updatedAt: Date;
    }[];
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        User: number;
        Project: number;
        OperatingUnit: number;
        Location: number;
    };
    isDeleted: boolean;
    house: string | null;
    block: string | null;
    street: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    zip: number;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadAddress} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllAddress(data: ReadAddress, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    house: string | null;
    block: string | null;
    street: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    zip: number;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateAddress} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateAddress(data: UpdateAddress, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    house: string | null;
    block: string | null;
    street: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    zip: number;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
