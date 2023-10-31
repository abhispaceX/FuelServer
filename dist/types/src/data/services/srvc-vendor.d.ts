import { PrismaClient as postgresClient, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { PrismaClient as mongoClient } from "../prisma/generated/mongoClient";
export interface CreateOneVendor {
    vendor: postgresPrisma.VendorCreateArgs;
    [key: string]: any;
}
export interface DeleteOneVendor {
    vendor: postgresPrisma.VendorDeleteArgs;
    [key: string]: any;
}
export interface DeleteManyVendors {
    vendor: postgresPrisma.VendorDeleteManyArgs;
    [key: string]: any;
}
export interface UpdateOneVendor {
    vendor: postgresPrisma.VendorUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyVendor {
    vendor: postgresPrisma.VendorUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneVendor {
    vendor: postgresPrisma.VendorFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyVendor {
    vendor: postgresPrisma.VendorFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneVendor} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneVendor(data: CreateOneVendor, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    organizationId: string;
    name: string;
    vendorTypeId: string | null;
    industry: import("../prisma/generated/postgresClient").$Enums.Industry;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyVendor} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyVendors(data: CreateOneVendor[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneVendor} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneVendor(data: DeleteOneVendor, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    organizationId: string;
    name: string;
    vendorTypeId: string | null;
    industry: import("../prisma/generated/postgresClient").$Enums.Industry;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyVendors} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyVendor(data: DeleteOneVendor[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a vendor from a database based on specified criteria.
 *
 * @param {ReadOneVendor} data - An object containing search criteria and options for vendor retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneVendor(data: ReadOneVendor, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    organizationId: string;
    name: string;
    vendorTypeId: string | null;
    industry: import("../prisma/generated/postgresClient").$Enums.Industry;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves vendors from a database based on specified criteria.
 *
 * @param {ReadManyVendor} data - An object containing search criteria and options for vendor retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyVendor(data: ReadManyVendor, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    organizationId: string;
    name: string;
    vendorTypeId: string | null;
    industry: import("../prisma/generated/postgresClient").$Enums.Industry;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a vendor in a database based on the provided data.
 *
 * @param {UpdateOneVendor} data - An object containing information for updating the vendor.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated vendor if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneVendor(data: UpdateOneVendor, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    organizationId: string;
    name: string;
    vendorTypeId: string | null;
    industry: import("../prisma/generated/postgresClient").$Enums.Industry;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates vendors in a database based on the provided data.
 *
 * @param {UpdateManyVendor} data - An object containing information for updating the vendor.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated vendor if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyVendor(data: UpdateManyVendor, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<postgresPrisma.BatchPayload>;
