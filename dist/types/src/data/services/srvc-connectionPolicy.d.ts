import { MongoPrismaTransaction } from "./index";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export declare function srvcConnectionPolicyCacheByObject(connectionPolicies: any): void;
/**
 * Creates an connectionPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.ConnectionPolicyCreateArgs} query - An object containing connectionPolicy and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created connectionPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcConnectionPolicyCreate(query: mongoPrisma.ConnectionPolicyCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState | null;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Certificate: {
        id: string;
        certificateId: string | null;
        certificateARN: string | null;
        certificatePEM: string | null;
        privateKey: string | null;
        publicKey: string | null;
        connectionPolicyId: string;
        accessToken: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    CommunicationPolicy: {
        id: string;
        name: string;
        itemTypeId: string;
        organizationId: string;
        vendorId: string;
        version: number | null;
        messageFormat: import("../prisma/generated/mongoClient").$Enums.MessageFormat | null;
        messageStructure: string;
        confMessageStructure: string;
        defaultConfMessage: string | null;
        protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        isFirmwareControlled: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    connectionString: string;
    communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
    shadowName: string | null;
    communicationPolicyId: string;
    apiKey: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an connectionPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.ConnectionPolicyCreateManyArgs} query - An object containing connectionPolicy and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created connectionPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcConnectionPolicyCreateMany(query: mongoPrisma.ConnectionPolicyCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState | null;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Certificate: {
        id: string;
        certificateId: string | null;
        certificateARN: string | null;
        certificatePEM: string | null;
        privateKey: string | null;
        publicKey: string | null;
        connectionPolicyId: string;
        accessToken: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    CommunicationPolicy: {
        id: string;
        name: string;
        itemTypeId: string;
        organizationId: string;
        vendorId: string;
        version: number | null;
        messageFormat: import("../prisma/generated/mongoClient").$Enums.MessageFormat | null;
        messageStructure: string;
        confMessageStructure: string;
        defaultConfMessage: string | null;
        protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        isFirmwareControlled: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    connectionString: string;
    communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
    shadowName: string | null;
    communicationPolicyId: string;
    apiKey: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Deletes an connectionPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ConnectionPolicyDeleteArgs} query - An object containing information related to the connectionPolicy to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted connectionPolicy if successful.
 * @throws {Error} - If the connectionPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcConnectionPolicyDelete(query: mongoPrisma.ConnectionPolicyDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState | null;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Certificate: {
        id: string;
        certificateId: string | null;
        certificateARN: string | null;
        certificatePEM: string | null;
        privateKey: string | null;
        publicKey: string | null;
        connectionPolicyId: string;
        accessToken: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    CommunicationPolicy: {
        id: string;
        name: string;
        itemTypeId: string;
        organizationId: string;
        vendorId: string;
        version: number | null;
        messageFormat: import("../prisma/generated/mongoClient").$Enums.MessageFormat | null;
        messageStructure: string;
        confMessageStructure: string;
        defaultConfMessage: string | null;
        protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        isFirmwareControlled: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    connectionString: string;
    communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
    shadowName: string | null;
    communicationPolicyId: string;
    apiKey: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an connectionPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ConnectionPolicyDeleteManyArgs} query - An object containing information related to the connectionPolicy to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted connectionPolicy if successful.
 * @throws {Error} - If the connectionPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcConnectionPolicyDeleteMany(query: mongoPrisma.ConnectionPolicyDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState | null;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Certificate: {
        id: string;
        certificateId: string | null;
        certificateARN: string | null;
        certificatePEM: string | null;
        privateKey: string | null;
        publicKey: string | null;
        connectionPolicyId: string;
        accessToken: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    CommunicationPolicy: {
        id: string;
        name: string;
        itemTypeId: string;
        organizationId: string;
        vendorId: string;
        version: number | null;
        messageFormat: import("../prisma/generated/mongoClient").$Enums.MessageFormat | null;
        messageStructure: string;
        confMessageStructure: string;
        defaultConfMessage: string | null;
        protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        isFirmwareControlled: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    connectionString: string;
    communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
    shadowName: string | null;
    communicationPolicyId: string;
    apiKey: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
/**
 * Finds and retrieves an connectionPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.ConnectionPolicyFindUniqueArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyRead(query: mongoPrisma.ConnectionPolicyFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    connectionString: string;
    communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
    shadowName: string | null;
    communicationPolicyId: string;
    apiKey: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves an connectionPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves connectionPolicys from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first connectionPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.ConnectionPolicyFindFirstArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyReadFirst(query: mongoPrisma.ConnectionPolicyFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    connectionString: string;
    communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
    shadowName: string | null;
    communicationPolicyId: string;
    apiKey: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves first connectionPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ConnectionPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyReadFirstorThrow(query: mongoPrisma.ConnectionPolicyFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    connectionString: string;
    communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
    shadowName: string | null;
    communicationPolicyId: string;
    apiKey: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Finds and retrieves connectionPolicys from a database based on specified criteria.
 *
 * @param {mongoPrisma.ConnectionPolicyFindManyArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcConnectionPolicyReadMany(query: mongoPrisma.ConnectionPolicyFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    connectionString: string;
    communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
    shadowName: string | null;
    communicationPolicyId: string;
    apiKey: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a connectionPolicy in a database based on the provided data.
 *
 * @param {mongoPrisma.ConnectionPolicyUpdateArgs} query - An object containing information for updating the connectionPolicy.
 * @returns {Promise<Object>} - A Promise that resolves to the updated connectionPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcConnectionPolicyUpdate(query: mongoPrisma.ConnectionPolicyUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState | null;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Certificate: {
        id: string;
        certificateId: string | null;
        certificateARN: string | null;
        certificatePEM: string | null;
        privateKey: string | null;
        publicKey: string | null;
        connectionPolicyId: string;
        accessToken: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    CommunicationPolicy: {
        id: string;
        name: string;
        itemTypeId: string;
        organizationId: string;
        vendorId: string;
        version: number | null;
        messageFormat: import("../prisma/generated/mongoClient").$Enums.MessageFormat | null;
        messageStructure: string;
        confMessageStructure: string;
        defaultConfMessage: string | null;
        protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        isFirmwareControlled: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    connectionString: string;
    communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
    shadowName: string | null;
    communicationPolicyId: string;
    apiKey: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates connectionPolicys in a database based on the provided data.
 *
 * @param {mongoPrisma.ConnectionPolicyUpdateManyArgs} query - An object containing information for updating the connectionPolicy.
 * @returns {Promise<Object>} - A Promise that resolves to the updated connectionPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcConnectionPolicyUpdateMany(query: mongoPrisma.ConnectionPolicyUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: import("../prisma/generated/mongoClient").$Enums.DeviceState;
        metadata: mongoPrisma.JsonValue;
        deviceState: mongoPrisma.JsonValue;
        serialNumber: string;
        locationId: string | null;
        provisionState: import("../prisma/generated/mongoClient").$Enums.ProvisionState | null;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    };
    Certificate: {
        id: string;
        certificateId: string | null;
        certificateARN: string | null;
        certificatePEM: string | null;
        privateKey: string | null;
        publicKey: string | null;
        connectionPolicyId: string;
        accessToken: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    CommunicationPolicy: {
        id: string;
        name: string;
        itemTypeId: string;
        organizationId: string;
        vendorId: string;
        version: number | null;
        messageFormat: import("../prisma/generated/mongoClient").$Enums.MessageFormat | null;
        messageStructure: string;
        confMessageStructure: string;
        defaultConfMessage: string | null;
        protocol: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
        isFirmwareControlled: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    connectionString: string;
    communicationType: import("../prisma/generated/mongoClient").$Enums.ProtocolType;
    connectionType: import("../prisma/generated/mongoClient").$Enums.ConnectionType;
    shadowName: string | null;
    communicationPolicyId: string;
    apiKey: string | null;
    deviceId: string;
    createdAt: Date;
    updatedAt: Date;
})[]>;
