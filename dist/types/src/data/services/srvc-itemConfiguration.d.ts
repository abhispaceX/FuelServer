import { ItemRelation, MongoPrismaTransaction } from "./index";
import { ItemConfigParameter, ItemConfiguration, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type srvcItemConfigurationCreateType = ItemConfiguration & {
    Item: ItemRelation;
} & {
    ItemConfigParameters: ItemConfigParameter[];
};
export type srvcItemConfigurationCreateManyType = srvcItemConfigurationCreateType[];
export type srvcItemConfigurationUpdateType = ItemConfiguration & {
    Item: ItemRelation;
} & {
    ItemConfigParameters: ItemConfigParameter[];
};
export type srvcItemConfigurationUpdateManyType = srvcItemConfigurationUpdateType[];
export type srvcItemConfigurationDeleteType = ItemConfiguration & {
    Item: ItemRelation;
} & {
    ItemConfigParameters: ItemConfigParameter[];
};
export type srvcItemConfigurationDeleteManyType = srvcItemConfigurationDeleteType[];
export type srvcItemConfigurationReadByIdType = (ItemConfiguration & {
    Item: ItemRelation;
} & {
    ItemConfigParameters: ItemConfigParameter[];
}) | null;
export type srvcItemConfigurationReadManyByIdType = srvcItemConfigurationReadByIdType[];
export type srvcItemConfigurationReadType = (ItemConfiguration & {
    Item?: ItemRelation;
} & {
    ItemConfigParameters?: ItemConfigParameter[];
}) | null;
export type srvcItemConfigurationReadManyType = (ItemConfiguration & {
    Item?: ItemRelation;
} & {
    ItemConfigParameters?: ItemConfigParameter[];
})[];
export type srvcItemConfigurationReadFirstorThrowType = ItemConfiguration & {
    Item?: ItemRelation;
} & {
    ItemConfigParameters?: ItemConfigParameter[];
};
export type srvcItemConfigurationReadFirstType = srvcItemConfigurationReadFirstorThrowType | null;
export declare function srvcItemConfigurationCacheByObject(itemConfigurations: any): void;
/**
 * Creates an itemConfiguration and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigurationCreateArgs} query - An object containing itemConfiguration and account data.
 * @returns {Promise<srvcItemConfigurationCreateType>} - A Promise that resolves to the created itemConfiguration.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemConfigurationCreate(query: mongoPrisma.ItemConfigurationCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationCreateType>;
/**
 * Creates an itemConfiguration and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigurationCreateManyArgs} query - An object containing itemConfiguration and account data.
 * @returns {Promise<srvcItemConfigurationCreateManyType>} - A Promise that resolves to the created itemConfiguration.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemConfigurationCreateMany(query: mongoPrisma.ItemConfigurationCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationCreateManyType>;
/**
 * Deletes an itemConfiguration, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigurationDeleteArgs} query - An object containing information related to the itemConfiguration to be deleted.
 * @returns {Promise<srvcItemConfigurationDeleteType>} - A Promise that resolves to the deleted itemConfiguration if successful.
 * @throws {Error} - If the itemConfiguration or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemConfigurationDelete(query: mongoPrisma.ItemConfigurationDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationDeleteType>;
/**
 * Deletes an itemConfiguration, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigurationDeleteManyArgs} query - An object containing information related to the itemConfiguration to be deleted.
 * @returns {Promise<srvcItemConfigurationDeleteManyType>} - A Promise that resolves to the deleted itemConfiguration if successful.
 * @throws {Error} - If the itemConfiguration or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemConfigurationDeleteMany(query: mongoPrisma.ItemConfigurationDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationDeleteManyType>;
/**
 * Finds and retrieves an itemConfiguration from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigurationFindUniqueArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<srvcItemConfigurationReadType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationRead(query: mongoPrisma.ItemConfigurationFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationReadType>;
/**
 * Finds and retrieves an itemConfiguration from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<srvcItemConfigurationReadByIdType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationReadByIdType>;
/**
 * Finds and retrieves itemConfigurations from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<srvcItemConfigurationReadManyByIdType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationReadManyByIdType>;
/**
 * Finds and retrieves first itemConfiguration from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigurationFindFirstArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<srvcItemConfigurationReadFirstType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationReadFirst(query: mongoPrisma.ItemConfigurationFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationReadFirstType>;
/**
 * Finds and retrieves first itemConfiguration from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ItemConfigurationFindFirstOrThrowArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<srvcItemConfigurationReadFirstorThrowType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationReadFirstorThrow(query: mongoPrisma.ItemConfigurationFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationReadFirstorThrowType>;
/**
 * Finds and retrieves itemConfigurations from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigurationFindManyArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<srvcItemConfigurationReadManyType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationReadMany(query: mongoPrisma.ItemConfigurationFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationReadManyType>;
/**
 * Updates a itemConfiguration in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigurationUpdateArgs} query - An object containing information for updating the itemConfiguration.
 * @returns {Promise<srvcItemConfigurationUpdateType>} - A Promise that resolves to the updated itemConfiguration if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemConfigurationUpdate(query: mongoPrisma.ItemConfigurationUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationUpdateType>;
/**
 * Updates itemConfigurations in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigurationUpdateManyArgs} query - An object containing information for updating the itemConfiguration.
 * @returns {Promise<srvcItemConfigurationUpdateManyType>} - A Promise that resolves to the updated itemConfiguration if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemConfigurationUpdateMany(query: mongoPrisma.ItemConfigurationUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigurationUpdateManyType>;
