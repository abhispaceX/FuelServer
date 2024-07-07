import { MongoPrismaTransaction, ParameterRelation } from "./index";
import { ItemConfigParameter, ItemConfiguration, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export type srvcItemConfigParameterCreateType = ItemConfigParameter & {
    Parameter: ParameterRelation;
} & {
    ItemConfiguration: ItemConfiguration;
};
export type srvcItemConfigParameterCreateManyType = srvcItemConfigParameterCreateType[] | null;
export type srvcItemConfigParameterUpdateType = ItemConfigParameter & {
    Parameter: ParameterRelation;
} & {
    ItemConfiguration: ItemConfiguration;
};
export type srvcItemConfigParameterUpdateManyType = srvcItemConfigParameterUpdateType[];
export type srvcItemConfigParameterDeleteType = ItemConfigParameter & {
    Parameter: ParameterRelation;
} & {
    ItemConfiguration: ItemConfiguration;
};
export type srvcItemConfigParameterDeleteManyType = srvcItemConfigParameterDeleteType[];
export type srvcItemConfigParameterReadByIdType = (ItemConfigParameter & {
    Parameter: ParameterRelation;
} & {
    ItemConfiguration: ItemConfiguration;
}) | null;
export type srvcItemConfigParameterReadManyByIdType = srvcItemConfigParameterReadByIdType[];
export type srvcItemConfigParameterReadType = (ItemConfigParameter & {
    Parameter?: ParameterRelation;
} & {
    ItemConfiguration?: ItemConfiguration;
}) | null;
export type srvcItemConfigParameterReadManyType = (ItemConfigParameter & {
    Parameter?: ParameterRelation;
} & {
    ItemConfiguration?: ItemConfiguration;
})[];
export type srvcItemConfigParameterReadFirstorThrowType = ItemConfigParameter & {
    Parameter?: ParameterRelation;
} & {
    ItemConfiguration?: ItemConfiguration;
};
export type srvcItemConfigParameterReadFirstType = srvcItemConfigParameterReadFirstorThrowType | null;
export declare function srvcItemConfigParameterCacheByObject(itemConfigParameters: any): void;
/**
 * Creates an itemConfigParameter and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigParameterCreateArgs} query - An object containing itemConfigParameter and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created itemConfigParameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemConfigParameterCreate(query: mongoPrisma.ItemConfigParameterCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterCreateType>;
/**
 * Creates an itemConfigParameter and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigParameterCreateManyArgs} query - An object containing itemConfigParameter and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created itemConfigParameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemConfigParameterCreateMany(query: mongoPrisma.ItemConfigParameterCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterCreateManyType>;
/**
 * Deletes an itemConfigParameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigParameterDeleteArgs} query - An object containing information related to the itemConfigParameter to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted itemConfigParameter if successful.
 * @throws {Error} - If the itemConfigParameter or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemConfigParameterDelete(query: mongoPrisma.ItemConfigParameterDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterDeleteType>;
/**
 * Deletes an itemConfigParameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigParameterDeleteManyArgs} query - An object containing information related to the itemConfigParameter to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted itemConfigParameter if successful.
 * @throws {Error} - If the itemConfigParameter or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemConfigParameterDeleteMany(query: mongoPrisma.ItemConfigParameterDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterDeleteManyType>;
/**
 * Finds and retrieves an itemConfigParameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigParameterFindUniqueArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterRead(query: mongoPrisma.ItemConfigParameterFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterReadType>;
/**
 * Finds and retrieves an itemConfigParameter from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterReadByIdType>;
/**
 * Finds and retrieves itemConfigParameters from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterReadManyByIdType>;
/**
 * Finds and retrieves first itemConfigParameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigParameterFindFirstArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterReadFirst(query: mongoPrisma.ItemConfigParameterFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterReadFirstType>;
/**
 * Finds and retrieves first itemConfigParameter from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ItemConfigParameterFindFirstOrThrowArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterReadFirstorThrow(query: mongoPrisma.ItemConfigParameterFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterReadFirstorThrowType>;
/**
 * Finds and retrieves itemConfigParameters from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigParameterFindManyArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterReadMany(query: mongoPrisma.ItemConfigParameterFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterReadManyType>;
/**
 * Updates a itemConfigParameter in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigParameterUpdateArgs} query - An object containing information for updating the itemConfigParameter.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemConfigParameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemConfigParameterUpdate(query: mongoPrisma.ItemConfigParameterUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterUpdateType>;
/**
 * Updates itemConfigParameters in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigParameterUpdateManyArgs} query - An object containing information for updating the itemConfigParameter.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemConfigParameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemConfigParameterUpdateMany(query: mongoPrisma.ItemConfigParameterUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemConfigParameterUpdateManyType>;
