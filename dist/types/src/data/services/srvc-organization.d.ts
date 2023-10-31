import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export interface CreateOrganization {
    organization: postgresPrisma.XOR<postgresPrisma.OrganizationCreateInput, postgresPrisma.OrganizationUncheckedCreateInput>;
    account: postgresPrisma.XOR<postgresPrisma.AccountCreateInput, postgresPrisma.AccountUncheckedCreateInput>;
    applicationAccessContext: postgresPrisma.XOR<postgresPrisma.ApplicationAccessContextCreateInput, postgresPrisma.ApplicationAccessContextUncheckedCreateInput>;
    applicationRoleContext: postgresPrisma.XOR<postgresPrisma.ApplicationRoleContextCreateInput, postgresPrisma.ApplicationRoleContextUncheckedCreateInput>;
    role: postgresPrisma.XOR<postgresPrisma.RoleCreateInput, postgresPrisma.RoleUncheckedCreateInput>;
    accessContext: postgresPrisma.XOR<postgresPrisma.AccessContextCreateInput, postgresPrisma.AccessContextUncheckedCreateInput>;
    user: postgresPrisma.XOR<postgresPrisma.UserCreateInput, postgresPrisma.UserUncheckedCreateInput>;
    address: postgresPrisma.XOR<postgresPrisma.AddressCreateInput, postgresPrisma.AddressUncheckedCreateInput>;
    location: postgresPrisma.XOR<postgresPrisma.LocationCreateInput, postgresPrisma.LocationUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteOrganization {
    organization: postgresPrisma.OrganizationDeleteArgs;
    account?: postgresPrisma.AccountDeleteArgs;
    project?: postgresPrisma.ProjectDeleteArgs;
    vendor?: postgresPrisma.VendorDeleteArgs;
    [key: string]: any;
}
export interface UpdateOrganization {
    organization: postgresPrisma.OrganizationUpdateArgs;
    [key: string]: any;
}
export interface ReadOrganization {
    organization: postgresPrisma.OrganizationFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOrganization} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOrganization(data: CreateOrganization, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    serviceType: import("../prisma/generated/postgresClient").$Enums.ServiceType;
    asset: string[];
    item: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOrganization} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOrganization(data: DeleteOrganization, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    serviceType: import("../prisma/generated/postgresClient").$Enums.ServiceType;
    asset: string[];
    item: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadOrganization} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readAllOrganization(data: ReadOrganization, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    serviceType: import("../prisma/generated/postgresClient").$Enums.ServiceType;
    asset: string[];
    item: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateOrganization} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOrganization(data: UpdateOrganization, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    name: string;
    serviceType: import("../prisma/generated/postgresClient").$Enums.ServiceType;
    asset: string[];
    item: string[];
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
