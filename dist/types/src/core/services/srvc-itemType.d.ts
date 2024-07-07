import { ItemType, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { CommunicationPolicyRelation, ItemRelation, MongoPrismaTransaction, ParameterRelation, operationType, srvcClusterReadByIdType, srvcVendorReadByIdType } from "./index";
export type ItemTypeRelation = {
    id: string;
    name: string;
    vendorId: string;
    clusterId: string;
};
export declare const itemTypeInclude: {
    select: {
        id: boolean;
        name: boolean;
        vendorId: boolean;
        clusterId: boolean;
    };
};
export type srvcItemTypeCreateType = ItemType & {
    Parameters: ParameterRelation[];
} & {
    CommunicationPolicies: CommunicationPolicyRelation[];
} & {
    Items: ItemRelation[];
};
export type srvcItemTypeCreateManyType = srvcItemTypeCreateType[];
export type srvcItemTypeUpdateType = ItemType & {
    Parameters: ParameterRelation[];
} & {
    CommunicationPolicies: CommunicationPolicyRelation[];
} & {
    Items: ItemRelation[];
};
export type srvcItemTypeUpdateManyType = srvcItemTypeUpdateType[];
export type srvcItemTypeDeleteType = ItemType & {
    Parameters: ParameterRelation[];
} & {
    CommunicationPolicies: CommunicationPolicyRelation[];
} & {
    Items: ItemRelation[];
};
export type srvcItemTypeDeleteManyType = srvcItemTypeDeleteType[];
export type srvcItemTypeReadByIdType = (ItemType & {
    Parameters: ParameterRelation[];
} & {
    CommunicationPolicies: CommunicationPolicyRelation[];
} & {
    Items: ItemRelation[];
}) | null;
export type srvcItemTypeReadManyByIdType = srvcItemTypeReadByIdType[];
export type srvcItemTypeReadType = (ItemType & {
    Parameters?: ParameterRelation[];
} & {
    CommunicationPolicies?: CommunicationPolicyRelation[];
} & {
    Items?: ItemRelation[];
}) | null;
export type srvcItemTypeReadManyType = (ItemType & {
    Parameters?: ParameterRelation[];
} & {
    CommunicationPolicies?: CommunicationPolicyRelation[];
} & {
    Items?: ItemRelation[];
})[];
export type srvcItemTypeReadFirstorThrowType = ItemType & {
    Parameters?: ParameterRelation[];
} & {
    CommunicationPolicies?: CommunicationPolicyRelation[];
} & {
    Items?: ItemRelation[];
};
export type srvcItemTypeReadFirstType = srvcItemTypeReadFirstorThrowType | null;
export declare function srvcItemTypeUpdateCluster(cluster: srvcClusterReadByIdType & {
    VendorIds: string[];
    AccountIds: string[];
    ProjectIds: string[];
}): Promise<import("./srvc-cluster").srvcClusterUpdateType>;
export declare function srvcItemTypeUpdateVendor(vendor: srvcVendorReadByIdType): Promise<import("./srvc-vendor").srvcVendorUpdateType>;
export declare function srvcItemTypeCache(data: any, operation: operationType): void;
export declare function srvcItemTypeCacheById(itemTypeIds: string[]): void;
export declare function srvcItemTypeCacheByObject(itemTypes: any[]): void;
/**
 * Creates an itemType and an associated account in a database.
 *
 * @param {mongoPrisma.ItemTypeCreateArgs} query - An object containing itemType and account data.
 * @returns {Promise<srvcItemTypeCreateType>} - A Promise that resolves to the created itemType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemTypeCreate(query: mongoPrisma.ItemTypeCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeCreateType>;
/**
 * Creates an itemType and an associated account in a database.
 *
 * @param {mongoPrisma.ItemTypeCreateManyArgs} query - An object containing itemType and account data.
 * @returns {Promise<srvcItemTypeCreateManyType>} - A Promise that resolves to the created itemType.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemTypeCreateMany(query: mongoPrisma.ItemTypeCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeCreateManyType>;
/**
 * Deletes an itemType, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemTypeDeleteArgs} query - An object containing information related to the itemType to be deleted.
 * @returns {Promise<srvcItemTypeDeleteType>} - A Promise that resolves to the deleted itemType if successful.
 * @throws {Error} - If the itemType or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemTypeDelete(query: mongoPrisma.ItemTypeDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeDeleteType>;
/**
 * Deletes an itemType, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemTypeDeleteManyArgs} query - An object containing information related to the itemType to be deleted.
 * @returns {Promise<srvcItemTypeDeleteManyType>} - A Promise that resolves to the deleted itemType if successful.
 * @throws {Error} - If the itemType or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemTypeDeleteMany(query: mongoPrisma.ItemTypeDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeDeleteManyType>;
/**
 * Finds and retrieves an itemType from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemTypeFindUniqueArgs} query - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemTypeRead(query: mongoPrisma.ItemTypeFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeReadType>;
/**
 * Finds and retrieves an itemType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadByIdType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemTypeReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeReadByIdType>;
/**
 * Finds and retrieves itemTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadManyByIdType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemTypeReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeReadManyByIdType>;
/**
 * Finds and retrieves first itemType from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemTypeFindFirstArgs} query - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadFirstType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemTypeReadFirst(query: mongoPrisma.ItemTypeFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeReadFirstType>;
/**
 * Finds and retrieves first itemType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ItemTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadFirstorThrowType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemTypeReadFirstorThrow(query: mongoPrisma.ItemTypeFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeReadFirstorThrowType>;
/**
 * Finds and retrieves itemTypes from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemTypeFindManyArgs} query - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadManyType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemTypeReadMany(query: mongoPrisma.ItemTypeFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeReadManyType>;
/**
 * Updates a itemType in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemTypeUpdateArgs} query - An object containing information for updating the itemType.
 * @returns {Promise<srvcItemTypeUpdateType>} - A Promise that resolves to the updated itemType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemTypeUpdate(query: mongoPrisma.ItemTypeUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeUpdateType>;
/**
 * Updates itemTypes in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemTypeUpdateManyArgs} query - An object containing information for updating the itemType.
 * @returns {Promise<srvcItemTypeUpdateManyType>} - A Promise that resolves to the updated itemType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemTypeUpdateMany(query: mongoPrisma.ItemTypeUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemTypeUpdateManyType>;
