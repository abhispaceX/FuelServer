import { LocationRelation, SpaceRelation, PostgresPrismaTransaction, ProjectRelation, UserRelation } from "./index";
import { Address, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type AddressRelation = {
    id: string;
};
export declare const addressInclude: {
    select: {
        id: boolean;
    };
};
export type srvcAddressCreateType = Address & {
    Users: UserRelation[];
} & {
    Projects: ProjectRelation[];
} & {
    Spaces: SpaceRelation[];
} & {
    Locations: LocationRelation[];
};
export type srvcAddressCreateManyType = srvcAddressCreateType[];
export type srvcAddressUpdateType = Address & {
    Users: UserRelation[];
} & {
    Projects: ProjectRelation[];
} & {
    Spaces: SpaceRelation[];
} & {
    Locations: LocationRelation[];
};
export type srvcAddressUpdateManyType = srvcAddressUpdateType[];
export type srvcAddressDeleteType = Address & {
    Users: UserRelation[];
} & {
    Projects: ProjectRelation[];
} & {
    Spaces: SpaceRelation[];
} & {
    Locations: LocationRelation[];
};
export type srvcAddressDeleteManyType = srvcAddressDeleteType[];
export type srvcAddressReadByIdType = (Address & {
    Users: UserRelation[];
} & {
    Projects: ProjectRelation[];
} & {
    Spaces: SpaceRelation[];
} & {
    Locations: LocationRelation[];
}) | null;
export type srvcAddressReadManyByIdType = srvcAddressReadByIdType[];
export type srvcAddressReadType = (Address & {
    Users?: UserRelation[];
} & {
    Projects?: ProjectRelation[];
} & {
    Spaces?: SpaceRelation[];
} & {
    Locations?: LocationRelation[];
}) | null;
export type srvcAddressReadManyType = (Address & {
    Users?: UserRelation[];
} & {
    Projects?: ProjectRelation[];
} & {
    Spaces?: SpaceRelation[];
} & {
    Locations?: LocationRelation[];
})[];
export type srvcAddressReadFirstorThrowType = Address & {
    Users?: UserRelation[];
} & {
    Projects?: ProjectRelation[];
} & {
    Spaces?: SpaceRelation[];
} & {
    Locations?: LocationRelation[];
};
export type srvcAddressReadFirstType = srvcAddressReadFirstorThrowType | null;
export declare function srvcAddressCacheByObject(addresss: any[]): void;
/**
 * Creates an address and an associated account in a database.
 *
 * @param {postgresPrisma.AddressCreateArgs} query - An object containing address and account data.
 * @returns {Promise<srvcAddressCreateType>} - A Promise that resolves to the created address.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAddressCreate(query: postgresPrisma.AddressCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressCreateType>;
/**
 * Creates an address and an associated account in a database.
 *
 * @param {postgresPrisma.AddressCreateManyArgs} query - An object containing address and account data.
 * @returns {Promise<srvcAddressCreateManyType>} - A Promise that resolves to the created address.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAddressCreateMany(query: postgresPrisma.AddressCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressCreateManyType>;
/**
 * Deletes an address, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AddressDeleteArgs} query - An object containing information related to the address to be deleted.
 * @returns {Promise<srvcAddressDeleteType>} - A Promise that resolves to the deleted address if successful.
 * @throws {Error} - If the address or associated entities are not found or the operation is not valid.
 */
export declare function srvcAddressDelete(query: postgresPrisma.AddressDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressDeleteType>;
/**
 * Deletes an address, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AddressDeleteManyArgs} query - An object containing information related to the address to be deleted.
 * @returns {Promise<srvcAddressDeleteManyType>} - A Promise that resolves to the deleted address if successful.
 * @throws {Error} - If the address or associated entities are not found or the operation is not valid.
 */
export declare function srvcAddressDeleteMany(query: postgresPrisma.AddressDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressDeleteManyType>;
/**
 * Finds and retrieves an address from a database based on specified criteria.
 *
 * @param {postgresPrisma.AddressFindUniqueArgs} query - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAddressRead(query: postgresPrisma.AddressFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressReadType>;
/**
 * Finds and retrieves an address from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadByIdType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAddressReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressReadByIdType>;
/**
 * Finds and retrieves addresss from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadManyByIdType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAddressReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressReadManyByIdType>;
/**
 * Finds and retrieves first address from a database based on specified criteria.
 *
 * @param {postgresPrisma.AddressFindFirstArgs} query - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadFirstType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAddressReadFirst(query: postgresPrisma.AddressFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressReadFirstType>;
/**
 * Finds and retrieves first address from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.AddressFindFirstOrThrowArgs} query - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadFirstorThrowType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAddressReadFirstorThrow(query: postgresPrisma.AddressFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressReadFirstorThrowType>;
/**
 * Finds and retrieves addresss from a database based on specified criteria.
 *
 * @param {postgresPrisma.AddressFindManyArgs} query - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadManyType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAddressReadMany(query: postgresPrisma.AddressFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressReadManyType>;
/**
 * Updates a address in a database based on the provided data.
 *
 * @param {postgresPrisma.AddressUpdateArgs} query - An object containing information for updating the address.
 * @returns {Promise<srvcAddressUpdateType>} - A Promise that resolves to the updated address if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAddressUpdate(query: postgresPrisma.AddressUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressUpdateType>;
/**
 * Updates addresss in a database based on the provided data.
 *
 * @param {postgresPrisma.AddressUpdateManyArgs} query - An object containing information for updating the address.
 * @returns {Promise<srvcAddressUpdateManyType>} - A Promise that resolves to the updated address if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAddressUpdateMany(query: postgresPrisma.AddressUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcAddressUpdateManyType>;
