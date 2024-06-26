import { $Enums, Parameter, Prisma, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { MongoPrismaTransaction, operationType, srvcClusterReadByIdType, srvcVendorReadByIdType } from "./index";
export type ParameterRelation = {
    id: string;
    name: string;
    type: $Enums.VariableType;
    value: Prisma.JsonValue;
    vendorId: string;
};
export declare const parameterInclude: {
    select: {
        id: boolean;
        name: boolean;
        type: boolean;
        value: boolean;
        vendorId: boolean;
    };
};
export type srvcParameterCreateType = Parameter;
export type srvcParameterCreateManyType = srvcParameterCreateType[];
export type srvcParameterUpdateType = Parameter;
export type srvcParameterUpdateManyType = srvcParameterUpdateType[];
export type srvcParameterDeleteType = Parameter;
export type srvcParameterDeleteManyType = srvcParameterDeleteType[];
export type srvcParameterReadByIdType = Parameter | null;
export type srvcParameterReadManyByIdType = srvcParameterReadByIdType[];
export type srvcParameterReadType = Parameter | null;
export type srvcParameterReadManyType = Parameter[];
export type srvcParameterReadFirstorThrowType = Parameter;
export type srvcParameterReadFirstType = srvcParameterReadFirstorThrowType | null;
export declare function srvcParameterUpdateCluster(cluster: srvcClusterReadByIdType & {
    VendorIds: string[];
    AccountIds: string[];
    ProjectIds: string[];
}): Promise<import("./srvc-cluster").srvcClusterUpdateType>;
export declare function srvcParameterUpdateVendor(vendor: srvcVendorReadByIdType): Promise<import("./srvc-vendor").srvcVendorUpdateType>;
export declare function srvcParameterCache(parameter: srvcParameterReadType, operation: operationType): void;
export declare function srvcParameterCacheById(parameterIds: string[]): void;
export declare function srvcParameterCacheByObject(parameters: any[]): void;
/**
 * Creates an parameter and an associated account in a database.
 *
 * @param {mongoPrisma.ParameterCreateArgs} query - An object containing parameter and account data.
 * @returns {Promise<srvcParameterCreateType>} - A Promise that resolves to the created parameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcParameterCreate(query: mongoPrisma.ParameterCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterCreateType>;
/**
 * Creates an parameter and an associated account in a database.
 *
 * @param {mongoPrisma.ParameterCreateManyArgs} query - An object containing parameter and account data.
 * @returns {Promise<srvcParameterCreateManyType>} - A Promise that resolves to the created parameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcParameterCreateMany(query: mongoPrisma.ParameterCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterCreateManyType>;
/**
 * Deletes an parameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ParameterDeleteArgs} query - An object containing information related to the parameter to be deleted.
 * @returns {Promise<srvcParameterDeleteType>} - A Promise that resolves to the deleted parameter if successful.
 * @throws {Error} - If the parameter or associated entities are not found or the operation is not valid.
 */
export declare function srvcParameterDelete(query: mongoPrisma.ParameterDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterDeleteType>;
/**
 * Deletes an parameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ParameterDeleteManyArgs} query - An object containing information related to the parameter to be deleted.
 * @returns {Promise<srvcParameterDeleteManyType>} - A Promise that resolves to the deleted parameter if successful.
 * @throws {Error} - If the parameter or associated entities are not found or the operation is not valid.
 */
export declare function srvcParameterDeleteMany(query: mongoPrisma.ParameterDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterDeleteManyType>;
/**
 * Finds and retrieves an parameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ParameterFindUniqueArgs} query - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcParameterRead(query: mongoPrisma.ParameterFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterReadType>;
/**
 * Finds and retrieves an parameter from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadByIdType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcParameterReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterReadByIdType>;
/**
 * Finds and retrieves parameters from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadManyByIdType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcParameterReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcParameterReadManyByIdType>;
/**
 * Finds and retrieves first parameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ParameterFindFirstArgs} query - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadFirstType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcParameterReadFirst(query: mongoPrisma.ParameterFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterReadFirstType>;
/**
 * Finds and retrieves first parameter from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ParameterFindFirstOrThrowArgs} query - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadFirstorThrowType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcParameterReadFirstorThrow(query: mongoPrisma.ParameterFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterReadFirstorThrowType>;
/**
 * Finds and retrieves parameters from a database based on specified criteria.
 *
 * @param {mongoPrisma.ParameterFindManyArgs} query - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadManyType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcParameterReadMany(query: mongoPrisma.ParameterFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterReadManyType>;
/**
 * Updates a parameter in a database based on the provided data.
 *
 * @param {mongoPrisma.ParameterUpdateArgs} query - An object containing information for updating the parameter.
 * @returns {Promise<srvcParameterUpdateType>} - A Promise that resolves to the updated parameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcParameterUpdate(query: mongoPrisma.ParameterUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterUpdateType>;
/**
 * Updates parameters in a database based on the provided data.
 *
 * @param {mongoPrisma.ParameterUpdateManyArgs} query - An object containing information for updating the parameter.
 * @returns {Promise<srvcParameterUpdateManyType>} - A Promise that resolves to the updated parameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcParameterUpdateMany(query: mongoPrisma.ParameterUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcParameterUpdateManyType>;
