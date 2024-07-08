import { Vendor, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
import { ClusterRelation, PostgresPrismaTransaction, VendorAuthTokenRelation } from "./index";
export type VendorRelation = {
    id: string;
    name: string;
    clusterId: string;
};
export declare const vendorInclude: {
    select: {
        id: boolean;
        name: boolean;
        clusterId: boolean;
    };
};
export type srvcVendorCreateType = Vendor & {
    Cluster: ClusterRelation;
} & {
    VendorAuthToken: VendorAuthTokenRelation | null;
};
export type srvcVendorCreateManyType = srvcVendorCreateType[];
export type srvcVendorUpdateType = Vendor & {
    Cluster: ClusterRelation;
} & {
    VendorAuthToken: VendorAuthTokenRelation | null;
};
export type srvcVendorUpdateManyType = srvcVendorUpdateType[];
export type srvcVendorDeleteType = Vendor & {
    Cluster: ClusterRelation;
} & {
    VendorAuthToken: VendorAuthTokenRelation | null;
};
export type srvcVendorDeleteManyType = srvcVendorDeleteType[];
export type srvcVendorReadByIdType = (Vendor & {
    Cluster: ClusterRelation;
} & {
    VendorAuthToken: VendorAuthTokenRelation | null;
}) | null;
export type srvcVendorReadManyByIdType = srvcVendorReadByIdType[];
export type srvcVendorReadType = (Vendor & {
    Cluster?: ClusterRelation;
} & {
    VendorAuthToken?: VendorAuthTokenRelation | null;
}) | null;
export type srvcVendorReadManyType = (Vendor & {
    Cluster?: ClusterRelation;
} & {
    VendorAuthToken?: VendorAuthTokenRelation | null;
})[];
export type srvcVendorReadFirstorThrowType = Vendor & {
    Cluster?: ClusterRelation;
} & {
    VendorAuthToken?: VendorAuthTokenRelation | null;
};
export type srvcVendorReadFirstType = srvcVendorReadFirstorThrowType | null;
export declare function srvcVendorCacheByObject(vendors: any[]): void;
/**
 * Creates an vendor and an associated account in a database.
 *
 * @param {postgresPrisma.VendorCreateArgs} query - An object containing vendor and account data.
 * @returns {Promise<srvcVendorCreateType>} - A Promise that resolves to the created vendor.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcVendorCreate(query: postgresPrisma.VendorCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorCreateType>;
/**
 * Creates an vendor and an associated account in a database.
 *
 * @param {postgresPrisma.VendorCreateManyArgs} query - An object containing vendor and account data.
 * @returns {Promise<srvcVendorCreateManyType>} - A Promise that resolves to the created vendor.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcVendorCreateMany(query: postgresPrisma.VendorCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorCreateManyType>;
/**
 * Deletes an vendor, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.VendorDeleteArgs} query - An object containing information related to the vendor to be deleted.
 * @returns {Promise<srvcVendorDeleteType>} - A Promise that resolves to the deleted vendor if successful.
 * @throws {Error} - If the vendor or associated entities are not found or the operation is not valid.
 */
export declare function srvcVendorDelete(query: postgresPrisma.VendorDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorDeleteType>;
/**
 * Deletes an vendor, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.VendorDeleteManyArgs} query - An object containing information related to the vendor to be deleted.
 * @returns {Promise<srvcVendorDeleteManyType>} - A Promise that resolves to the deleted vendor if successful.
 * @throws {Error} - If the vendor or associated entities are not found or the operation is not valid.
 */
export declare function srvcVendorDeleteMany(query: postgresPrisma.VendorDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorDeleteManyType>;
/**
 * Finds and retrieves an vendor from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorFindUniqueArgs} query - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorRead(query: postgresPrisma.VendorFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorReadType>;
/**
 * Finds and retrieves an vendor from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadByIdType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorReadByIdType | null>;
/**
 * Finds and retrieves vendors from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadManyByIdType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorReadManyByIdType>;
/**
 * Finds and retrieves first vendor from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorFindFirstArgs} query - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadFirstType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorReadFirst(query: postgresPrisma.VendorFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorReadFirstType>;
/**
 * Finds and retrieves first vendor from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.VendorFindFirstOrThrowArgs} query - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadFirstorThrowType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorReadFirstorThrow(query: postgresPrisma.VendorFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorReadFirstorThrowType>;
/**
 * Finds and retrieves vendors from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorFindManyArgs} query - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadManyType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcVendorReadMany(query: postgresPrisma.VendorFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorReadManyType>;
/**
 * Updates a vendor in a database based on the provided data.
 *
 * @param {postgresPrisma.VendorUpdateArgs} query - An object containing information for updating the vendor.
 * @returns {Promise<srvcVendorUpdateType>} - A Promise that resolves to the updated vendor if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcVendorUpdate(query: postgresPrisma.VendorUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorUpdateType>;
/**
 * Updates vendors in a database based on the provided data.
 *
 * @param {postgresPrisma.VendorUpdateManyArgs} query - An object containing information for updating the vendor.
 * @returns {Promise<srvcVendorUpdateManyType>} - A Promise that resolves to the updated vendor if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcVendorUpdateMany(query: postgresPrisma.VendorUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcVendorUpdateManyType>;
