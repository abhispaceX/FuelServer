import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export declare function srvcItemConfigurationCacheByObject(itemConfigurations: any): void;
/**
 * Creates an itemConfiguration and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigurationCreateArgs} query - An object containing itemConfiguration and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created itemConfiguration.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemConfigurationCreate(query: mongoPrisma.ItemConfigurationCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
        communicationPolicyId: string;
        firmware: string | null;
        itemVersion: number | null;
        description: string | null;
        tags: string[];
        isSecure: boolean | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ItemConfigParameters: {
        id: string;
        itemConfigurationId: string;
        parameterId: string;
        pins: string[];
        type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
        componentNumber: number | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    componentCount: number | null;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an itemConfiguration and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigurationCreateManyArgs} query - An object containing itemConfiguration and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created itemConfiguration.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemConfigurationCreateMany(query: mongoPrisma.ItemConfigurationCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
        communicationPolicyId: string;
        firmware: string | null;
        itemVersion: number | null;
        description: string | null;
        tags: string[];
        isSecure: boolean | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ItemConfigParameters: {
        id: string;
        itemConfigurationId: string;
        parameterId: string;
        pins: string[];
        type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
        componentNumber: number | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    componentCount: number | null;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an itemConfiguration, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigurationDeleteArgs} query - An object containing information related to the itemConfiguration to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted itemConfiguration if successful.
 * @throws {Error} - If the itemConfiguration or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemConfigurationDelete(query: mongoPrisma.ItemConfigurationDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
        communicationPolicyId: string;
        firmware: string | null;
        itemVersion: number | null;
        description: string | null;
        tags: string[];
        isSecure: boolean | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ItemConfigParameters: {
        id: string;
        itemConfigurationId: string;
        parameterId: string;
        pins: string[];
        type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
        componentNumber: number | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    componentCount: number | null;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an itemConfiguration, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigurationDeleteManyArgs} query - An object containing information related to the itemConfiguration to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted itemConfiguration if successful.
 * @throws {Error} - If the itemConfiguration or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemConfigurationDeleteMany(query: mongoPrisma.ItemConfigurationDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
        communicationPolicyId: string;
        firmware: string | null;
        itemVersion: number | null;
        description: string | null;
        tags: string[];
        isSecure: boolean | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ItemConfigParameters: {
        id: string;
        itemConfigurationId: string;
        parameterId: string;
        pins: string[];
        type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
        componentNumber: number | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    componentCount: number | null;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an itemConfiguration from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigurationFindUniqueArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationRead(query: mongoPrisma.ItemConfigurationFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    componentCount: number | null;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an itemConfiguration from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves itemConfigurations from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first itemConfiguration from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigurationFindFirstArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationReadFirst(query: mongoPrisma.ItemConfigurationFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    componentCount: number | null;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first itemConfiguration from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ItemConfigurationFindFirstOrThrowArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationReadFirstorThrow(query: mongoPrisma.ItemConfigurationFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    componentCount: number | null;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves itemConfigurations from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigurationFindManyArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigurationReadMany(query: mongoPrisma.ItemConfigurationFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    componentCount: number | null;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a itemConfiguration in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigurationUpdateArgs} query - An object containing information for updating the itemConfiguration.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemConfiguration if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemConfigurationUpdate(query: mongoPrisma.ItemConfigurationUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
        communicationPolicyId: string;
        firmware: string | null;
        itemVersion: number | null;
        description: string | null;
        tags: string[];
        isSecure: boolean | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ItemConfigParameters: {
        id: string;
        itemConfigurationId: string;
        parameterId: string;
        pins: string[];
        type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
        componentNumber: number | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    componentCount: number | null;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates itemConfigurations in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigurationUpdateManyArgs} query - An object containing information for updating the itemConfiguration.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemConfiguration if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemConfigurationUpdateMany(query: mongoPrisma.ItemConfigurationUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Item: {
        id: string;
        name: string;
        image: string | null;
        vendorId: string;
        organizationId: string;
        itemCode: string | null;
        itemTypeId: string;
        metadata: mongoPrisma.JsonValue;
        communicationPolicyId: string;
        firmware: string | null;
        itemVersion: number | null;
        description: string | null;
        tags: string[];
        isSecure: boolean | null;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
    };
    ItemConfigParameters: {
        id: string;
        itemConfigurationId: string;
        parameterId: string;
        pins: string[];
        type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
        componentNumber: number | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
} & {
    id: string;
    componentCount: number | null;
    itemId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
