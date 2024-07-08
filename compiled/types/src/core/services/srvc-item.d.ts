import { Item, ItemConfiguration, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { ActionTemplateRelation, CommunicationPolicyRelation, DeviceRelation, GatewayRelation, GoogleConfigRelation, HomeKitConfigRelation, ItemTypeRelation, MongoPrismaTransaction, operationType, srvcClusterReadByIdType } from "./index";
import { AlexaConfigRelation } from "./srvc-alexaConfig";
export type ItemRelation = {
    id: string;
    name: string;
    communicationPolicyId: string;
    isSecure: boolean;
    itemTypeId: string;
    vendorId: string;
    clusterId: string;
    gatewayId: string | null;
};
export declare const itemInclude: {
    select: {
        id: boolean;
        name: boolean;
        communicationPolicyId: boolean;
        isSecure: boolean;
        itemTypeId: boolean;
        vendorId: boolean;
        clusterId: boolean;
        gatewayId: boolean;
    };
};
export type srvcItemCreateType = Item & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    ItemConfiguration: ItemConfiguration | null;
} & {
    ItemType: ItemTypeRelation;
} & {
    Gateway: GatewayRelation | null;
} & {
    Devices: DeviceRelation[];
} & {
    ActionTemplates: ActionTemplateRelation[];
} & {
    AlexaConfigs: AlexaConfigRelation[];
} & {
    GoogleConfigs: GoogleConfigRelation[];
} & {
    HomekitConfigs: HomeKitConfigRelation[];
};
export type srvcItemCreateManyType = srvcItemCreateType[];
export type srvcItemUpdateType = Item & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    ItemConfiguration: ItemConfiguration | null;
} & {
    ItemType: ItemTypeRelation;
} & {
    Gateway: GatewayRelation | null;
} & {
    Devices: DeviceRelation[];
} & {
    ActionTemplates: ActionTemplateRelation[];
} & {
    AlexaConfigs: AlexaConfigRelation[];
} & {
    GoogleConfigs: GoogleConfigRelation[];
} & {
    HomekitConfigs: HomeKitConfigRelation[];
};
export type srvcItemUpdateManyType = srvcItemUpdateType[];
export type srvcItemDeleteType = Item & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    ItemConfiguration: ItemConfiguration | null;
} & {
    ItemType: ItemTypeRelation;
} & {
    Gateway: GatewayRelation | null;
} & {
    Devices: DeviceRelation[];
} & {
    ActionTemplates: ActionTemplateRelation[];
} & {
    AlexaConfigs: AlexaConfigRelation[];
} & {
    GoogleConfigs: GoogleConfigRelation[];
} & {
    HomekitConfigs: HomeKitConfigRelation[];
};
export type srvcItemDeleteManyType = srvcItemDeleteType[];
export type srvcItemReadByIdType = (Item & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    ItemConfiguration: ItemConfiguration | null;
} & {
    ItemType: ItemTypeRelation;
} & {
    Gateway: GatewayRelation | null;
} & {
    Devices: DeviceRelation[];
} & {
    ActionTemplates: ActionTemplateRelation[];
} & {
    AlexaConfigs: AlexaConfigRelation[];
} & {
    GoogleConfigs: GoogleConfigRelation[];
} & {
    HomekitConfigs: HomeKitConfigRelation[];
}) | null;
export type srvcItemReadManyByIdType = srvcItemReadByIdType[];
export type srvcItemReadType = (Item & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    ItemConfiguration?: ItemConfiguration | null;
} & {
    ItemType?: ItemTypeRelation;
} & {
    Gateway?: GatewayRelation | null;
} & {
    Devices?: DeviceRelation[];
} & {
    ActionTemplates?: ActionTemplateRelation[];
} & {
    AlexaConfigs?: AlexaConfigRelation[];
} & {
    GoogleConfigs?: GoogleConfigRelation[];
} & {
    HomekitConfigs?: HomeKitConfigRelation[];
}) | null;
export type srvcItemReadManyType = (Item & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    ItemConfiguration?: ItemConfiguration | null;
} & {
    ItemType?: ItemTypeRelation;
} & {
    Gateway?: GatewayRelation | null;
} & {
    Devices?: DeviceRelation[];
} & {
    ActionTemplates?: ActionTemplateRelation[];
} & {
    AlexaConfigs?: AlexaConfigRelation[];
} & {
    GoogleConfigs?: GoogleConfigRelation[];
} & {
    HomekitConfigs?: HomeKitConfigRelation[];
})[];
export type srvcItemReadFirstorThrowType = Item & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    ItemConfiguration?: ItemConfiguration | null;
} & {
    ItemType?: ItemTypeRelation;
} & {
    Gateway?: GatewayRelation | null;
} & {
    Devices?: DeviceRelation[];
} & {
    ActionTemplates?: ActionTemplateRelation[];
} & {
    AlexaConfigs?: AlexaConfigRelation[];
} & {
    GoogleConfigs?: GoogleConfigRelation[];
} & {
    HomekitConfigs?: HomeKitConfigRelation[];
};
export type srvcItemReadFirstType = srvcItemReadFirstorThrowType | null;
export declare function srvcItemUpdateCluster(cluster: srvcClusterReadByIdType & {
    VendorIds: string[];
    AccountIds: string[];
    ProjectIds: string[];
}): Promise<import("./srvc-cluster").srvcClusterUpdateType>;
export declare function srvcItemUpdateVendor(vendorId: string): Promise<import("./srvc-vendor").srvcVendorUpdateType>;
export declare function srvcItemCache(data: any, operation: operationType): void;
export declare function srvcItemCacheByObject(items: any[]): void;
/**
 * Creates an item and an associated account in a database.
 *
 * @param {mongoPrisma.ItemCreateArgs} query - An object containing item and account data.
 * @returns {Promise<srvcItemCreateType>} - A Promise that resolves to the created item.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemCreate(query: mongoPrisma.ItemCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemCreateType>;
/**
 * Creates an item and an associated account in a database.
 *
 * @param {mongoPrisma.ItemCreateManyArgs} query - An object containing item and account data.
 * @returns {Promise<srvcItemCreateManyType>} - A Promise that resolves to the created item.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemCreateMany(query: mongoPrisma.ItemCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemCreateManyType>;
/**
 * Deletes an item, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemDeleteArgs} query - An object containing information related to the item to be deleted.
 * @returns {Promise<srvcItemDeleteType>} - A Promise that resolves to the deleted item if successful.
 * @throws {Error} - If the item or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemDelete(query: mongoPrisma.ItemDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemDeleteType>;
/**
 * Deletes an item, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemDeleteManyArgs} query - An object containing information related to the item to be deleted.
 * @returns {Promise<srvcItemDeleteManyType>} - A Promise that resolves to the deleted item if successful.
 * @throws {Error} - If the item or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemDeleteMany(query: mongoPrisma.ItemDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemDeleteManyType>;
/**
 * Finds and retrieves an item from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemFindUniqueArgs} query - An object containing search criteria and options for item retrieval.
 * @returns {Promise<srvcItemReadType>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemRead(query: mongoPrisma.ItemFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemReadType>;
/**
 * Finds and retrieves an item from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for item retrieval.
 * @returns {Promise<srvcItemReadByIdType>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcItemReadByIdType>;
/**
 * Finds and retrieves items from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for item retrieval.
 * @returns {Promise<srvcItemReadManyByIdType>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcItemReadManyByIdType>;
/**
 * Finds and retrieves first item from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemFindFirstArgs} query - An object containing search criteria and options for item retrieval.
 * @returns {Promise<srvcItemReadFirstType>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemReadFirst(query: mongoPrisma.ItemFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemReadFirstType>;
/**
 * Finds and retrieves first item from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ItemFindFirstOrThrowArgs} query - An object containing search criteria and options for item retrieval.
 * @returns {Promise<srvcItemReadFirstorThrowType>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemReadFirstorThrow(query: mongoPrisma.ItemFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemReadFirstorThrowType>;
/**
 * Finds and retrieves items from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemFindManyArgs} query - An object containing search criteria and options for item retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemReadMany(query: mongoPrisma.ItemFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemReadManyType>;
/**
 * Updates a item in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemUpdateArgs} query - An object containing information for updating the item.
 * @returns {Promise<srvcItemUpdateType>} - A Promise that resolves to the updated item if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemUpdate(query: mongoPrisma.ItemUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemUpdateType>;
/**
 * Updates items in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemUpdateManyArgs} query - An object containing information for updating the item.
 * @returns {Promise<srvcItemUpdateManyType>} - A Promise that resolves to the updated item if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemUpdateMany(query: mongoPrisma.ItemUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcItemUpdateManyType>;
