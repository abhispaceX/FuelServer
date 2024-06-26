import { DeviceRelation, MongoPrismaTransaction } from "./index";
import { AccessPolicy, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type AccessPolicyRelation = {
    id: string;
    name: string;
    deviceId: string;
};
export declare const accessPolicyInclude: {
    select: {
        id: boolean;
        name: boolean;
        deviceId: boolean;
    };
};
export type srvcAccessPolicyCreateType = AccessPolicy & {
    Device: DeviceRelation;
};
export type srvcAccessPolicyCreateManyType = srvcAccessPolicyCreateType[] | null;
export type srvcAccessPolicyUpdateType = AccessPolicy & {
    Device: DeviceRelation;
};
export type srvcAccessPolicyUpdateManyType = srvcAccessPolicyUpdateType[];
export type srvcAccessPolicyDeleteType = AccessPolicy & {
    Device: DeviceRelation;
};
export type srvcAccessPolicyDeleteManyType = srvcAccessPolicyDeleteType[];
export type srvcAccessPolicyReadByIdType = (AccessPolicy & {
    Device: DeviceRelation;
}) | null;
export type srvcAccessPolicyReadManyByIdType = srvcAccessPolicyReadByIdType[];
export type srvcAccessPolicyReadType = (AccessPolicy & {
    Device?: DeviceRelation;
}) | null;
export type srvcAccessPolicyReadManyType = (AccessPolicy & {
    Device?: DeviceRelation;
})[];
export type srvcAccessPolicyReadFirstorThrowType = AccessPolicy & {
    Device?: DeviceRelation;
};
export type srvcAccessPolicyReadFirstType = srvcAccessPolicyReadFirstorThrowType | null;
export declare function srvcAccessPolicyCacheByObject(accessPolicies: any[]): void;
/**
 * Creates an accessPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.AccessPolicyCreateArgs} query - An object containing accessPolicy and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created accessPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAccessPolicyCreate(query: mongoPrisma.AccessPolicyCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyCreateType>;
/**
 * Creates an accessPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.AccessPolicyCreateManyArgs} query - An object containing accessPolicy and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created accessPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAccessPolicyCreateMany(query: mongoPrisma.AccessPolicyCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyCreateManyType>;
/**
 * Deletes an accessPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AccessPolicyDeleteArgs} query - An object containing information related to the accessPolicy to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted accessPolicy if successful.
 * @throws {Error} - If the accessPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcAccessPolicyDelete(query: mongoPrisma.AccessPolicyDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyDeleteType>;
/**
 * Deletes an accessPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AccessPolicyDeleteManyArgs} query - An object containing information related to the accessPolicy to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted accessPolicy if successful.
 * @throws {Error} - If the accessPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcAccessPolicyDeleteMany(query: mongoPrisma.AccessPolicyDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyDeleteManyType>;
/**
 * Finds and retrieves an accessPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.AccessPolicyFindUniqueArgs} query - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessPolicyRead(query: mongoPrisma.AccessPolicyFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyReadType>;
/**
 * Finds and retrieves an accessPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessPolicyReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyReadByIdType>;
/**
 * Finds and retrieves accessPolicys from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessPolicyReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyReadManyByIdType>;
/**
 * Finds and retrieves first accessPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.AccessPolicyFindFirstArgs} query - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessPolicyReadFirst(query: mongoPrisma.AccessPolicyFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyReadFirstType>;
/**
 * Finds and retrieves first accessPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.AccessPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessPolicyReadFirstorThrow(query: mongoPrisma.AccessPolicyFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyReadFirstorThrowType>;
/**
 * Finds and retrieves accessPolicys from a database based on specified criteria.
 *
 * @param {mongoPrisma.AccessPolicyFindManyArgs} query - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAccessPolicyReadMany(query: mongoPrisma.AccessPolicyFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyReadManyType>;
/**
 * Updates a accessPolicy in a database based on the provided data.
 *
 * @param {mongoPrisma.AccessPolicyUpdateArgs} query - An object containing information for updating the accessPolicy.
 * @returns {Promise<Object>} - A Promise that resolves to the updated accessPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAccessPolicyUpdate(query: mongoPrisma.AccessPolicyUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyUpdateType>;
/**
 * Updates accessPolicys in a database based on the provided data.
 *
 * @param {mongoPrisma.AccessPolicyUpdateManyArgs} query - An object containing information for updating the accessPolicy.
 * @returns {Promise<Object>} - A Promise that resolves to the updated accessPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAccessPolicyUpdateMany(query: mongoPrisma.AccessPolicyUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAccessPolicyUpdateManyType>;
