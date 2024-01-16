import { MongoPrismaTransaction } from ".";
import { Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
export declare function srvcTransactionCacheByObject(transactions: any): void;
/**
 * Creates an transaction and an associated account in a database.
 *
 * @param {mongoPrisma.TransactionCreateArgs} query - An object containing transaction and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created transaction.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcTransactionCreate(query: mongoPrisma.TransactionCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Component: {
        id: string;
        componentState: import("../prisma/generated/mongoClient").$Enums.ComponentState;
        activeActionId: string | null;
        componentNumber: number;
        isDeleted: boolean;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MessagingPolicy: {
        id: string;
        parameterIds: string[];
        topic: string;
        QOS: number | null;
        retain: boolean | null;
        messageExpiry: number | null;
        correlationData: string | null;
        payloadFormat: string | null;
        confPayloadFormat: string | null;
        frequency: number | null;
        accessToken: string | null;
        isLoggedMessage: boolean;
        messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
        policyType: import("../prisma/generated/mongoClient").$Enums.PolicyType;
        communicationPolicyId: string;
        sessionConfigId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    isConfirmation: boolean | null;
    messagingPolicyId: string;
    actionId: string | null;
    componentId: string | null;
    expiryDate: Date | null;
    metadata: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
    sessionId: string | null;
}>;
/**
 * Creates an transaction and an associated account in a database.
 *
 * @param {mongoPrisma.TransactionCreateManyArgs} query - An object containing transaction and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created transaction.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcTransactionCreateMany(query: mongoPrisma.TransactionCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Component: {
        id: string;
        componentState: import("../prisma/generated/mongoClient").$Enums.ComponentState;
        activeActionId: string | null;
        componentNumber: number;
        isDeleted: boolean;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MessagingPolicy: {
        id: string;
        parameterIds: string[];
        topic: string;
        QOS: number | null;
        retain: boolean | null;
        messageExpiry: number | null;
        correlationData: string | null;
        payloadFormat: string | null;
        confPayloadFormat: string | null;
        frequency: number | null;
        accessToken: string | null;
        isLoggedMessage: boolean;
        messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
        policyType: import("../prisma/generated/mongoClient").$Enums.PolicyType;
        communicationPolicyId: string;
        sessionConfigId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    isConfirmation: boolean | null;
    messagingPolicyId: string;
    actionId: string | null;
    componentId: string | null;
    expiryDate: Date | null;
    metadata: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
    sessionId: string | null;
})[]>;
/**
 * Deletes an transaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.TransactionDeleteArgs} query - An object containing information related to the transaction to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted transaction if successful.
 * @throws {Error} - If the transaction or associated entities are not found or the operation is not valid.
 */
export declare function srvcTransactionDelete(query: mongoPrisma.TransactionDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Component: {
        id: string;
        componentState: import("../prisma/generated/mongoClient").$Enums.ComponentState;
        activeActionId: string | null;
        componentNumber: number;
        isDeleted: boolean;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MessagingPolicy: {
        id: string;
        parameterIds: string[];
        topic: string;
        QOS: number | null;
        retain: boolean | null;
        messageExpiry: number | null;
        correlationData: string | null;
        payloadFormat: string | null;
        confPayloadFormat: string | null;
        frequency: number | null;
        accessToken: string | null;
        isLoggedMessage: boolean;
        messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
        policyType: import("../prisma/generated/mongoClient").$Enums.PolicyType;
        communicationPolicyId: string;
        sessionConfigId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    isConfirmation: boolean | null;
    messagingPolicyId: string;
    actionId: string | null;
    componentId: string | null;
    expiryDate: Date | null;
    metadata: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
    sessionId: string | null;
}>;
/**
 * Deletes an transaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.TransactionDeleteManyArgs} query - An object containing information related to the transaction to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted transaction if successful.
 * @throws {Error} - If the transaction or associated entities are not found or the operation is not valid.
 */
export declare function srvcTransactionDeleteMany(query: mongoPrisma.TransactionDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Component: {
        id: string;
        componentState: import("../prisma/generated/mongoClient").$Enums.ComponentState;
        activeActionId: string | null;
        componentNumber: number;
        isDeleted: boolean;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MessagingPolicy: {
        id: string;
        parameterIds: string[];
        topic: string;
        QOS: number | null;
        retain: boolean | null;
        messageExpiry: number | null;
        correlationData: string | null;
        payloadFormat: string | null;
        confPayloadFormat: string | null;
        frequency: number | null;
        accessToken: string | null;
        isLoggedMessage: boolean;
        messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
        policyType: import("../prisma/generated/mongoClient").$Enums.PolicyType;
        communicationPolicyId: string;
        sessionConfigId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    isConfirmation: boolean | null;
    messagingPolicyId: string;
    actionId: string | null;
    componentId: string | null;
    expiryDate: Date | null;
    metadata: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
    sessionId: string | null;
})[]>;
/**
 * Finds and retrieves an transaction from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindUniqueArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionRead(query: mongoPrisma.TransactionFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    isConfirmation: boolean | null;
    messagingPolicyId: string;
    actionId: string | null;
    componentId: string | null;
    expiryDate: Date | null;
    metadata: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
    sessionId: string | null;
} | null>;
/**
 * Finds and retrieves an transaction from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves transactions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<any>;
/**
 * Finds and retrieves first transaction from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindFirstArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionReadFirst(query: mongoPrisma.TransactionFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    isConfirmation: boolean | null;
    messagingPolicyId: string;
    actionId: string | null;
    componentId: string | null;
    expiryDate: Date | null;
    metadata: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
    sessionId: string | null;
} | null>;
/**
 * Finds and retrieves first transaction from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.TransactionFindFirstOrThrowArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionReadFirstorThrow(query: mongoPrisma.TransactionFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    isConfirmation: boolean | null;
    messagingPolicyId: string;
    actionId: string | null;
    componentId: string | null;
    expiryDate: Date | null;
    metadata: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
    sessionId: string | null;
}>;
/**
 * Finds and retrieves transactions from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindManyArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcTransactionReadMany(query: mongoPrisma.TransactionFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    isConfirmation: boolean | null;
    messagingPolicyId: string;
    actionId: string | null;
    componentId: string | null;
    expiryDate: Date | null;
    metadata: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
    sessionId: string | null;
}[]>;
/**
 * Updates a transaction in a database based on the provided data.
 *
 * @param {mongoPrisma.TransactionUpdateArgs} query - An object containing information for updating the transaction.
 * @returns {Promise<Object>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcTransactionUpdate(query: mongoPrisma.TransactionUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<{
    Component: {
        id: string;
        componentState: import("../prisma/generated/mongoClient").$Enums.ComponentState;
        activeActionId: string | null;
        componentNumber: number;
        isDeleted: boolean;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MessagingPolicy: {
        id: string;
        parameterIds: string[];
        topic: string;
        QOS: number | null;
        retain: boolean | null;
        messageExpiry: number | null;
        correlationData: string | null;
        payloadFormat: string | null;
        confPayloadFormat: string | null;
        frequency: number | null;
        accessToken: string | null;
        isLoggedMessage: boolean;
        messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
        policyType: import("../prisma/generated/mongoClient").$Enums.PolicyType;
        communicationPolicyId: string;
        sessionConfigId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    isConfirmation: boolean | null;
    messagingPolicyId: string;
    actionId: string | null;
    componentId: string | null;
    expiryDate: Date | null;
    metadata: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
    sessionId: string | null;
}>;
/**
 * Updates transactions in a database based on the provided data.
 *
 * @param {mongoPrisma.TransactionUpdateManyArgs} query - An object containing information for updating the transaction.
 * @returns {Promise<Object>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcTransactionUpdateMany(query: mongoPrisma.TransactionUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<({
    Component: {
        id: string;
        componentState: import("../prisma/generated/mongoClient").$Enums.ComponentState;
        activeActionId: string | null;
        componentNumber: number;
        isDeleted: boolean;
        deviceId: string;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    MessagingPolicy: {
        id: string;
        parameterIds: string[];
        topic: string;
        QOS: number | null;
        retain: boolean | null;
        messageExpiry: number | null;
        correlationData: string | null;
        payloadFormat: string | null;
        confPayloadFormat: string | null;
        frequency: number | null;
        accessToken: string | null;
        isLoggedMessage: boolean;
        messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
        commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
        policyType: import("../prisma/generated/mongoClient").$Enums.PolicyType;
        communicationPolicyId: string;
        sessionConfigId: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
} & {
    id: string;
    topic: string;
    QOS: number | null;
    payload: mongoPrisma.JsonValue;
    isConfirmation: boolean | null;
    messagingPolicyId: string;
    actionId: string | null;
    componentId: string | null;
    expiryDate: Date | null;
    metadata: mongoPrisma.JsonValue;
    createdAt: Date;
    updatedAt: Date;
    sessionId: string | null;
})[]>;
