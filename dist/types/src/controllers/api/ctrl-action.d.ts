import { $Enums, AccessPolicy, CommunicationPolicy, Component, ConnectionPolicy, Device, InteractionLog, Item, MessagingPolicy, Parameter, Prisma, Transaction } from "../../data/prisma/generated/mongoClient";
import { srvcDeviceReadManyByIdType } from "../../data/services";
import { Request } from "express";
type CreateActionRequest = {
    action: {
        topic: string;
        payload: Record<string, any>;
        componentId?: string;
        options?: {
            qos?: number;
            retain?: boolean;
            userProperties?: string;
            contentType?: string;
            responseTopic?: string;
            correlationData?: string;
            messageExpiry?: number;
        };
    }[];
    isUserGenerated: Boolean;
    isAutomated: Boolean;
    accountId?: string;
    actionType?: $Enums.MessageType;
    metadata?: Record<string, any>;
};
export type PayloadValidation = {
    messagingPolicy: MessagingPolicy & {
        Parameters?: Parameter[];
    };
    payload: Record<string, any>;
    parameters: Parameter[];
    status: boolean;
};
/**
 * Checks whether the payload format matches the messaging policy parameters of the respective Device.
 *
 * @function
 * @name isValidMessage
 *
 *
 * @param {Device} device - The device object.
 * @param {Object} message - The message to be validated.
 * @param {string} message.topicName - The name of the topic.
 * @param {Record<string, any>} message.payload - Payload associated with the message.
 *
 * @returns {Promise<PayloadValidation>} - A promise that resolves to an object containing messaging policy, payload, and parameters if the message is valid.
 *
 * @throws {Error} Throws an error with a descriptive message in case of validation failure.
 *   The error message indicates the invalid parameter, expected rules, and received value.
 *   Example: `Error: Invalid Parameter Value sent! Parameter Name: paramName. Expected parameter rules: Parameter Type: STRING. Parameter Value: "receivedValue".`
 */
export declare function isValidMessage(device: Device & {
    Components?: Component[];
} & {
    ConnectionPolicy?: ConnectionPolicy | null;
}, message: {
    topic: string;
    payload: Record<string, any>;
}): Promise<PayloadValidation>;
/**
 * Retrieves context data for performing an action based on the provided request.
 *
 * @async
 * @function
 * @name retrieveActionContextData
 * @param {CreateActionRequest} data - The data object containing information about Action creation.
 * @returns {Promise<{ components: (Component & { Device?: Device })[]; connectionPolicies: ConnectionPolicy[]; devices: (Device & { Components?: Component[] } & { ConnectionPolicy?: ConnectionPolicy | null })[] }>} - A promise that resolves to an object containing components, connection policies, and devices relevant to the action.
 * @throws {Error} Throws an error with a descriptive message in case of invalid request structures or unavailable data.
 *   Example: `Error: Request Body Invalid Structure, please add Component or Device Ids, to create an Action.`
 *   Example: `Error: Thing Groups Not Available.`
 *   Example: `Error: Thing Group Name is Invalid.`
 */
export declare function retrieveActionContextData(data: CreateActionRequest): Promise<{
    components: any[];
    connectionPolicies: any[];
    devices: srvcDeviceReadManyByIdType;
    actionContext: {
        id: number;
        topicTemplate: string;
        topic: string;
        protocol: string;
        topicType: string;
        topicId: string;
        topicName: string;
        payload: Record<string, any>;
        componentId: string | undefined;
        actionType: $Enums.MessageType | undefined;
        options: {
            qos?: number | undefined;
            retain?: boolean | undefined;
            userProperties?: string | undefined;
            contentType?: string | undefined;
            responseTopic?: string | undefined;
            correlationData?: string | undefined;
            messageExpiry?: number | undefined;
        } | undefined;
        deviceIds: string[];
    }[];
}>;
/**
 * Creates action and handles routing and processing according to its communication policy.
 *
 * @async
 * @function
 * @name handleActionRouting
 * @param {CreateActionRequest} data - The data object containing information about the action.
 * @throws {Error} Throws an error with a descriptive message in case of failures during action routing or processing.
 *   Example: `Error: Request Body Invalid Structure, please add Component or Device Ids, to create an Action.`
 *   Example: `Error: Thing Groups Not Available.`
 *   Example: `Error: ThingGroupName is Invalid.`
 *   Example: `Error: Ocpp Action sent is invalid`
 *   Example: `Error: Device sent is invalid!`
 */
export declare function handleActionRouting(data: CreateActionRequest, req: Request): Promise<PromiseSettledResult<PromiseSettledResult<any>[] | undefined>[] | undefined>;
/**
 * This function replaces values in a given input string with data obtained from a source object.
 *
 * @function
 * @name fillPayloadTemplateValues
 * @param {string} inputString - The string in which values are to be replaced.
 * @param {Record<string, any>} source - The source object providing data for replacement in the template.
 * @param {RegExp} regex - A regular expression used to identify variables for replacement.
 * @returns {string} - The string after its values are replaced.
 *
 * @throws {Error} If there is an error during the base messaging policy generation.
 *
 */
export declare const fillPayloadTemplateValues: (inputString: string, source: Record<string, any>, regex: RegExp) => string;
/**
 * This function retrieves data from the second object whenever a value in the first object matches the specified regular expression. It invokes an extractor function to modify how the data is stored in the result.
 *
 * @function
 * @name extractDataFromObjectTemplate
 * @param {Record<string, any>} obj1 - The primary object used for validation against the regex.
 * @param {Record<string, any>} obj2 - The object from which the data will be extracted.
 * @param {RegExp} regex - A regular expression; when matched, the extractor function is executed.
 * @param {Function} extractor - The function responsible for modifying the result based on the extracted data.
 * @returns {Record<string, any>} - The result object, modified according to the execution of the extractor function. Returns an empty object if no match is found.
 *
 * @throws {Error} If there is an error during the base messaging policy generation.
 *
 */
export declare function extractDataFromObjectTemplate(obj1: Record<string, any>, obj2: Record<string, any>, regex: RegExp, extractor: Function): Record<string, any>;
/**
 * The custom function for extracting data. this is created to be used with extractDataFromObjectTemplate function.
 *
 * @async
 * @function
 * @name handleHTTPAction
 * @param {string} valueInTemplate - The string that matched in the object that is being checked with regex.
 * @param {any} valueInObject - Value present in the object from which the data is to be extracted.
 * @param {any} currentKey - The key which contains the value matched by the regex.
 * @param {RegExp} regex - The regex that matched the valueInTemplate.
 * @param {Record<string, any>} result - The result object that is returned in the extractDataFromObjectTemplate Function.
 *
 * @throws {Error}
 *
 */
export declare const extractData: (valueInTemplate: string, valueInObject: any, currentKey: any, regex: RegExp, result: Record<string, any>) => void;
export declare function handleMultipleActionRouting(actions: CreateActionRequest[], req: Request): Promise<PromiseSettledResult<PromiseSettledResult<PromiseSettledResult<any>[] | undefined>[] | undefined>[]>;
export declare function processPublishData(msg: string | Record<string, any>, device: Device & {
    Components: Component[];
    ConnectionPolicy: ConnectionPolicy | null;
    InteractionLogs: InteractionLog[];
    Item: Item;
    AccessPolicy: AccessPolicy | null;
}, messagingPolicy?: MessagingPolicy & {
    CommunicationPolicy: CommunicationPolicy;
    Parameters: Parameter[];
    Transactions: Transaction[];
}): Promise<{
    action: any;
    transaction: {
        Component: {
            id: string;
            componentState: $Enums.ComponentState;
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
            messageType: $Enums.MessageType;
            commandType: $Enums.CommandType;
            policyType: $Enums.PolicyType;
            communicationPolicyId: string;
            sessionConfigId: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        topic: string;
        QOS: number | null;
        payload: Prisma.JsonValue;
        isConfirmation: boolean | null;
        messagingPolicyId: string;
        actionId: string | null;
        componentId: string | null;
        expiryDate: Date | null;
        metadata: Prisma.JsonValue;
        createdAt: Date;
        updatedAt: Date;
        sessionId: string | null;
    };
    device: any;
}>;
export {};
