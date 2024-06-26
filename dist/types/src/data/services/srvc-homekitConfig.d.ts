import { HomekitConfig, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { ItemRelation, MongoPrismaTransaction, operationType } from "./index";
export type HomeKitConfigRelation = {
    id: string;
    itemId: string;
};
export declare const homeKitConfigInclude: {
    select: {
        id: boolean;
        itemId: boolean;
    };
};
export type srvcHomekitConfigCreateType = HomekitConfig & {
    Item: ItemRelation;
};
export type srvcHomekitConfigCreateManyType = srvcHomekitConfigCreateType[];
export type srvcHomekitConfigUpdateType = HomekitConfig & {
    Item: ItemRelation;
};
export type srvcHomekitConfigUpdateManyType = srvcHomekitConfigUpdateType[];
export type srvcHomekitConfigDeleteType = HomekitConfig & {
    Item: ItemRelation;
};
export type srvcHomekitConfigDeleteManyType = srvcHomekitConfigDeleteType[];
export type srvcHomekitConfigReadByIdType = (HomekitConfig & {
    Item: ItemRelation;
}) | null;
export type srvcHomekitConfigReadManyByIdType = srvcHomekitConfigReadByIdType[];
export type srvcHomekitConfigReadType = (HomekitConfig & {
    Item?: ItemRelation;
}) | null;
export type srvcHomekitConfigReadManyType = (HomekitConfig & {
    Item?: ItemRelation;
})[];
export type srvcHomekitConfigReadFirstorThrowType = HomekitConfig & {
    Item?: ItemRelation;
};
export type srvcHomekitConfigReadFirstType = srvcHomekitConfigReadFirstorThrowType | null;
export declare function srvcHomekitConfigCache(data: any, operation: operationType): void;
export declare function srvcHomekitConfigCacheByObject(homekitConfigs: srvcHomekitConfigReadType[]): void;
/**
 * Creates an homekitConfig and an associated account in a database.
 *
 * @param {mongoPrisma.HomekitConfigCreateArgs} query - An object containing homekitConfig and account data.
 * @returns {Promise<srvcHomekitConfigCreateType>} - A Promise that resolves to the created homekitConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcHomekitConfigCreate(query: mongoPrisma.HomekitConfigCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigCreateType>;
/**
 * Creates an homekitConfig and an associated account in a database.
 *
 * @param {mongoPrisma.HomekitConfigCreateManyArgs} query - An object containing homekitConfig and account data.
 * @returns {Promise<srvcHomekitConfigCreateManyType>} - A Promise that resolves to the created homekitConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcHomekitConfigCreateMany(query: mongoPrisma.HomekitConfigCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigCreateManyType>;
/**
 * Deletes an homekitConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.HomekitConfigDeleteArgs} query - An object containing information related to the homekitConfig to be deleted.
 * @returns {Promise<srvcHomekitConfigDeleteType>} - A Promise that resolves to the deleted homekitConfig if successful.
 * @throws {Error} - If the homekitConfig or associated entities are not found or the operation is not valid.
 */
export declare function srvcHomekitConfigDelete(query: mongoPrisma.HomekitConfigDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigDeleteType>;
/**
 * Deletes an homekitConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.HomekitConfigDeleteManyArgs} query - An object containing information related to the homekitConfig to be deleted.
 * @returns {Promise<srvcHomekitConfigDeleteManyType>} - A Promise that resolves to the deleted homekitConfig if successful.
 * @throws {Error} - If the homekitConfig or associated entities are not found or the operation is not valid.
 */
export declare function srvcHomekitConfigDeleteMany(query: mongoPrisma.HomekitConfigDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigDeleteManyType>;
/**
 * Finds and retrieves an homekitConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.HomekitConfigFindUniqueArgs} query - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcHomekitConfigRead(query: mongoPrisma.HomekitConfigFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigReadType>;
/**
 * Finds and retrieves an homekitConfig from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadByIdType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcHomekitConfigReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigReadByIdType>;
/**
 * Finds and retrieves homekitConfigs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadManyByIdType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcHomekitConfigReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigReadManyByIdType>;
/**
 * Finds and retrieves first homekitConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.HomekitConfigFindFirstArgs} query - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadFirstType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcHomekitConfigReadFirst(query: mongoPrisma.HomekitConfigFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigReadFirstType>;
/**
 * Finds and retrieves first homekitConfig from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.HomekitConfigFindFirstOrThrowArgs} query - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadFirstorThrowType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcHomekitConfigReadFirstorThrow(query: mongoPrisma.HomekitConfigFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigReadFirstorThrowType>;
/**
 * Finds and retrieves homekitConfigs from a database based on specified criteria.
 *
 * @param {mongoPrisma.HomekitConfigFindManyArgs} query - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadManyType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcHomekitConfigReadMany(query: mongoPrisma.HomekitConfigFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigReadManyType>;
/**
 * Updates a homekitConfig in a database based on the provided data.
 *
 * @param {mongoPrisma.HomekitConfigUpdateArgs} query - An object containing information for updating the homekitConfig.
 * @returns {Promise<srvcHomekitConfigUpdateType>} - A Promise that resolves to the updated homekitConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcHomekitConfigUpdate(query: mongoPrisma.HomekitConfigUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigUpdateType>;
/**
 * Updates homekitConfigs in a database based on the provided data.
 *
 * @param {mongoPrisma.HomekitConfigUpdateManyArgs} query - An object containing information for updating the homekitConfig.
 * @returns {Promise<srvcHomekitConfigUpdateManyType>} - A Promise that resolves to the updated homekitConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcHomekitConfigUpdateMany(query: mongoPrisma.HomekitConfigUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcHomekitConfigUpdateManyType>;
