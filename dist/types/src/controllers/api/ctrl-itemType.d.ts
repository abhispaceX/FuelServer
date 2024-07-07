import { ItemType } from "../../core/prisma/generated/mongoClient";
import { CommunicationPolicyRelation } from "../../core/services";
import { MongoPrismaTransaction } from "../../core/services/index";
type handleItemTypeData = {
    name: string;
    vendorId: string;
    description?: string;
    parameterIds?: string[];
};
type handleItemTypeUpdateData = {
    name: string;
    vendorId: string;
    description?: string;
    parameterIds?: string[] | {
        push?: string[];
        pop?: string[];
    };
};
/**
 * Handles the creation of an item type with the provided data.
 *
 * @async
 * @function
 * @name handleItemTypeCreate
 * @param {handleItemData} data - The data required to create the item type.
 * @returns {Promise<Object>} - A promise that resolves to information about the created item type and thing type.
 *
 * @throws {Error} If an error occurs during the item type creation process.
 *
 */
export declare function handleItemTypeCreate(data: handleItemTypeData, clusterId: string): Promise<{
    itemType: import("../../core/services").srvcItemTypeCreateType;
    vendor: {
        id: string;
        clusterId: string;
        name: string;
        ItemIds: string[];
        ItemTypeIds: string[];
        CommunicationPolicyIds: string[];
        ParameterIds: string[];
        industry: import("../../core/prisma/generated/postgresClient").$Enums.Industry;
        isPrimary: boolean;
        createdAt: Date;
        updatedAt: Date;
    } & {
        Cluster: import("../../core/services").ClusterRelation;
    } & {
        VendorAuthToken: import("../../core/services").VendorAuthTokenRelation | null;
    };
}>;
export declare function handleItemTypeCreateMany(data: handleItemTypeData[], clusterId: string): Promise<PromiseSettledResult<{
    itemType: import("../../core/services").srvcItemTypeCreateType;
    vendor: {
        id: string;
        clusterId: string;
        name: string;
        ItemIds: string[];
        ItemTypeIds: string[];
        CommunicationPolicyIds: string[];
        ParameterIds: string[];
        industry: import("../../core/prisma/generated/postgresClient").$Enums.Industry;
        isPrimary: boolean;
        createdAt: Date;
        updatedAt: Date;
    } & {
        Cluster: import("../../core/services").ClusterRelation;
    } & {
        VendorAuthToken: import("../../core/services").VendorAuthTokenRelation | null;
    };
    thingType: import("aws-sdk/clients/iot").CreateThingTypeResponse;
}>[]>;
/**
 * Handles the update of an item type with the provided data.
 *
 * @async
 * @function
 * @name handleItemTypeUpdate
 * @param {ItemType&{CommunicationPolicies?: CommunicationPolicy[]}} itemType - The existing item type to be updated.
 * @param {handleItemData} data - The data to be updated in the item type.
 * @returns {Promise<Object>} - A promise that resolves to the updated item type.
 *
 * @throws {Error} If there is an error during the item type update process.
 *
 */
export declare function handleItemTypeUpdate(params: {
    itemType: ItemType & {
        CommunicationPolicies?: CommunicationPolicyRelation[];
    };
    data: handleItemTypeUpdateData & {
        Parameters?: {
            connect: {
                id: string;
            }[];
            disconnect: {
                id: string;
            }[];
        };
    };
}, clusterId: string): Promise<import("../../core/services").srvcItemTypeUpdateType>;
/**
 * Adds base parameters to the provided array of parameter IDs within a transaction.
 *
 * @async
 * @function
 * @name addBaseParameters
 * @param {string[] | undefined} parameterIds - The array of parameter IDs to which base parameters will be added.
 * @param {MongoPrismaTransaction} transaction - The transaction object for database operations.
 * @returns {Promise<Array>} - A promise that resolves to the updated array of parameter IDs.
 *
 * @throws {Error} If there is an error during the addition of base parameters.
 */
export declare function addBaseParameters(params: {
    parameterIds: string[] | undefined;
    vendorId: string;
    clusterId: string;
    transaction: MongoPrismaTransaction;
}): Promise<any>;
export {};
