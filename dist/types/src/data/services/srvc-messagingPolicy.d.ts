import { PrismaClient as mongoClient, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { PrismaClient as postgresClient } from "../prisma/generated/postgresClient";
export interface CreateOneMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyCreateArgs;
    [key: string]: any;
}
export interface CreateManyMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyCreateManyInput | mongoPrisma.MessagingPolicyCreateManyInput[];
    [key: string]: any;
}
export interface DeleteOneMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyDeleteArgs;
    parameter?: mongoPrisma.ParameterDeleteArgs;
    transaction?: mongoPrisma.TransactionDeleteArgs;
    [key: string]: any;
}
export interface DeleteManyMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyDeleteManyArgs;
    [key: string]: any;
}
export interface UpdateOneMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyUpdateArgs;
    [key: string]: any;
}
export interface UpdateManyMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyUpdateManyArgs;
    [key: string]: any;
}
export interface ReadOneMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyFindUniqueArgs;
    [key: string]: any;
}
export interface ReadManyMessagingPolicy {
    messagingPolicy: mongoPrisma.MessagingPolicyFindManyArgs;
    [key: string]: any;
}
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneMessagingPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createOneMessagingPolicy(data: CreateOneMessagingPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    parameter: string[];
    topic: string;
    QOS: number;
    retain: boolean | null;
    messageExpiry: number | null;
    correlationData: string | null;
    payloadFormat: string[];
    confPayloadFormat: string[];
    frequency: number | null;
    isLoggedMessage: boolean;
    messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
    commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
    bootMessage: string | null;
    statusValidateMessage: string | null;
    terminateMessage: string | null;
    customMessage: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyMessagingPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function createManyMessagingPolicy(data: CreateOneMessagingPolicy[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneMessagingPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteOneMessagingPolicy(data: DeleteOneMessagingPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    parameter: string[];
    topic: string;
    QOS: number;
    retain: boolean | null;
    messageExpiry: number | null;
    correlationData: string | null;
    payloadFormat: string[];
    confPayloadFormat: string[];
    frequency: number | null;
    isLoggedMessage: boolean;
    messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
    commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
    bootMessage: string | null;
    statusValidateMessage: string | null;
    terminateMessage: string | null;
    customMessage: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyMessagingPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
export declare function deleteManyMessagingPolicy(data: DeleteOneMessagingPolicy[], postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<any[]>;
/**
 * Finds and retrieves a messagingPolicy from a database based on specified criteria.
 *
 * @param {ReadOneMessagingPolicy} data - An object containing search criteria and options for messagingPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of messagingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readOneMessagingPolicy(data: ReadOneMessagingPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    parameter: string[];
    topic: string;
    QOS: number;
    retain: boolean | null;
    messageExpiry: number | null;
    correlationData: string | null;
    payloadFormat: string[];
    confPayloadFormat: string[];
    frequency: number | null;
    isLoggedMessage: boolean;
    messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
    commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
    bootMessage: string | null;
    statusValidateMessage: string | null;
    terminateMessage: string | null;
    customMessage: string | null;
    createdAt: Date;
    updatedAt: Date;
} | null>;
/**
 * Finds and retrieves messagingPolicys from a database based on specified criteria.
 *
 * @param {ReadManyMessagingPolicy} data - An object containing search criteria and options for messagingPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of messagingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function readManyMessagingPolicy(data: ReadManyMessagingPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    parameter: string[];
    topic: string;
    QOS: number;
    retain: boolean | null;
    messageExpiry: number | null;
    correlationData: string | null;
    payloadFormat: string[];
    confPayloadFormat: string[];
    frequency: number | null;
    isLoggedMessage: boolean;
    messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
    commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
    bootMessage: string | null;
    statusValidateMessage: string | null;
    terminateMessage: string | null;
    customMessage: string | null;
    createdAt: Date;
    updatedAt: Date;
}[]>;
/**
 * Updates a messagingPolicy in a database based on the provided data.
 *
 * @param {UpdateOneMessagingPolicy} data - An object containing information for updating the messagingPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated messagingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateOneMessagingPolicy(data: UpdateOneMessagingPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<{
    id: string;
    parameter: string[];
    topic: string;
    QOS: number;
    retain: boolean | null;
    messageExpiry: number | null;
    correlationData: string | null;
    payloadFormat: string[];
    confPayloadFormat: string[];
    frequency: number | null;
    isLoggedMessage: boolean;
    messageType: import("../prisma/generated/mongoClient").$Enums.MessageType;
    commandType: import("../prisma/generated/mongoClient").$Enums.CommandType;
    bootMessage: string | null;
    statusValidateMessage: string | null;
    terminateMessage: string | null;
    customMessage: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Updates messagingPolicys in a database based on the provided data.
 *
 * @param {UpdateManyMessagingPolicy} data - An object containing information for updating the messagingPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated messagingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function updateManyMessagingPolicy(data: UpdateManyMessagingPolicy, postgresTx?: postgresClient, mongoTx?: mongoClient): Promise<mongoPrisma.BatchPayload>;
