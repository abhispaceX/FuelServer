import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateMessagingPolicy {
    messagingPolicy: mongoPrisma.XOR<mongoPrisma.MessagingPolicyCreateInput, mongoPrisma.MessagingPolicyUncheckedCreateInput>;
    [key: string]: any;
}
export interface DeleteMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyDeleteArgs;
    parameter?: mongoPrisma.ParameterDeleteArgs;
    transaction?: mongoPrisma.TransactionDeleteArgs;
    [key: string]: any;
}
export interface UpdateMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyUpdateArgs;
    [key: string]: any;
}
export interface ReadMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateMessagingPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createMessagingPolicy(data: CreateMessagingPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    parameter: string | null;
    topic: string;
    QOS: number;
    retain: boolean | null;
    messageExpiry: Date | null;
    responseTopic: string | null;
    correlationData: string | null;
    payloadFormat: string;
    confPayloadFormat: string;
    frequency: number | null;
    isLoggedMessage: boolean;
    messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
    CustomMessage: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteMessagingPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteMessagingPolicy(data: DeleteMessagingPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    parameter: string | null;
    Parameter: {
        id: string;
        name: string;
        unit: import("../prisma/generated/mongoClient").$Enums.UnitType | null;
        rangeMin: number | null;
        rangeMax: number | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
    Transaction: {
        id: string;
        topic: string;
        QOS: number | null;
        payload: mongoPrisma.JsonValue;
        messagingPolicyId: string;
        actionId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[];
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        Parameter: number;
        BootMessage: number;
        StatusValidateMessage: number;
        TerminateMessage: number;
        Transaction: number;
    };
    topic: string;
    QOS: number;
    retain: boolean | null;
    messageExpiry: Date | null;
    responseTopic: string | null;
    correlationData: string | null;
    payloadFormat: string;
    confPayloadFormat: string;
    frequency: number | null;
    isLoggedMessage: boolean;
    messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
    CustomMessage: string[];
    BootMessage: {
        id: string;
        name: string;
        version: number | null;
        bootMessage: string | null;
        statusValidateMessage: string | null;
        terminateMessage: string | null;
        customMessages: string[];
        createdAt: Date;
        updatedAt: Date;
    }[];
    StatusValidateMessage: {
        id: string;
        name: string;
        version: number | null;
        bootMessage: string | null;
        statusValidateMessage: string | null;
        terminateMessage: string | null;
        customMessages: string[];
        createdAt: Date;
        updatedAt: Date;
    }[];
    TerminateMessage: {
        id: string;
        name: string;
        version: number | null;
        bootMessage: string | null;
        statusValidateMessage: string | null;
        terminateMessage: string | null;
        customMessages: string[];
        createdAt: Date;
        updatedAt: Date;
    }[];
}>;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadMessagingPolicy} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readMessagingPolicy(data: ReadMessagingPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    parameter: string | null;
    topic: string;
    QOS: number;
    retain: boolean | null;
    messageExpiry: Date | null;
    responseTopic: string | null;
    correlationData: string | null;
    payloadFormat: string;
    confPayloadFormat: string;
    frequency: number | null;
    isLoggedMessage: boolean;
    messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
    CustomMessage: string[];
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateMessagingPolicy} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateMessagingPolicy(data: UpdateMessagingPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    parameter: string | null;
    topic: string;
    QOS: number;
    retain: boolean | null;
    messageExpiry: Date | null;
    responseTopic: string | null;
    correlationData: string | null;
    payloadFormat: string;
    confPayloadFormat: string;
    frequency: number | null;
    isLoggedMessage: boolean;
    messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
    CustomMessage: string[];
    createdAt: Date;
    updatedAt: Date;
}>;
