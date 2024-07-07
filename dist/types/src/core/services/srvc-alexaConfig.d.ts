import { AlexaConfig, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { ItemRelation, MongoPrismaTransaction, operationType } from "./index";
export type AlexaConfigRelation = {
    id: string;
    itemId: string;
};
export declare const alexaConfigInclude: {
    select: {
        id: boolean;
        itemId: boolean;
    };
};
export type srvcAlexaConfigCreateType = AlexaConfig & {
    Item: ItemRelation;
};
export type srvcAlexaConfigCreateManyType = srvcAlexaConfigCreateType[];
export type srvcAlexaConfigUpdateType = AlexaConfig & {
    Item: ItemRelation;
};
export type srvcAlexaConfigUpdateManyType = srvcAlexaConfigUpdateType[];
export type srvcAlexaConfigDeleteType = AlexaConfig & {
    Item: ItemRelation;
};
export type srvcAlexaConfigDeleteManyType = srvcAlexaConfigDeleteType[];
export type srvcAlexaConfigReadByIdType = (AlexaConfig & {
    Item: ItemRelation;
}) | null;
export type srvcAlexaConfigReadManyByIdType = srvcAlexaConfigReadByIdType[];
export type srvcAlexaConfigReadType = (AlexaConfig & {
    Item?: ItemRelation;
}) | null;
export type srvcAlexaConfigReadManyType = (AlexaConfig & {
    Item?: ItemRelation;
})[];
export type srvcAlexaConfigReadFirstorThrowType = AlexaConfig & {
    Item?: ItemRelation;
};
export type srvcAlexaConfigReadFirstType = srvcAlexaConfigReadFirstorThrowType | null;
export declare function srvcAlexaConfigCache(data: any, operation: operationType): void;
export declare function srvcAlexaConfigCacheByObject(alexaConfigs: any[]): void;
/**
 * Creates an alexaConfig and an associated account in a database.
 *
 * @param {mongoPrisma.AlexaConfigCreateArgs} query - An object containing alexaConfig and account data.
 * @returns {Promise<srvcAlexaConfigCreateType>} - A Promise that resolves to the created alexaConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAlexaConfigCreate(query: mongoPrisma.AlexaConfigCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigCreateType>;
/**
 * Creates an alexaConfig and an associated account in a database.
 *
 * @param {mongoPrisma.AlexaConfigCreateManyArgs} query - An object containing alexaConfig and account data.
 * @returns {Promise<srvcAlexaConfigCreateManyType>} - A Promise that resolves to the created alexaConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcAlexaConfigCreateMany(query: mongoPrisma.AlexaConfigCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigCreateManyType>;
/**
 * Deletes an alexaConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AlexaConfigDeleteArgs} query - An object containing information related to the alexaConfig to be deleted.
 * @returns {Promise<srvcAlexaConfigDeleteType>} - A Promise that resolves to the deleted alexaConfig if successful.
 * @throws {Error} - If the alexaConfig or associated entities are not found or the operation is not valid.
 */
export declare function srvcAlexaConfigDelete(query: mongoPrisma.AlexaConfigDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigDeleteType>;
/**
 * Deletes an alexaConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AlexaConfigDeleteManyArgs} query - An object containing information related to the alexaConfig to be deleted.
 * @returns {Promise<srvcAlexaConfigDeleteManyType>} - A Promise that resolves to the deleted alexaConfig if successful.
 * @throws {Error} - If the alexaConfig or associated entities are not found or the operation is not valid.
 */
export declare function srvcAlexaConfigDeleteMany(query: mongoPrisma.AlexaConfigDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigDeleteManyType>;
/**
 * Finds and retrieves an alexaConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.AlexaConfigFindUniqueArgs} query - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAlexaConfigRead(query: mongoPrisma.AlexaConfigFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigReadType>;
/**
 * Finds and retrieves an alexaConfig from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadByIdType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAlexaConfigReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigReadByIdType>;
/**
 * Finds and retrieves alexaConfigs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadManyByIdType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAlexaConfigReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigReadManyByIdType>;
/**
 * Finds and retrieves first alexaConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.AlexaConfigFindFirstArgs} query - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadFirstType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAlexaConfigReadFirst(query: mongoPrisma.AlexaConfigFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigReadFirstType>;
/**
 * Finds and retrieves first alexaConfig from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.AlexaConfigFindFirstOrThrowArgs} query - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadFirstorThrowType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAlexaConfigReadFirstorThrow(query: mongoPrisma.AlexaConfigFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigReadFirstorThrowType>;
/**
 * Finds and retrieves alexaConfigs from a database based on specified criteria.
 *
 * @param {mongoPrisma.AlexaConfigFindManyArgs} query - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadManyType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcAlexaConfigReadMany(query: mongoPrisma.AlexaConfigFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigReadManyType>;
/**
 * Updates a alexaConfig in a database based on the provided data.
 *
 * @param {mongoPrisma.AlexaConfigUpdateArgs} query - An object containing information for updating the alexaConfig.
 * @returns {Promise<srvcAlexaConfigUpdateType>} - A Promise that resolves to the updated alexaConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAlexaConfigUpdate(query: mongoPrisma.AlexaConfigUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigUpdateType>;
/**
 * Updates alexaConfigs in a database based on the provided data.
 *
 * @param {mongoPrisma.AlexaConfigUpdateManyArgs} query - An object containing information for updating the alexaConfig.
 * @returns {Promise<srvcAlexaConfigUpdateManyType>} - A Promise that resolves to the updated alexaConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcAlexaConfigUpdateMany(query: mongoPrisma.AlexaConfigUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcAlexaConfigUpdateManyType>;
