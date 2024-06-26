import { PostgresPrismaTransaction, VendorRelation } from "./index";
import { VendorAuthToken, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type VendorAuthTokenRelation = {
    id: string;
    vendorId: string;
};
export declare const vendorAuthTokenInclude: {
    select: {
        id: boolean;
        vendorId: boolean;
    };
};
export type srvcVendorAuthTokenCreateType = VendorAuthToken & {
    Vendor: VendorRelation;
};
export type srvcVendorAuthTokenCreateManyType = srvcVendorAuthTokenCreateType[];
export type srvcVendorAuthTokenUpdateType = VendorAuthToken & {
    Vendor: VendorRelation;
};
export type srvcVendorAuthTokenUpdateManyType = srvcVendorAuthTokenUpdateType[];
export type srvcVendorAuthTokenDeleteType = VendorAuthToken & {
    Vendor: VendorRelation;
};
export type srvcVendorAuthTokenDeleteManyType = srvcVendorAuthTokenDeleteType[];
export type srvcVendorAuthTokenReadByIdType = (VendorAuthToken & {
    Vendor: VendorRelation;
}) | null;
export type srvcVendorAuthTokenReadManyByIdType = srvcVendorAuthTokenReadByIdType[];
export type srvcVendorAuthTokenReadType = (VendorAuthToken & {
    Vendor?: VendorRelation;
}) | null;
export type srvcVendorAuthTokenReadManyType = (VendorAuthToken & {
    Vendor?: VendorRelation;
})[];
export type srvcVendorAuthTokenReadFirstorThrowType = VendorAuthToken & {
    Vendor?: VendorRelation;
};
export type srvcVendorAuthTokenReadFirstType = srvcVendorAuthTokenReadFirstorThrowType | null;
export declare function srvcVendorAuthTokenCacheByObject(vendorAuthTokens: any[]): void;
/**
 * Creates an vendorAuthToken and an associated account in a database.
 *
 * @param {postgresPrisma.VendorAuthTokenCreateArgs} query - An object containing vendorAuthToken and account data.
 * @returns {Promise<srvcVendorAuthTokenCreateType>} - A Promise that resolves to the created vendorAuthToken.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcVendorAuthTokenCreate(query: postgresPrisma.VendorAuthTokenCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenCreateType>;
/**
 * Creates an vendorAuthToken and an associated account in a database.
 *
 * @param {postgresPrisma.VendorAuthTokenCreateManyArgs} query - An object containing vendorAuthToken and account data.
 * @returns {Promise<srvcVendorAuthTokenCreateManyType>} - A Promise that resolves to the created vendorAuthToken.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcVendorAuthTokenCreateMany(query: postgresPrisma.VendorAuthTokenCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenCreateManyType>;
/**
 * Deletes an vendorAuthToken, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.VendorAuthTokenDeleteArgs} query - An object containing information related to the vendorAuthToken to be deleted.
 * @returns {Promise<srvcVendorAuthTokenDeleteType>} - A Promise that resolves to the deleted vendorAuthToken if successful.
 * @throws {Error} - If the vendorAuthToken or associated entities are not found or the operation is not valid.
 */
export declare function srvcVendorAuthTokenDelete(query: postgresPrisma.VendorAuthTokenDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenDeleteType>;
/**
 * Deletes an vendorAuthToken, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.VendorAuthTokenDeleteManyArgs} query - An object containing information related to the vendorAuthToken to be deleted.
 * @returns {Promise<srvcVendorAuthTokenDeleteManyType>} - A Promise that resolves to the deleted vendorAuthToken if successful.
 * @throws {Error} - If the vendorAuthToken or associated entities are not found or the operation is not valid.
 */
export declare function srvcVendorAuthTokenDeleteMany(query: postgresPrisma.VendorAuthTokenDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenDeleteManyType>;
/**
 * Finds and retrieves an vendorAuthToken from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorAuthTokenFindUniqueArgs} query - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorAuthTokenRead(query: postgresPrisma.VendorAuthTokenFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenReadType>;
/**
 * Finds and retrieves an vendorAuthToken from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadByIdType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorAuthTokenReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenReadByIdType>;
/**
 * Finds and retrieves vendorAuthTokens from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadManyByIdType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorAuthTokenReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenReadManyByIdType>;
/**
 * Finds and retrieves first vendorAuthToken from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorAuthTokenFindFirstArgs} query - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadFirstType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorAuthTokenReadFirst(query: postgresPrisma.VendorAuthTokenFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenReadFirstType>;
/**
 * Finds and retrieves first vendorAuthToken from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.VendorAuthTokenFindFirstOrThrowArgs} query - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadFirstorThrowType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorAuthTokenReadFirstorThrow(query: postgresPrisma.VendorAuthTokenFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenReadFirstorThrowType>;
/**
 * Finds and retrieves vendorAuthTokens from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorAuthTokenFindManyArgs} query - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadManyType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorAuthTokenReadMany(query: postgresPrisma.VendorAuthTokenFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenReadManyType>;
/**
 * Updates a vendorAuthToken in a database based on the provided data.
 *
 * @param {postgresPrisma.VendorAuthTokenUpdateArgs} query - An object containing information for updating the vendorAuthToken.
 * @returns {Promise<srvcVendorAuthTokenUpdateType>} - A Promise that resolves to the updated vendorAuthToken if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcVendorAuthTokenUpdate(query: postgresPrisma.VendorAuthTokenUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenUpdateType>;
/**
 * Updates vendorAuthTokens in a database based on the provided data.
 *
 * @param {postgresPrisma.VendorAuthTokenUpdateManyArgs} query - An object containing information for updating the vendorAuthToken.
 * @returns {Promise<srvcVendorAuthTokenUpdateManyType>} - A Promise that resolves to the updated vendorAuthToken if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcVendorAuthTokenUpdateMany(query: postgresPrisma.VendorAuthTokenUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorAuthTokenUpdateManyType>;
