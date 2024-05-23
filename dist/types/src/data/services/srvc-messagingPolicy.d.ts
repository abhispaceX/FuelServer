import { $Enums, MessagingPolicy, Prisma as mongoPrisma } from "../prisma/generated/mongoClient";
import { ActionTemplateRelation, CommunicationPolicyRelation, MongoPrismaTransaction, ParameterRelation, TransactionRelation, operationType } from "./index";
export type MessagingPolicyRelation = {
    id: string;
    topic: string;
    communicationPolicyId: string;
    commandType: $Enums.CommandType;
    policyType: $Enums.PolicyType;
    isTopicUnique: boolean;
    payloadCentricTopic: string | null;
    parameterIds: string[];
};
export type srvcMessagingPolicyCreateType = MessagingPolicy & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Parameters: ParameterRelation[];
} & {
    Transactions: TransactionRelation[];
} & {
    ActionTemplates: ActionTemplateRelation[];
};
export type srvcMessagingPolicyCreateManyType = srvcMessagingPolicyCreateType[];
export type srvcMessagingPolicyUpdateType = MessagingPolicy & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Parameters: ParameterRelation[];
} & {
    Transactions: TransactionRelation[];
} & {
    ActionTemplates: ActionTemplateRelation[];
};
export type srvcMessagingPolicyUpdateManyType = srvcMessagingPolicyUpdateType[];
export type srvcMessagingPolicyDeleteType = MessagingPolicy & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Parameters: ParameterRelation[];
} & {
    Transactions: TransactionRelation[];
} & {
    ActionTemplates: ActionTemplateRelation[];
};
export type srvcMessagingPolicyDeleteManyType = srvcMessagingPolicyDeleteType[];
export type srvcMessagingPolicyReadByIdType = (MessagingPolicy & {
    CommunicationPolicy: CommunicationPolicyRelation;
} & {
    Parameters: ParameterRelation[];
} & {
    Transactions: TransactionRelation[];
} & {
    ActionTemplates: ActionTemplateRelation[];
}) | null;
export type srvcMessagingPolicyReadManyByIdType = srvcMessagingPolicyReadByIdType[];
export type srvcMessagingPolicyReadType = (MessagingPolicy & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    Parameters?: ParameterRelation[];
} & {
    Transactions?: TransactionRelation[];
} & {
    ActionTemplates?: ActionTemplateRelation[];
}) | null;
export type srvcMessagingPolicyReadManyType = (MessagingPolicy & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    Parameters?: ParameterRelation[];
} & {
    Transactions?: TransactionRelation[];
} & {
    ActionTemplates?: ActionTemplateRelation[];
})[];
export type srvcMessagingPolicyReadFirstorThrowType = MessagingPolicy & {
    CommunicationPolicy?: CommunicationPolicyRelation;
} & {
    Parameters?: ParameterRelation[];
} & {
    Transactions?: TransactionRelation[];
} & {
    ActionTemplates?: ActionTemplateRelation[];
};
export type srvcMessagingPolicyReadFirstType = srvcMessagingPolicyReadFirstorThrowType | null;
export declare function srvcMessagingPolicyCache(data: any, operation: operationType): void;
export declare function srvcMessagingPolicyCacheById(messagingPolicyIds: string[]): void;
export declare function srvcMessagingPolicyCacheByObject(messagingPolicies: any[]): void;
/**
 * Creates an messagingPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.MessagingPolicyCreateArgs} query - An object containing messagingPolicy and account data.
 * @returns {Promise<srvcMessagingPolicyCreateType>} - A Promise that resolves to the created messagingPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcMessagingPolicyCreate(query: mongoPrisma.MessagingPolicyCreateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyCreateType>;
/**
 * Creates an messagingPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.MessagingPolicyCreateManyArgs} query - An object containing messagingPolicy and account data.
 * @returns {Promise<srvcMessagingPolicyCreateManyType>} - A Promise that resolves to the created messagingPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
export declare function srvcMessagingPolicyCreateMany(query: mongoPrisma.MessagingPolicyCreateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyCreateManyType>;
/**
 * Deletes an messagingPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.MessagingPolicyDeleteArgs} query - An object containing information related to the messagingPolicy to be deleted.
 * @returns {Promise<srvcMessagingPolicyDeleteType>} - A Promise that resolves to the deleted messagingPolicy if successful.
 * @throws {Error} - If the messagingPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcMessagingPolicyDelete(query: mongoPrisma.MessagingPolicyDeleteArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyDeleteType>;
/**
 * Deletes an messagingPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.MessagingPolicyDeleteManyArgs} query - An object containing information related to the messagingPolicy to be deleted.
 * @returns {Promise<srvcMessagingPolicyDeleteManyType>} - A Promise that resolves to the deleted messagingPolicy if successful.
 * @throws {Error} - If the messagingPolicy or associated entities are not found or the operation is not valid.
 */
export declare function srvcMessagingPolicyDeleteMany(query: mongoPrisma.MessagingPolicyDeleteManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyDeleteManyType>;
/**
 * Finds and retrieves an messagingPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.MessagingPolicyFindUniqueArgs} query - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMessagingPolicyRead(query: mongoPrisma.MessagingPolicyFindUniqueArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyReadType>;
/**
 * Finds and retrieves an messagingPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadByIdType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMessagingPolicyReadById(id: string, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyReadByIdType>;
/**
 * Finds and retrieves messagingPolicies from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadManyByIdType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMessagingPolicyReadManyById(ids: string[], mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyReadManyByIdType>;
/**
 * Finds and retrieves first messagingPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.MessagingPolicyFindFirstArgs} query - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadFirstType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMessagingPolicyReadFirst(query: mongoPrisma.MessagingPolicyFindFirstArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyReadFirstType>;
/**
 * Finds and retrieves first messagingPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.MessagingPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadFirstorThrowType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMessagingPolicyReadFirstorThrow(query: mongoPrisma.MessagingPolicyFindFirstOrThrowArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyReadFirstorThrowType>;
/**
 * Finds and retrieves messagingPolicies from a database based on specified criteria.
 *
 * @param {mongoPrisma.MessagingPolicyFindManyArgs} query - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadManyType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
export declare function srvcMessagingPolicyReadMany(query: mongoPrisma.MessagingPolicyFindManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyReadManyType>;
/**
 * Updates a messagingPolicy in a database based on the provided data.
 *
 * @param {mongoPrisma.MessagingPolicyUpdateArgs} query - An object containing information for updating the messagingPolicy.
 * @returns {Promise<srvcMessagingPolicyUpdateType>} - A Promise that resolves to the updated messagingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcMessagingPolicyUpdate(query: mongoPrisma.MessagingPolicyUpdateArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyUpdateType>;
/**
 * Updates messagingPolicies in a database based on the provided data.
 *
 * @param {mongoPrisma.MessagingPolicyUpdateManyArgs} query - An object containing information for updating the messagingPolicy.
 * @returns {Promise<srvcMessagingPolicyUpdateManyType>} - A Promise that resolves to the updated messagingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
export declare function srvcMessagingPolicyUpdateMany(query: mongoPrisma.MessagingPolicyUpdateManyArgs, mongoTx?: MongoPrismaTransaction): Promise<srvcMessagingPolicyUpdateManyType>;
