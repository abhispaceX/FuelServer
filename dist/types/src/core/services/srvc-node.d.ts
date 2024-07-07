import { PostgresPrismaTransaction } from "./index";
import { CoreApplication, Node, Prisma as postgresPrisma } from "../prisma/generated/postgresClient";
export type srvcNodeCreateType = Node & {
    CoreApplication: CoreApplication;
};
export type srvcNodeCreateManyType = srvcNodeCreateType[];
export type srvcNodeUpdateType = Node & {
    CoreApplication: CoreApplication;
};
export type srvcNodeUpdateManyType = srvcNodeUpdateType[];
export type srvcNodeDeleteType = Node & {
    CoreApplication: CoreApplication;
};
export type srvcNodeDeleteManyType = srvcNodeDeleteType[];
export type srvcNodeReadByIdType = (Node & {
    CoreApplication: CoreApplication;
}) | null;
export type srvcNodeReadManyByIdType = srvcNodeReadByIdType[];
export type srvcNodeReadType = (Node & {
    CoreApplication?: CoreApplication;
}) | null;
export type srvcNodeReadManyType = (Node & {
    CoreApplication?: CoreApplication;
})[];
export type srvcNodeReadFirstorThrowType = Node & {
    CoreApplication?: CoreApplication;
};
export type srvcNodeReadFirstType = srvcNodeReadFirstorThrowType | null;
export declare function srvcNodeCacheByObject(nodes: any[]): void;
/**
 * Creates an node and an associated account in a database.
 *
 * @param {postgresPrisma.NodeCreateArgs} query - An object containing node and account data.
 * @returns {Promise<srvcNodeCreateType>} - A Promise that resolves to the created node.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcNodeCreate(query: postgresPrisma.NodeCreateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeCreateType>;
/**
 * Creates an node and an associated account in a database.
 *
 * @param {postgresPrisma.NodeCreateManyArgs} query - An object containing node and account data.
 * @returns {Promise<srvcNodeCreateManyType>} - A Promise that resolves to the created node.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcNodeCreateMany(query: postgresPrisma.NodeCreateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeCreateManyType>;
/**
 * Deletes an node, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.NodeDeleteArgs} query - An object containing information related to the node to be deleted.
 * @returns {Promise<srvcNodeDeleteType>} - A Promise that resolves to the deleted node if successful.
 * @throws {Error} - If the node or associated entities are not found or the operation is not valid.
 */
export declare function srvcNodeDelete(query: postgresPrisma.NodeDeleteArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeDeleteType>;
/**
 * Deletes an node, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.NodeDeleteManyArgs} query - An object containing information related to the node to be deleted.
 * @returns {Promise<srvcNodeDeleteManyType>} - A Promise that resolves to the deleted node if successful.
 * @throws {Error} - If the node or associated entities are not found or the operation is not valid.
 */
export declare function srvcNodeDeleteMany(query: postgresPrisma.NodeDeleteManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeDeleteManyType>;
/**
 * Finds and retrieves an node from a database based on specified criteria.
 *
 * @param {postgresPrisma.NodeFindUniqueArgs} query - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNodeRead(query: postgresPrisma.NodeFindUniqueArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeReadType>;
/**
 * Finds and retrieves an node from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadByIdType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNodeReadById(id: string, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeReadByIdType>;
/**
 * Finds and retrieves nodes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadManyByIdType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNodeReadManyById(ids: string[], postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeReadManyByIdType>;
/**
 * Finds and retrieves first node from a database based on specified criteria.
 *
 * @param {postgresPrisma.NodeFindFirstArgs} query - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadFirstType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNodeReadFirst(query: postgresPrisma.NodeFindFirstArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeReadFirstType>;
/**
 * Finds and retrieves first node from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.NodeFindFirstOrThrowArgs} query - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadFirstorThrowType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNodeReadFirstorThrow(query: postgresPrisma.NodeFindFirstOrThrowArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeReadFirstorThrowType>;
/**
 * Finds and retrieves nodes from a database based on specified criteria.
 *
 * @param {postgresPrisma.NodeFindManyArgs} query - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadManyType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcNodeReadMany(query: postgresPrisma.NodeFindManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeReadManyType>;
/**
 * Updates a node in a database based on the provided data.
 *
 * @param {postgresPrisma.NodeUpdateArgs} query - An object containing information for updating the node.
 * @returns {Promise<srvcNodeUpdateType>} - A Promise that resolves to the updated node if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcNodeUpdate(query: postgresPrisma.NodeUpdateArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeUpdateType>;
/**
 * Updates nodes in a database based on the provided data.
 *
 * @param {postgresPrisma.NodeUpdateManyArgs} query - An object containing information for updating the node.
 * @returns {Promise<srvcNodeUpdateManyType>} - A Promise that resolves to the updated node if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcNodeUpdateMany(query: postgresPrisma.NodeUpdateManyArgs, postgresTx?: PostgresPrismaTransaction): Promise<srvcNodeUpdateManyType>;
