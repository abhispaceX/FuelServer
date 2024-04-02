import { $Enums, AccessPolicy, Action, CommunicationPolicy, Component, ConnectionPolicy, Device, InteractionLog, Item, MessagingPolicy, Parameter, Prisma, Session, Transaction } from "../../../data/prisma/generated/mongoClient";
import { AccessContext, Account, ApplicationAccessContext, Organization, Project, Role } from "../../../data/prisma/generated/postgresClient";
import { srvcComponentReadByIdType, srvcDeviceReadManyByIdType, srvcMessagingPolicyReadFirstType, srvcTransactionCreateType } from "../../../data/services";
export type CreateActionRequest = {
    action: {
        topic: string;
        payload: Record<string, any>;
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
export type ActionSpec = {
    id: number;
    topic: string;
    topicTemplate: string;
    protocol: string;
    topicType: string;
    topicId: string;
    topicName: string;
    payload: Record<string, any>;
    deviceIds: string[];
    action?: string;
    actionType?: $Enums.MessageType;
    options?: {
        qos?: number;
        retain?: boolean;
        userProperties?: string;
        contentType?: string;
        responseTopic?: string;
        correlationData?: string;
        messageExpiry?: number;
    };
};
export type PayloadValidation = {
    messagingPolicy: MessagingPolicy & {
        Parameters?: Parameter[];
    };
    payload: Record<string, any>;
    parameters: Parameter[];
    status: boolean;
};
export declare const paramRegex: RegExp;
export declare const deviceRegex: RegExp;
export declare const paramWithQuotesRegex: RegExp;
export declare const deviceWithQuotesRegex: RegExp;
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
export declare function handleActionRouting(data: CreateActionRequest, auth?: ApplicationAccessContext & {
    FUS: AccessContext;
    Account: Account & {
        Organization: Organization;
        Role: Role;
        Projects: Project[];
    };
}): Promise<PromiseSettledResult<PromiseSettledResult<any>[] | undefined>[] | undefined>;
export declare function handleMultipleActionRouting(actions: CreateActionRequest[], auth: ApplicationAccessContext & {
    FUS: AccessContext;
    Account: Account & {
        Organization: Organization;
        Role: Role;
        Projects: Project[];
    };
}): Promise<PromiseSettledResult<PromiseSettledResult<PromiseSettledResult<any>[] | undefined>[] | undefined>[]>;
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
    ConnectionPolicy?: ConnectionPolicy | null;
    Item: Item;
}, message: {
    topic: string;
    payload: Record<string, any>;
}): Promise<PayloadValidation>;
/**
 * Asynchronously checks if a given value adheres to the rules specified by a database parameter.
 *
 * @async
 * @function
 * @name isParamValid
 *
 * @param {Object} parameter - The database Parameter object with the following properties:
 * @param {string} parameter.id - Unique identifier for the parameter.
 * @param {string} parameter.name - Name of the parameter.
 * @param {string | number | boolean | JsonObject | JsonArray | null} parameter.value - Value to be validated.
 * @param {'STRING' | 'INTEGER' | 'FLOAT' | 'BOOLEAN' | 'ARRAY' | 'INTEGER_RANGE' | 'FLOAT_RANGE' | 'ENUM' | 'JSON'} parameter.type - Type of the parameter.
 * @param {number | null} parameter.pinCount - Count of pins associated with the parameter (null if not applicable).
 * @param {"DIGITAL" | "ANALOG" | null} parameter.pinType - Type of pins associated with the parameter (null if not applicable).
 * @param {string} parameter.vendorId - Unique identifier for the vendor of the parameter.
 * @param {string[]} parameter.itemTypeIds - Array of unique identifiers for item types associated with the parameter.
 * @param {string[]} parameter.messagingPolicyIds - Array of unique identifiers for messaging policies associated with the parameter.
 * @param {Date} parameter.createdAt - Date when the parameter was created.
 * @param {Date} parameter.updatedAt - Date when the parameter was last updated.
 *
 * @param {any} value - The value to be validated against the specified parameter.
 *
 * @returns {boolean} - Returns true if the value adheres to the specified parameter; otherwise, it returns false.
 *
 * @throws {Error} If there is an error during body generation, data validation, etc.
 */
export declare const isValidParam: (parameter: Parameter, value: any) => boolean;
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
    deviceIds: string[];
}>;
export declare const createTransaction: (actionId: string | undefined, topic: string, payload: Record<string, any>, messagingPolicyId: string | undefined, componentIds: string[], deviceId: string, qos?: number | undefined, globalSession?: Session | null, session?: Session | null, isConfirmation?: boolean) => Promise<any>;
export declare const processSubscribeData: (device: Device & {
    Components?: Component[];
    ConnectionPolicy?: ConnectionPolicy | null;
    CommunicationPolicy?: CommunicationPolicy & {
        Messages: MessagingPolicy[];
    };
    Item: Item;
}, action: Action, actionSpec: ActionSpec, messagingPolicy: srvcMessagingPolicyReadFirstType) => Promise<{
    message: string;
    session: {
        id: string;
        sessionConfigId: string;
        deviceId: string;
        activeActionId: string;
        isActive: boolean;
        uniqueKey: Prisma.JsonValue;
        transactionIds: string[];
        sessionType: $Enums.PolicyType;
        createdAt: Date;
        updatedAt: Date;
    } | null | undefined;
    globalSession: ({
        id: string;
        sessionConfigId: string;
        deviceId: string;
        activeActionId: string;
        isActive: boolean;
        uniqueKey: Prisma.JsonValue;
        transactionIds: string[];
        sessionType: $Enums.PolicyType;
        createdAt: Date;
        updatedAt: Date;
    } & {
        SessionConfig?: {
            id: string;
            update: string[];
            start: string;
            stop: string;
            timeout: number | null;
            createdAt: Date;
            updatedAt: Date;
        } | undefined;
    }) | null | undefined;
    components: any[];
    communicationPolicy: {
        id: string;
        name: string;
        itemTypeId: string;
        organizationId: string;
        vendorId: string;
        version: number | null;
        messageFormat: $Enums.MessageFormat | null;
        messageStructure: string;
        confMessageStructure: string;
        defaultConfMessage: string | null;
        protocol: $Enums.ProtocolType;
        isFirmwareControlled: boolean | null;
        createdAt: Date;
        updatedAt: Date;
    } & {
        ItemType: {
            id: string;
            name: string;
            vendorId: string;
            organizationId: string;
            description: string | null;
            parameterIds: string[];
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        Messages: {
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
        }[];
    } & {
        ConnectionPolicies: {
            id: string;
            connectionString: string;
            communicationType: $Enums.ProtocolType;
            connectionType: $Enums.ConnectionType;
            shadowName: string | null;
            communicationPolicyId: string;
            apiKey: string | null;
            deviceId: string;
            createdAt: Date;
            updatedAt: Date;
        }[];
    } & {
        Items: {
            id: string;
            name: string;
            image: string | null;
            vendorId: string;
            organizationId: string;
            itemCode: string | null;
            itemTypeId: string;
            metadata: Prisma.JsonValue;
            communicationPolicyId: string;
            firmware: string | null;
            itemVersion: number | null;
            description: string | null;
            tags: string[];
            isSecure: boolean | null;
            isDeleted: boolean;
            createdAt: Date;
            updatedAt: Date;
        }[];
    };
    transaction: srvcTransactionCreateType | undefined;
    confMessagingStructure: string;
    modifiedValues: Record<string, any>;
    parameters: Record<string, any>;
}>;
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
    device: {
        id: string;
        deviceName: string;
        itemId: string;
        organizationId: string;
        projectId: string;
        deviceStatus: $Enums.DeviceState;
        metadata: Prisma.JsonValue;
        deviceState: Prisma.JsonValue;
        serialNumber: string;
        locationId: string | null;
        provisionState: $Enums.ProvisionState | null;
        isDeleted: boolean;
        actionIds: string[];
        createdAt: Date;
        updatedAt: Date;
    } & {
        Components: Component[];
        ConnectionPolicy: ConnectionPolicy | null;
        InteractionLogs: InteractionLog[];
        Item: Item;
        AccessPolicy: AccessPolicy | null;
    };
    transaction: {
        id: string;
        topic: string | null;
        QOS: number | null;
        payload: Prisma.JsonValue;
        isConfirmation: boolean | null;
        messagingPolicyId: string | null;
        actionId: string | null;
        componentIds: string[];
        deviceId: string;
        expiryDate: Date | null;
        sessionIds: string[];
        metadata: Prisma.JsonValue;
        createdAt: Date;
        updatedAt: Date;
    } | undefined;
    confTransaction: {
        id: string;
        topic: string | null;
        QOS: number | null;
        payload: Prisma.JsonValue;
        isConfirmation: boolean | null;
        messagingPolicyId: string | null;
        actionId: string | null;
        componentIds: string[];
        deviceId: string;
        expiryDate: Date | null;
        sessionIds: string[];
        metadata: Prisma.JsonValue;
        createdAt: Date;
        updatedAt: Date;
    } | undefined;
    session: {
        id: string;
        sessionConfigId: string;
        deviceId: string;
        activeActionId: string;
        isActive: boolean;
        uniqueKey: Prisma.JsonValue;
        transactionIds: string[];
        sessionType: $Enums.PolicyType;
        createdAt: Date;
        updatedAt: Date;
    } | null | undefined;
    globalSession: {
        id: string;
        sessionConfigId: string;
        deviceId: string;
        activeActionId: string;
        isActive: boolean;
        uniqueKey: Prisma.JsonValue;
        transactionIds: string[];
        sessionType: $Enums.PolicyType;
        createdAt: Date;
        updatedAt: Date;
    } | null;
}>;
export declare const findActiveSessionsAndActions: (messagingPolicy: MessagingPolicy, device: Device, uniqueKey?: any, components?: Component[] | srvcComponentReadByIdType[] | null, action?: Action | null) => Promise<{
    session: {
        id: string;
        sessionConfigId: string;
        deviceId: string;
        activeActionId: string;
        isActive: boolean;
        uniqueKey: Prisma.JsonValue;
        transactionIds: string[];
        sessionType: $Enums.PolicyType;
        createdAt: Date;
        updatedAt: Date;
    } | null | undefined;
    globalSession: ({
        id: string;
        sessionConfigId: string;
        deviceId: string;
        activeActionId: string;
        isActive: boolean;
        uniqueKey: Prisma.JsonValue;
        transactionIds: string[];
        sessionType: $Enums.PolicyType;
        createdAt: Date;
        updatedAt: Date;
    } & {
        SessionConfig?: {
            id: string;
            update: string[];
            start: string;
            stop: string;
            timeout: number | null;
            createdAt: Date;
            updatedAt: Date;
        } | undefined;
    }) | null | undefined;
    sessionConfig: {
        id: string;
        update: string[];
        start: string;
        stop: string;
        timeout: number | null;
        createdAt: Date;
        updatedAt: Date;
    } | null | undefined;
    modAction: {
        id: string;
        actionType: $Enums.MessageType;
        accountId: string | null;
        status: boolean | null;
        isUserGenerated: boolean | null;
        isAutomated: boolean | null;
        isValid: boolean | null;
        metadata: Prisma.JsonValue;
        deviceIds: string[];
        componentIds: string[];
        createdAt: Date;
        updatedAt: Date;
    } | null | undefined;
}>;
export declare const handleQueryValue: (p1: string, source: Record<string, any>) => string;
export declare function extractNestedStrings(str: string): string[];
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
 */ export declare const fillPayloadTemplateValues: (inputString: string, deviceSource?: Record<string, any>, paramSource?: Record<string, any>, options?: {
    isOnlyPayload?: boolean | undefined;
    isSecureMessage?: boolean | null;
}) => {
    result: string;
    modifiedValues: Record<string, any>;
    parameters: Record<string, any>;
};
/**
 * This function retrieves data from the second object whenever a value in the first object matches the specified regular expression. It invokes an extractor function to modify how the data is stored in the result.
 *
 * @function
 * @name extractDataFromObjectTemplate
 * @param {Record<string, any>} obj1 - The primary object used for validation against the regex.
 * @param {Record<string, any>} obj2 - The object from which the data will be extracted.
 * @param {RegExp} regex - A regular expression; when matched, the extractor function is executed.
 * @param {Function} extractor - The function responsible for modifying the result based on the extracted data.
 * @returns {Record<string, any>} - The result object, modified according to the payload of the extractor function. Returns an empty object if no match is found.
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
export declare const processSearchableData: (extractedSearchableData: Record<string, any>, device: Device) => Promise<{
    component: Component | null | undefined;
    uniqueKey: any;
}>;
export declare function processSpreadOfPayload(messageStructure: string, message: Record<string, any>, messageFormat?: string): Record<string, any>;
