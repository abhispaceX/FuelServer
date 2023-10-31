import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface CreateUser {
    user: postgresPrisma.XOR<postgresPrisma.UserCreateInput, postgresPrisma.UserUncheckedCreateInput>;
    address: postgresPrisma.XOR<postgresPrisma.AddressCreateInput, postgresPrisma.AddressUncheckedCreateInput>;
    location: postgresPrisma.XOR<postgresPrisma.LocationCreateInput, postgresPrisma.LocationUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteUser {
    user: postgresPrisma.UserDeleteArgs;
    [key: string]: any;
}
export interface UpdateUser {
    user: postgresPrisma.UserUpdateArgs;
    [key: string]: any;
}
export interface ReadUser {
    user: postgresPrisma.UserFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateUser} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createUser(data: CreateUser, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteUser} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteUser(data: DeleteUser, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadUser} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllUser(data: ReadUser, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateUser} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateUser(data: UpdateUser, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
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
}>;
