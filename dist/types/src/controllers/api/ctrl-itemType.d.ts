import { CommunicationPolicy, ItemType } from "../../data/prisma/generated/mongoClient";
import { MongoPrismaTransaction } from "../../data/services/index";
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
export declare function handleItemTypeCreate(data: handleItemTypeData, organizationId: string): Promise<{
    itemType: import("../../data/services").srvcItemTypeCreateType;
    vendor: {
        id: string;
        organizationId: string;
        name: string;
        ItemIds: string[];
        ItemTypeIds: string[];
        CommunicationPolicyIds: string[];
        ParameterIds: string[];
        industry: import("../../data/prisma/generated/postgresClient").$Enums.Industry;
        isPrimary: boolean;
        createdAt: Date;
        updatedAt: Date;
    } & {
        Organization: {
            id: string;
            name: string;
            industry: import("../../data/prisma/generated/postgresClient").$Enums.Industry;
            DeviceIds: string[];
            ItemIds: string[];
            ItemTypeIds: string[];
            CommunicationPolicyIds: string[];
            ParameterIds: string[];
            isDeleted: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        VendorAuthToken: {
            id: string;
            authType: import("../../data/prisma/generated/postgresClient").$Enums.AuthType;
            apiToken: string | null;
            clientId: string | null;
            clientSecret: string | null;
            authorizationUrl: string | null;
            tokenUrl: string | null;
            redirectUri: string | null;
            accessToken: string | null;
            requestAccessBodyFormat: import("../../data/prisma/generated/postgresClient").Prisma.JsonValue;
            tokenType: import("../../data/prisma/generated/postgresClient").$Enums.TokenType;
            expiresOn: Date | null;
            refreshToken: string | null;
            certificate: string | null;
            privateKey: string | null;
            publicKey: string | null;
            macKey: string | null;
            macAlgorithm: string | null;
            vendorId: string;
        } | null;
    };
}>;
export declare function handleItemTypeCreateMany(data: handleItemTypeData[], organizationId: string): Promise<PromiseSettledResult<{
    itemType: import("../../data/services").srvcItemTypeCreateType;
    vendor: {
        id: string;
        organizationId: string;
        name: string;
        ItemIds: string[];
        ItemTypeIds: string[];
        CommunicationPolicyIds: string[];
        ParameterIds: string[];
        industry: import("../../data/prisma/generated/postgresClient").$Enums.Industry;
        isPrimary: boolean;
        createdAt: Date;
        updatedAt: Date;
    } & {
        Organization: {
            id: string;
            name: string;
            industry: import("../../data/prisma/generated/postgresClient").$Enums.Industry;
            DeviceIds: string[];
            ItemIds: string[];
            ItemTypeIds: string[];
            CommunicationPolicyIds: string[];
            ParameterIds: string[];
            isDeleted: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        VendorAuthToken: {
            id: string;
            authType: import("../../data/prisma/generated/postgresClient").$Enums.AuthType;
            apiToken: string | null;
            clientId: string | null;
            clientSecret: string | null;
            authorizationUrl: string | null;
            tokenUrl: string | null;
            redirectUri: string | null;
            accessToken: string | null;
            requestAccessBodyFormat: import("../../data/prisma/generated/postgresClient").Prisma.JsonValue;
            tokenType: import("../../data/prisma/generated/postgresClient").$Enums.TokenType;
            expiresOn: Date | null;
            refreshToken: string | null;
            certificate: string | null;
            privateKey: string | null;
            publicKey: string | null;
            macKey: string | null;
            macAlgorithm: string | null;
            vendorId: string;
        } | null;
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
        CommunicationPolicies?: CommunicationPolicy[];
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
}, organizationId: string): Promise<import("../../data/services").srvcItemTypeUpdateType>;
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
    organizationId: string;
    transaction: MongoPrismaTransaction;
}): Promise<any>;
export {};
