import { $Enums, CommunicationPolicy, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { ConnectionPolicyRelation, GatewayRelation, ItemRelation, ItemTypeRelation, MessagingPolicyRelation, MongoPrismaTransaction, operationType, srvcClusterReadByIdType } from "./index";
export type CommunicationPolicyRelation = {
    id: string;
    name: string;
    protocol: $Enums.ProtocolType;
    centric: $Enums.Centric;
    clusterId: string;
    vendorId: string;
    itemTypeId: string;
};
export declare const communicationPolicyInclude: {
    select: {
        id: boolean;
        name: boolean;
        protocol: boolean;
        centric: boolean;
        clusterId: boolean;
        vendorId: boolean;
        itemTypeId: boolean;
    };
};
export type srvcCommunicationPolicyCreateType = CommunicationPolicy & {
    ItemType: ItemTypeRelation;
} & {
    Messages: MessagingPolicyRelation[];
} & {
    ConnectionPolicies: ConnectionPolicyRelation[];
} & {
    Items: ItemRelation[];
} & {
    Gateways: GatewayRelation[];
};
export type srvcCommunicationPolicyCreateManyType = srvcCommunicationPolicyCreateType[];
export type srvcCommunicationPolicyUpdateType = CommunicationPolicy & {
    ItemType: ItemTypeRelation;
} & {
    Messages: MessagingPolicyRelation[];
} & {
    ConnectionPolicies: ConnectionPolicyRelation[];
} & {
    Items: ItemRelation[];
} & {
    Gateways: GatewayRelation[];
};
export type srvcCommunicationPolicyUpdateManyType = srvcCommunicationPolicyUpdateType[];
export type srvcCommunicationPolicyDeleteType = CommunicationPolicy & {
    ItemType: ItemTypeRelation;
} & {
    Messages: MessagingPolicyRelation[];
} & {
    ConnectionPolicies: ConnectionPolicyRelation[];
} & {
    Items: ItemRelation[];
} & {
    Gateways: GatewayRelation[];
};
export type srvcCommunicationPolicyDeleteManyType = srvcCommunicationPolicyDeleteType[];
export type srvcCommunicationPolicyReadByIdType = (CommunicationPolicy & {
    ItemType: ItemTypeRelation;
} & {
    Messages: MessagingPolicyRelation[];
} & {
    ConnectionPolicies: ConnectionPolicyRelation[];
} & {
    Items: ItemRelation[];
} & {
    Gateways: GatewayRelation[];
}) | null;
export type srvcCommunicationPolicyReadManyByIdType = srvcCommunicationPolicyReadByIdType[];
export type srvcCommunicationPolicyReadType = (CommunicationPolicy & {
    ItemType?: ItemTypeRelation;
} & {
    Messages?: MessagingPolicyRelation[];
} & {
    ConnectionPolicies?: ConnectionPolicyRelation[];
} & {
    Items?: ItemRelation[];
} & {
    Gateways?: GatewayRelation[];
}) | null;
export type srvcCommunicationPolicyReadManyType = (CommunicationPolicy & {
    ItemType?: ItemTypeRelation;
} & {
    Messages?: MessagingPolicyRelation[];
} & {
    ConnectionPolicies?: ConnectionPolicyRelation[];
} & {
    Items?: ItemRelation[];
} & {
    Gateways?: GatewayRelation[];
})[];
export type srvcCommunicationPolicyReadFirstorThrowType = CommunicationPolicy & {
    ItemType?: ItemTypeRelation;
} & {
    Messages?: MessagingPolicyRelation[];
} & {
    ConnectionPolicies?: ConnectionPolicyRelation[];
} & {
    Items?: ItemRelation[];
} & {
    Gateways?: GatewayRelation[];
};
export type srvcCommunicationPolicyReadFirstType = srvcCommunicationPolicyReadFirstorThrowType | null;
export declare function srvcCommunicationPolicyUpdateCluster(cluster: srvcClusterReadByIdType & {
    VendorIds: string[];
    AccountIds: string[];
    ProjectIds: string[];
}): Promise<import("./srvc-cluster").srvcClusterUpdateType>;
export declare function srvcCommunicationPolicyUpdateVendor(vendorId: string): Promise<import("./srvc-vendor").srvcVendorUpdateType>;
export declare function srvcCommunicationPolicyCache(data: any, operation: operationType): void;
export declare function srvcCommunicationPolicyCacheByObject(communicationPolicies: any[]): void;
/**
 * Creates an communicationPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.CommunicationPolicyCreateArgs} query - An object containing communicationPolicy and account data.
 * @returns {Promise<srvcCommunicationPolicyCreateType>} - A Promise that resolves to the created communicationPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcCommunicationPolicyCreate(query: mongoPrisma.CommunicationPolicyCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyCreateType>;
/**
 * Creates an communicationPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.CommunicationPolicyCreateManyArgs} query - An object containing communicationPolicy and account data.
 * @returns {Promise<srvcCommunicationPolicyCreateManyType>} - A Promise that resolves to the created communicationPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcCommunicationPolicyCreateMany(query: mongoPrisma.CommunicationPolicyCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyCreateManyType>;
/**
 * Deletes an communicationPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.CommunicationPolicyDeleteArgs} query - An object containing information related to the communicationPolicy to be deleted.
 * @returns {Promise<srvcCommunicationPolicyDeleteType>} - A Promise that resolves to the deleted communicationPolicy if successful.
 * @throws {Error} - If the communicationPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcCommunicationPolicyDelete(query: mongoPrisma.CommunicationPolicyDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyDeleteType>;
/**
 * Deletes an communicationPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.CommunicationPolicyDeleteManyArgs} query - An object containing information related to the communicationPolicy to be deleted.
 * @returns {Promise<srvcCommunicationPolicyDeleteManyType>} - A Promise that resolves to the deleted communicationPolicy if successful.
 * @throws {Error} - If the communicationPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcCommunicationPolicyDeleteMany(query: mongoPrisma.CommunicationPolicyDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyDeleteManyType>;
/**
 * Finds and retrieves an communicationPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.CommunicationPolicyFindUniqueArgs} query - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCommunicationPolicyRead(query: mongoPrisma.CommunicationPolicyFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyReadType>;
/**
 * Finds and retrieves an communicationPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadByIdType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCommunicationPolicyReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyReadByIdType>;
/**
 * Finds and retrieves communicationPolicies from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadManyByIdType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCommunicationPolicyReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyReadManyByIdType>;
/**
 * Finds and retrieves first communicationPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.CommunicationPolicyFindFirstArgs} query - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadFirstType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCommunicationPolicyReadFirst(query: mongoPrisma.CommunicationPolicyFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyReadFirstType>;
/**
 * Finds and retrieves first communicationPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.CommunicationPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadFirstorThrowType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCommunicationPolicyReadFirstorThrow(query: mongoPrisma.CommunicationPolicyFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyReadFirstorThrowType>;
/**
 * Finds and retrieves communicationPolicies from a database based on specified criteria.
 *
 * @param {mongoPrisma.CommunicationPolicyFindManyArgs} query - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadManyType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcCommunicationPolicyReadMany(query: mongoPrisma.CommunicationPolicyFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyReadManyType>;
/**
 * Updates a communicationPolicy in a database based on the provided data.
 *
 * @param {mongoPrisma.CommunicationPolicyUpdateArgs} query - An object containing information for updating the communicationPolicy.
 * @returns {Promise<srvcCommunicationPolicyUpdateType>} - A Promise that resolves to the updated communicationPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcCommunicationPolicyUpdate(query: mongoPrisma.CommunicationPolicyUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyUpdateType>;
/**
 * Updates communicationPolicies in a database based on the provided data.
 *
 * @param {mongoPrisma.CommunicationPolicyUpdateManyArgs} query - An object containing information for updating the communicationPolicy.
 * @returns {Promise<srvcCommunicationPolicyUpdateManyType>} - A Promise that resolves to the updated communicationPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcCommunicationPolicyUpdateMany(query: mongoPrisma.CommunicationPolicyUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcCommunicationPolicyUpdateManyType>;
