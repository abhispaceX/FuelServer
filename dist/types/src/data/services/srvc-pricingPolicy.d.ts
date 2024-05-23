import { PostgresPrismaTransaction, ProjectRelation } from "./index";
import { PricingPolicy, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcPricingPolicyCreateType = PricingPolicy & {
    Projects: ProjectRelation[];
};
export type srvcPricingPolicyCreateManyType = srvcPricingPolicyCreateType[];
export type srvcPricingPolicyUpdateType = PricingPolicy & {
    Projects: ProjectRelation[];
};
export type srvcPricingPolicyUpdateManyType = srvcPricingPolicyUpdateType[];
export type srvcPricingPolicyDeleteType = PricingPolicy & {
    Projects: ProjectRelation[];
};
export type srvcPricingPolicyDeleteManyType = srvcPricingPolicyDeleteType[];
export type srvcPricingPolicyReadByIdType = (PricingPolicy & {
    Projects: ProjectRelation[];
}) | null;
export type srvcPricingPolicyReadManyByIdType = srvcPricingPolicyReadByIdType[];
export type srvcPricingPolicyReadType = (PricingPolicy & {
    Projects?: ProjectRelation[];
}) | null;
export type srvcPricingPolicyReadManyType = (PricingPolicy & {
    Projects?: ProjectRelation[];
})[];
export type srvcPricingPolicyReadFirstorThrowType = PricingPolicy & {
    Projects?: ProjectRelation[];
};
export type srvcPricingPolicyReadFirstType = srvcPricingPolicyReadFirstorThrowType | null;
export declare function srvcPricingPolicyCacheByObject(pricingPolicys: srvcPricingPolicyReadType[]): void;
/**
 * Creates an pricingPolicy and an associated account in a database.
 *
 * @param {postgresPrisma.PricingPolicyCreateArgs} query - An object containing pricingPolicy and account data.
 * @returns {Promise<srvcPricingPolicyCreateType>} - A Promise that resolves to the created pricingPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcPricingPolicyCreate(query: postgresPrisma.PricingPolicyCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyCreateType>;
/**
 * Creates an pricingPolicy and an associated account in a database.
 *
 * @param {postgresPrisma.PricingPolicyCreateManyArgs} query - An object containing pricingPolicy and account data.
 * @returns {Promise<srvcPricingPolicyCreateManyType>} - A Promise that resolves to the created pricingPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcPricingPolicyCreateMany(query: postgresPrisma.PricingPolicyCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyCreateManyType>;
/**
 * Deletes an pricingPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.PricingPolicyDeleteArgs} query - An object containing information related to the pricingPolicy to be deleted.
 * @returns {Promise<srvcPricingPolicyDeleteType>} - A Promise that resolves to the deleted pricingPolicy if successful.
 * @throws {Error} - If the pricingPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcPricingPolicyDelete(query: postgresPrisma.PricingPolicyDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyDeleteType>;
/**
 * Deletes an pricingPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.PricingPolicyDeleteManyArgs} query - An object containing information related to the pricingPolicy to be deleted.
 * @returns {Promise<srvcPricingPolicyDeleteManyType>} - A Promise that resolves to the deleted pricingPolicy if successful.
 * @throws {Error} - If the pricingPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcPricingPolicyDeleteMany(query: postgresPrisma.PricingPolicyDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyDeleteManyType>;
/**
 * Finds and retrieves an pricingPolicy from a database based on specified criteria.
 *
 * @param {postgresPrisma.PricingPolicyFindUniqueArgs} query - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPricingPolicyRead(query: postgresPrisma.PricingPolicyFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyReadType>;
/**
 * Finds and retrieves an pricingPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadByIdType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPricingPolicyReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyReadByIdType>;
/**
 * Finds and retrieves pricingPolicys from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadManyByIdType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPricingPolicyReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyReadManyByIdType>;
/**
 * Finds and retrieves first pricingPolicy from a database based on specified criteria.
 *
 * @param {postgresPrisma.PricingPolicyFindFirstArgs} query - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadFirstType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPricingPolicyReadFirst(query: postgresPrisma.PricingPolicyFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyReadFirstType>;
/**
 * Finds and retrieves first pricingPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.PricingPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadFirstorThrowType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPricingPolicyReadFirstorThrow(query: postgresPrisma.PricingPolicyFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyReadFirstorThrowType>;
/**
 * Finds and retrieves pricingPolicys from a database based on specified criteria.
 *
 * @param {postgresPrisma.PricingPolicyFindManyArgs} query - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadManyType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcPricingPolicyReadMany(query: postgresPrisma.PricingPolicyFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyReadManyType>;
/**
 * Updates a pricingPolicy in a database based on the provided data.
 *
 * @param {postgresPrisma.PricingPolicyUpdateArgs} query - An object containing information for updating the pricingPolicy.
 * @returns {Promise<srvcPricingPolicyUpdateType>} - A Promise that resolves to the updated pricingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcPricingPolicyUpdate(query: postgresPrisma.PricingPolicyUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyUpdateType>;
/**
 * Updates pricingPolicys in a database based on the provided data.
 *
 * @param {postgresPrisma.PricingPolicyUpdateManyArgs} query - An object containing information for updating the pricingPolicy.
 * @returns {Promise<srvcPricingPolicyUpdateManyType>} - A Promise that resolves to the updated pricingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcPricingPolicyUpdateMany(query: postgresPrisma.PricingPolicyUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcPricingPolicyUpdateManyType>;
