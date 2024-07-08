import { GoogleConfig, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { ItemRelation, MongoPrismaTransaction, operationType } from "./index";
export type GoogleConfigRelation = {
    id: string;
    itemId: string;
};
export declare const googleConfigInclude: {
    select: {
        id: boolean;
        itemId: boolean;
    };
};
export type srvcGoogleConfigCreateType = GoogleConfig & {
    Item: ItemRelation;
};
export type srvcGoogleConfigCreateManyType = srvcGoogleConfigCreateType[];
export type srvcGoogleConfigUpdateType = GoogleConfig & {
    Item: ItemRelation;
};
export type srvcGoogleConfigUpdateManyType = srvcGoogleConfigUpdateType[];
export type srvcGoogleConfigDeleteType = GoogleConfig & {
    Item: ItemRelation;
};
export type srvcGoogleConfigDeleteManyType = srvcGoogleConfigDeleteType[];
export type srvcGoogleConfigReadByIdType = (GoogleConfig & {
    Item: ItemRelation;
}) | null;
export type srvcGoogleConfigReadManyByIdType = srvcGoogleConfigReadByIdType[];
export type srvcGoogleConfigReadType = (GoogleConfig & {
    Item?: ItemRelation;
}) | null;
export type srvcGoogleConfigReadManyType = (GoogleConfig & {
    Item?: ItemRelation;
})[];
export type srvcGoogleConfigReadFirstorThrowType = GoogleConfig & {
    Item?: ItemRelation;
};
export type srvcGoogleConfigReadFirstType = srvcGoogleConfigReadFirstorThrowType | null;
export declare function srvcGoogleConfigCache(data: any, operation: operationType): void;
export declare function srvcGoogleConfigCacheByObject(googleConfigs: srvcGoogleConfigReadType[]): void;
/**
 * Creates an googleConfig and an associated account in a database.
 *
 * @param {mongoPrisma.GoogleConfigCreateArgs} query - An object containing googleConfig and account data.
 * @returns {Promise<srvcGoogleConfigCreateType>} - A Promise that resolves to the created googleConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcGoogleConfigCreate(query: mongoPrisma.GoogleConfigCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigCreateType>;
/**
 * Creates an googleConfig and an associated account in a database.
 *
 * @param {mongoPrisma.GoogleConfigCreateManyArgs} query - An object containing googleConfig and account data.
 * @returns {Promise<srvcGoogleConfigCreateManyType>} - A Promise that resolves to the created googleConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcGoogleConfigCreateMany(query: mongoPrisma.GoogleConfigCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigCreateManyType>;
/**
 * Deletes an googleConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.GoogleConfigDeleteArgs} query - An object containing information related to the googleConfig to be deleted.
 * @returns {Promise<srvcGoogleConfigDeleteType>} - A Promise that resolves to the deleted googleConfig if successful.
 * @throws {Error} - If the googleConfig or associated entities are not found or the operation is not valid.
 */
export declare function srvcGoogleConfigDelete(query: mongoPrisma.GoogleConfigDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigDeleteType>;
/**
 * Deletes an googleConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.GoogleConfigDeleteManyArgs} query - An object containing information related to the googleConfig to be deleted.
 * @returns {Promise<srvcGoogleConfigDeleteManyType>} - A Promise that resolves to the deleted googleConfig if successful.
 * @throws {Error} - If the googleConfig or associated entities are not found or the operation is not valid.
 */
export declare function srvcGoogleConfigDeleteMany(query: mongoPrisma.GoogleConfigDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigDeleteManyType>;
/**
 * Finds and retrieves an googleConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.GoogleConfigFindUniqueArgs} query - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGoogleConfigRead(query: mongoPrisma.GoogleConfigFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigReadType>;
/**
 * Finds and retrieves an googleConfig from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadByIdType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGoogleConfigReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigReadByIdType>;
/**
 * Finds and retrieves googleConfigs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadManyByIdType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGoogleConfigReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigReadManyByIdType>;
/**
 * Finds and retrieves first googleConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.GoogleConfigFindFirstArgs} query - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadFirstType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGoogleConfigReadFirst(query: mongoPrisma.GoogleConfigFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigReadFirstType>;
/**
 * Finds and retrieves first googleConfig from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.GoogleConfigFindFirstOrThrowArgs} query - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadFirstorThrowType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGoogleConfigReadFirstorThrow(query: mongoPrisma.GoogleConfigFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigReadFirstorThrowType>;
/**
 * Finds and retrieves googleConfigs from a database based on specified criteria.
 *
 * @param {mongoPrisma.GoogleConfigFindManyArgs} query - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadManyType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcGoogleConfigReadMany(query: mongoPrisma.GoogleConfigFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigReadManyType>;
/**
 * Updates a googleConfig in a database based on the provided data.
 *
 * @param {mongoPrisma.GoogleConfigUpdateArgs} query - An object containing information for updating the googleConfig.
 * @returns {Promise<srvcGoogleConfigUpdateType>} - A Promise that resolves to the updated googleConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcGoogleConfigUpdate(query: mongoPrisma.GoogleConfigUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigUpdateType>;
/**
 * Updates googleConfigs in a database based on the provided data.
 *
 * @param {mongoPrisma.GoogleConfigUpdateManyArgs} query - An object containing information for updating the googleConfig.
 * @returns {Promise<srvcGoogleConfigUpdateManyType>} - A Promise that resolves to the updated googleConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcGoogleConfigUpdateMany(query: mongoPrisma.GoogleConfigUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcGoogleConfigUpdateManyType>;
