import { $Enums, CommunicationPolicy, DeviceSessionConfig, MessagingPolicy } from "../../data/prisma/generated/mongoClient";
import { MessagingPolicyRelation } from "../../data/services";
import { MongoPrismaTransaction } from "../../data/services/index";
type handleCommunicationPolicyData = {
    name: string;
    protocol: $Enums.ProtocolType;
    itemTypeId: string;
    isFirmwareControlled: boolean;
    version?: number;
    messageStructure?: string;
    messageFormat?: $Enums.MessageFormat;
    confMessageStructure?: string;
    payloadCentricMessageStructure?: string;
    payloadCentricConfMessageStructure?: string;
    payloadCentricTopics?: string[];
    centric?: $Enums.Centric;
    defaultConfMessage?: string;
};
type handleMessagingPolicyData = {
    topic: string;
    parameterIds: string[];
    communicationPolicyId: string;
    isTopicUnique?: boolean;
    payloadCentricTopic?: string;
    payloadFormat?: string;
    confPayloadFormat?: string;
    isPreFilled?: boolean;
    headers?: string;
    QOS?: number;
    retain?: boolean;
    messageExpiry?: number;
    correlationData?: string;
    frequency?: number;
    isLoggedMessage?: boolean;
    messageType?: $Enums.MessageType;
    commandType?: $Enums.CommandType;
    policyType?: $Enums.PolicyType;
    sessionConfigId?: string;
};
type handleMessagingPolicyUpdateData = {
    topic: string;
    parameterIds: string[] | {
        push?: string[];
        pop?: string[];
    };
    communicationPolicyId: string;
    isTopicUnique?: boolean;
    payloadCentricTopic?: string;
    payloadFormat?: string;
    confPayloadFormat?: string;
    headers?: string;
    QOS?: number;
    retain?: boolean;
    messageExpiry?: number;
    correlationData?: string;
    frequency?: number;
    isLoggedMessage?: boolean;
    messageType?: $Enums.MessageType;
    commandType?: $Enums.CommandType;
    policyType?: $Enums.PolicyType;
    sessionConfigId?: string;
};
type handleSessionConfigData = {
    updates: string[];
    start: string;
    stop: string;
    timeout?: number;
};
/**
 * Handles the creation of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyCreate
 * @param {handleCommunicationPolicyData} data - The data needed to create the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created communication policy and base messaging policies.
 *
 * @throws {Error} If there is an error during the communication policy creation.
 *
 */
export declare function handleCommunicationPolicyCreate(data: handleCommunicationPolicyData, organizationId: string): Promise<{
    communicationPolicy: import("../../data/services").srvcCommunicationPolicyReadByIdType;
    baseMessagingPolicies: any;
    itemType: {
        id: string;
        name: string;
        synonyms: string[];
        vendorId: string;
        organizationId: string;
        description: string | null;
        parameterIds: string[];
        createdAt: Date;
        updatedAt: Date;
    } & {
        Parameters: import("../../data/services").ParameterRelation[];
    } & {
        CommunicationPolicies: import("../../data/services").CommunicationPolicyRelation[];
    } & {
        Items: import("../../data/services").ItemRelation[];
    };
}>;
/**
 * Handles the creation of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyCreateMany
 * @param {handleCommunicationPolicyData} data - The data needed to create the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created communication policy and base messaging policies.
 *
 * @throws {Error} If there is an error during the communication policy creation.
 *
 */
export declare function handleCommunicationPolicyCreateMany(data: handleCommunicationPolicyData[], organizationId: string): Promise<any[]>;
/**
 * Handles the update of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyUpdate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleCommunicationPolicyData} data - The data to update the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to the updated communication policy.
 *
 * @throws {Error} If there is an error during the communication policy update.
 *
 */
export declare function handleCommunicationPolicyUpdate(communicationPolicy: CommunicationPolicy & {
    Messages?: MessagingPolicyRelation[];
}, data: handleCommunicationPolicyData): Promise<import("../../data/services").srvcCommunicationPolicyUpdateType>;
/**
 * Handles the creation of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyCreate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for creating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the created messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy creation.
 *
 */
export declare function handleMessagingPolicyCreate(communicationPolicy: CommunicationPolicy & {
    Messages?: MessagingPolicyRelation[];
}, data: handleMessagingPolicyData & {
    stopMessagingPolicy?: string;
    updateMessagingPolicies?: string[];
    syncTimeout?: number;
}, transaction?: MongoPrismaTransaction): Promise<import("../../data/services").srvcMessagingPolicyCreateType>;
/**
 * Handles the creation of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyCreate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for creating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the created messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy creation.
 *
 */
export declare function handleMessagingPolicyCreateMany(communicationPolicy: CommunicationPolicy & {
    Messages?: MessagingPolicyRelation[];
}, data: (handleMessagingPolicyData & {
    stopMessagingPolicy?: string;
    updateMessagingPolicies?: string[];
    syncTimeout?: number;
})[]): Promise<PromiseSettledResult<{
    id: string;
    parameterIds: string[];
    topic: string;
    isTopicUnique: boolean;
    payloadCentricTopic: string | null;
    headers: string | null;
    QOS: number;
    retain: boolean;
    messageExpiry: number | null;
    correlationData: string | null;
    payloadFormat: string | null;
    confPayloadFormat: string | null;
    frequency: number | null;
    accessToken: string | null;
    isLoggedMessage: boolean;
    messageType: $Enums.MessageType;
    commandType: $Enums.CommandType;
    policyType: $Enums.PolicyType;
    communicationPolicyId: string;
    sessionConfigId: string | null;
    createdAt: Date;
    updatedAt: Date;
} & {
    CommunicationPolicy: import("../../data/services").CommunicationPolicyRelation;
} & {
    Parameters: import("../../data/services").ParameterRelation[];
} & {
    ActionTemplates: import("../../data/services").ActionTemplateRelation[];
}>[]>;
/**
 * Handles the update of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyUpdate
 * @param {MessagingPolicy} messagingPolicy - The existing messaging policy object.
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for updating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the updated messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy update.
 *
 */
export declare function handleMessagingPolicyUpdate(messagingPolicy: MessagingPolicy, communicationPolicy: CommunicationPolicy & {
    Messages?: MessagingPolicyRelation[];
}, data: handleMessagingPolicyUpdateData & {
    stopMessagingPolicy?: string;
    updateMessagingPolicies?: string[];
    syncTimeout?: number;
}): Promise<import("../../data/services").srvcMessagingPolicyUpdateType>;
export declare function handleMessagingPolicyDelete(messagingPolicy: MessagingPolicy): Promise<import("../../data/services").srvcMessagingPolicyDeleteType>;
export declare function handleSessionConfigCreate(data: handleSessionConfigData): Promise<import("../../data/services").srvcDeviceSessionConfigCreateType>;
export declare function handleSessionConfigDelete(sessionConfig: DeviceSessionConfig): Promise<{
    id: string;
    updates: string[];
    start: string;
    stop: string;
    timeout: number;
    createdAt: Date;
    updatedAt: Date;
}>;
/**
 * Generates and creates base messaging policies for a communication policy.
 *
 * @async
 * @function
 * @name generateBaseMessagingPolicies
 * @param {CommunicationPolicy} communicationPolicy - The communication policy for which to generate base messaging policies.
 * @param {MongoPrismaTransaction} transaction - The database transaction object.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the generated base messaging policies.
 *
 * @throws {Error} If there is an error during the base messaging policy generation.
 *
 */
export declare function generateBaseMessagingPolicies(communicationPolicy: CommunicationPolicy, transaction: MongoPrismaTransaction): Promise<{
    syncMessagePolicy: any;
    lockUnlockMessagePolicy: any;
    publishMessagePolicy: any;
    otaRequestMessagePolicy: any;
    otaValidateMessagePolicy: any;
    otaInitializeMessagePolicy: any;
    bootMessagePolicy: any;
} | undefined>;
/**
 * Generates and retrieves base parameters for a communication policy.
 *
 * @async
 * @function
 * @name generateBaseParameters
 * @param {CommunicationPolicy} communicationPolicy - The communication policy for which to generate base parameters.
 * @param {MongoPrismaTransaction} transaction - The database transaction object.
 * @returns {Promise<?Object>} - A promise that resolves to an object containing the generated base parameters, or `null` if any base parameter is not found.
 *
 * @throws {Error} If there is an error during the base parameter generation.
 *
 */
export declare function generateBaseParameters(communicationPolicy: CommunicationPolicy, transaction: MongoPrismaTransaction): Promise<{
    statusParam: any;
    otaRequestActionId: any;
    dataParam: any;
    secret: any;
} | null>;
export {};
