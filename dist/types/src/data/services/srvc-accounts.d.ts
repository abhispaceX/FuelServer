import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface CreateAccount {
    account: postgresPrisma.XOR<postgresPrisma.AccountCreateInput, postgresPrisma.AccountUncheckedCreateInput>;
    applicationAccessContext: postgresPrisma.XOR<postgresPrisma.ApplicationAccessContextCreateInput, postgresPrisma.ApplicationAccessContextUncheckedCreateInput> | Record<string, never>;
    applicationRoleContext: postgresPrisma.XOR<postgresPrisma.ApplicationRoleContextCreateInput, postgresPrisma.ApplicationRoleContextUncheckedCreateInput> | Record<string, never>;
    role: postgresPrisma.XOR<postgresPrisma.RoleCreateInput, postgresPrisma.RoleUncheckedCreateInput>;
    accessContext: postgresPrisma.XOR<postgresPrisma.AccessContextCreateInput, postgresPrisma.AccessContextUncheckedCreateInput> | Record<string, never>;
    user: postgresPrisma.XOR<postgresPrisma.UserCreateInput, postgresPrisma.UserUncheckedCreateInput>;
    address: postgresPrisma.XOR<postgresPrisma.AddressCreateInput, postgresPrisma.AddressUncheckedCreateInput>;
    location: postgresPrisma.XOR<postgresPrisma.LocationCreateInput, postgresPrisma.LocationUncheckedCreateInput> | Record<string, never>;
    [key: string]: any;
}
export interface DeleteAccount {
    account: postgresPrisma.AccountDeleteArgs;
    applicationAccessContext?: postgresPrisma.ApplicationAccessContextDeleteArgs;
    applicationRoleContext?: postgresPrisma.ApplicationRoleContextDeleteArgs;
    user?: postgresPrisma.UserDeleteArgs;
    [key: string]: any;
}
export interface UpdateAccount {
    account: postgresPrisma.AccountUpdateArgs;
    [key: string]: any;
}
export interface ReadAccount {
    account: postgresPrisma.AccountFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateAccount} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createAccount(data: CreateAccount, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    organizationId: string;
    email: string;
    passwordHash: string | null;
    salt: string | null;
    phoneNumber: string;
    userId: string;
    asset: string[];
    accessContextId: string;
    roleId: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteAccount} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteAccount(data: DeleteAccount, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<void>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadAccount} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllAccount(data: ReadAccount, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    organizationId: string;
    email: string;
    passwordHash: string | null;
    salt: string | null;
    phoneNumber: string;
    userId: string;
    asset: string[];
    accessContextId: string;
    roleId: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateAccount} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateAccount(data: UpdateAccount, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    organizationId: string;
    email: string;
    passwordHash: string | null;
    salt: string | null;
    phoneNumber: string;
    userId: string;
    asset: string[];
    accessContextId: string;
    roleId: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
