import { Component, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { DeviceRelation, MongoPrismaTransaction, TransactionRelation } from "./index";
export type ComponentRelation = {
    id: string;
    componentNumber: number;
    deviceId: string;
};
export type srvcComponentCreateType = Component & {
    Device: DeviceRelation;
} & {
    Transactions: TransactionRelation[];
};
export type srvcComponentCreateManyType = srvcComponentCreateType[];
export type srvcComponentUpdateType = Component & {
    Device: DeviceRelation;
} & {
    Transactions: TransactionRelation[];
};
export type srvcComponentUpdateManyType = srvcComponentUpdateType[];
export type srvcComponentDeleteType = Component & {
    Device: DeviceRelation;
} & {
    Transactions: TransactionRelation[];
};
export type srvcComponentDeleteManyType = srvcComponentDeleteType[];
export type srvcComponentReadByIdType = (Component & {
    Device: DeviceRelation;
} & {
    Transactions: TransactionRelation[];
}) | null;
export type srvcComponentReadManyByIdType = srvcComponentReadByIdType[];
export type srvcComponentReadType = (Component & {
    Device?: DeviceRelation;
} & {
    Transactions?: TransactionRelation[];
}) | null;
export type srvcComponentReadManyType = (Component & {
    Device?: DeviceRelation;
} & {
    Transactions?: TransactionRelation[];
})[];
export type srvcComponentReadFirstorThrowType = Component & {
    Device?: DeviceRelation;
} & {
    Transactions?: TransactionRelation[];
};
export type srvcComponentReadFirstType = srvcComponentReadFirstorThrowType | null;
export declare function srvcComponentCacheByObject(components: any[]): void;
/**
 * Creates an component and an associated account in a database.
 *
 * @param {mongoPrisma.ComponentCreateArgs} query - An object containing component and account data.
 * @returns {Promise<srvcComponentCreateType>} - A Promise that resolves to the created component.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcComponentCreate(query: mongoPrisma.ComponentCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentCreateType>;
/**
 * Creates an component and an associated account in a database.
 *
 * @param {mongoPrisma.ComponentCreateManyArgs} query - An object containing component and account data.
 * @returns {Promise<srvcComponentCreateManyType>} - A Promise that resolves to the created component.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcComponentCreateMany(query: mongoPrisma.ComponentCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentCreateManyType>;
/**
 * Deletes an component, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ComponentDeleteArgs} query - An object containing information related to the component to be deleted.
 * @returns {Promise<srvcComponentDeleteType>} - A Promise that resolves to the deleted component if successful.
 * @throws {Error} - If the component or associated entities are not found or the operation is not valid.
 */
export declare function srvcComponentDelete(query: mongoPrisma.ComponentDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentDeleteType>;
/**
 * Deletes an component, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ComponentDeleteManyArgs} query - An object containing information related to the component to be deleted.
 * @returns {Promise<srvcComponentDeleteManyType>} - A Promise that resolves to the deleted component if successful.
 * @throws {Error} - If the component or associated entities are not found or the operation is not valid.
 */
export declare function srvcComponentDeleteMany(query: mongoPrisma.ComponentDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentDeleteManyType>;
/**
 * Finds and retrieves an component from a database based on specified criteria.
 *
 * @param {mongoPrisma.ComponentFindUniqueArgs} query - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcComponentRead(query: mongoPrisma.ComponentFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentReadType>;
/**
 * Finds and retrieves an component from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadByIdType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcComponentReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentReadByIdType>;
/**
 * Finds and retrieves components from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadManyByIdType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcComponentReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcComponentReadManyByIdType>;
/**
 * Finds and retrieves first component from a database based on specified criteria.
 *
 * @param {mongoPrisma.ComponentFindFirstArgs} query - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadFirstorThrowType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcComponentReadFirst(query: mongoPrisma.ComponentFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentReadFirstType>;
/**
 * Finds and retrieves first component from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ComponentFindFirstOrThrowArgs} query - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadFirstorThrowType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcComponentReadFirstorThrow(query: mongoPrisma.ComponentFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentReadFirstorThrowType>;
/**
 * Finds and retrieves components from a database based on specified criteria.
 *
 * @param {mongoPrisma.ComponentFindManyArgs} query - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadManyType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcComponentReadMany(query: mongoPrisma.ComponentFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentReadManyType>;
/**
 * Updates a component in a database based on the provided data.
 *
 * @param {mongoPrisma.ComponentUpdateArgs} query - An object containing information for updating the component.
 * @returns {Promise<srvcComponentUpdateType>} - A Promise that resolves to the updated component if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcComponentUpdate(query: mongoPrisma.ComponentUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentUpdateType>;
/**
 * Updates components in a database based on the provided data.
 *
 * @param {mongoPrisma.ComponentUpdateManyArgs} query - An object containing information for updating the component.
 * @returns {Promise<srvcComponentUpdateManyType>} - A Promise that resolves to the updated component if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcComponentUpdateMany(query: mongoPrisma.ComponentUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcComponentUpdateManyType>;
