import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export declare function srvcItemConfigParameterCacheByObject(itemConfigParameters: any): void;
/**
 * Creates an itemConfigParameter and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigParameterCreateArgs} query - An object containing itemConfigParameter and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created itemConfigParameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemConfigParameterCreate(query: mongoPrisma.ItemConfigParameterCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    ItemConfiguration: {
        id: string;
        componentCount: number | null;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    };
    Parameter: {
        id: string;
        name: string;
        value: mongoPrisma.JsonValue;
        type: import("../prisma/generated/mongoClient").$Enums.VariableType;
        pinCount: number | null;
        pinType: import("../prisma/generated/mongoClient").$Enums.PinType | null;
        vendorId: string;
        organizationId: string;
        itemTypeIds: string[];
        messagingPolicyIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    itemConfigurationId: string;
    parameterId: string;
    pins: string[];
    type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
    componentNumber: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an itemConfigParameter and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigParameterCreateManyArgs} query - An object containing itemConfigParameter and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created itemConfigParameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcItemConfigParameterCreateMany(query: mongoPrisma.ItemConfigParameterCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    ItemConfiguration: {
        id: string;
        componentCount: number | null;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    };
    Parameter: {
        id: string;
        name: string;
        value: mongoPrisma.JsonValue;
        type: import("../prisma/generated/mongoClient").$Enums.VariableType;
        pinCount: number | null;
        pinType: import("../prisma/generated/mongoClient").$Enums.PinType | null;
        vendorId: string;
        organizationId: string;
        itemTypeIds: string[];
        messagingPolicyIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    itemConfigurationId: string;
    parameterId: string;
    pins: string[];
    type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
    componentNumber: number | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an itemConfigParameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigParameterDeleteArgs} query - An object containing information related to the itemConfigParameter to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted itemConfigParameter if successful.
 * @throws {Error} - If the itemConfigParameter or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemConfigParameterDelete(query: mongoPrisma.ItemConfigParameterDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    ItemConfiguration: {
        id: string;
        componentCount: number | null;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    };
    Parameter: {
        id: string;
        name: string;
        value: mongoPrisma.JsonValue;
        type: import("../prisma/generated/mongoClient").$Enums.VariableType;
        pinCount: number | null;
        pinType: import("../prisma/generated/mongoClient").$Enums.PinType | null;
        vendorId: string;
        organizationId: string;
        itemTypeIds: string[];
        messagingPolicyIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    itemConfigurationId: string;
    parameterId: string;
    pins: string[];
    type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
    componentNumber: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an itemConfigParameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigParameterDeleteManyArgs} query - An object containing information related to the itemConfigParameter to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted itemConfigParameter if successful.
 * @throws {Error} - If the itemConfigParameter or associated entities are not found or the operation is not valid.
 */
export declare function srvcItemConfigParameterDeleteMany(query: mongoPrisma.ItemConfigParameterDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    ItemConfiguration: {
        id: string;
        componentCount: number | null;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    };
    Parameter: {
        id: string;
        name: string;
        value: mongoPrisma.JsonValue;
        type: import("../prisma/generated/mongoClient").$Enums.VariableType;
        pinCount: number | null;
        pinType: import("../prisma/generated/mongoClient").$Enums.PinType | null;
        vendorId: string;
        organizationId: string;
        itemTypeIds: string[];
        messagingPolicyIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    itemConfigurationId: string;
    parameterId: string;
    pins: string[];
    type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
    componentNumber: number | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an itemConfigParameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigParameterFindUniqueArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterRead(query: mongoPrisma.ItemConfigParameterFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    itemConfigurationId: string;
    parameterId: string;
    pins: string[];
    type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
    componentNumber: number | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an itemConfigParameter from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves itemConfigParameters from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first itemConfigParameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigParameterFindFirstArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterReadFirst(query: mongoPrisma.ItemConfigParameterFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    itemConfigurationId: string;
    parameterId: string;
    pins: string[];
    type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
    componentNumber: number | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first itemConfigParameter from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ItemConfigParameterFindFirstOrThrowArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterReadFirstorThrow(query: mongoPrisma.ItemConfigParameterFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    itemConfigurationId: string;
    parameterId: string;
    pins: string[];
    type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
    componentNumber: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves itemConfigParameters from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigParameterFindManyArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcItemConfigParameterReadMany(query: mongoPrisma.ItemConfigParameterFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    itemConfigurationId: string;
    parameterId: string;
    pins: string[];
    type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
    componentNumber: number | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a itemConfigParameter in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigParameterUpdateArgs} query - An object containing information for updating the itemConfigParameter.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemConfigParameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemConfigParameterUpdate(query: mongoPrisma.ItemConfigParameterUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    ItemConfiguration: {
        id: string;
        componentCount: number | null;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    };
    Parameter: {
        id: string;
        name: string;
        value: mongoPrisma.JsonValue;
        type: import("../prisma/generated/mongoClient").$Enums.VariableType;
        pinCount: number | null;
        pinType: import("../prisma/generated/mongoClient").$Enums.PinType | null;
        vendorId: string;
        organizationId: string;
        itemTypeIds: string[];
        messagingPolicyIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    itemConfigurationId: string;
    parameterId: string;
    pins: string[];
    type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
    componentNumber: number | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates itemConfigParameters in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigParameterUpdateManyArgs} query - An object containing information for updating the itemConfigParameter.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemConfigParameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcItemConfigParameterUpdateMany(query: mongoPrisma.ItemConfigParameterUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    ItemConfiguration: {
        id: string;
        componentCount: number | null;
        itemId: string;
        createdAt: Date;
        updatedAt: Date;
    };
    Parameter: {
        id: string;
        name: string;
        value: mongoPrisma.JsonValue;
        type: import("../prisma/generated/mongoClient").$Enums.VariableType;
        pinCount: number | null;
        pinType: import("../prisma/generated/mongoClient").$Enums.PinType | null;
        vendorId: string;
        organizationId: string;
        itemTypeIds: string[];
        messagingPolicyIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    itemConfigurationId: string;
    parameterId: string;
    pins: string[];
    type: import("../prisma/generated/mongoClient").$Enums.ParameterType;
    componentNumber: number | null;
    createdAt: Date;
    updatedAt: Date;
})[]>;
