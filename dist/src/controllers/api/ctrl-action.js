"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processPublishData = exports.handleMultipleActionRouting = exports.extractData = exports.extractDataFromObjectTemplate = exports.fillPayloadTemplateValues = exports.handleActionRouting = exports.retrieveActionContextData = exports.isValidMessage = void 0;
const shadowController = __importStar(require("../../controllers/mqtt/ctrl-iot-shadow"));
const websockets_1 = require("../websockets");
const services_1 = require("../../data/services");
const axios_1 = __importDefault(require("axios"));
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const wavefuel_utils_1 = require("wavefuel-utils");
const path_1 = __importDefault(require("path"));
const serverLogger_1 = require("../../middleware/logger/serverLogger");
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
async function isValidMessage(device, message) {
    try {
        const messagingPolicy = await (0, services_1.srvcMessagingPolicyReadFirst)({
            where: {
                communicationPolicyId: device?.ConnectionPolicy?.communicationPolicyId,
                topic: message.topic,
            },
            include: {
                Parameters: true,
            },
        });
        if (messagingPolicy && messagingPolicy?.Parameters) {
            const parameters = messagingPolicy?.Parameters;
            const parameterNames = Object.keys(message.payload);
            for (const parameter of parameters || []) {
                if (parameterNames.includes(parameter.name) &&
                    !((parameter.type === "STRING" && typeof message.payload[parameter.name] === "string") ||
                        (parameter.type === "BOOLEAN" && typeof message.payload[parameter.name] === "boolean") ||
                        (parameter.type === "FLOAT" && typeof message.payload[parameter.name] === "number") ||
                        (parameter.type === "INTEGER" &&
                            typeof message.payload[parameter.name] === "number" &&
                            message.payload[parameter.name] % 1 === 0) ||
                        (parameter.type === "JSON" && typeof message.payload[parameter.name] === "object") ||
                        (parameter.type === "ENUM" &&
                            parameter.value[parameter.type]?.includes(message.payload[parameter.name])) ||
                        (parameter.type === "FLOAT_RANGE" &&
                            typeof message.payload[parameter.name] === "number" &&
                            parameter.value[parameter.type]?.minimumValue <= message.payload[parameter.name] &&
                            parameter.value[parameter.type]?.maximumValue >= message.payload[parameter.name]) ||
                        (parameter.type === "INTEGER_RANGE" &&
                            typeof message.payload[parameter.name] === "number" &&
                            message.payload[parameter.name] % 1 === 0 &&
                            parameter.value[parameter.type]?.minimumValue <= message.payload[parameter.name] &&
                            parameter.value[parameter.type]?.maximumValue >= message.payload[parameter.name]) ||
                        (parameter.type === "ARRAY" && Array.isArray(message.payload[parameter.name])))) {
                    throw new Error(`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${parameter.type}.\nParameter Value: ${JSON.stringify(parameter.value, null, 2)}.`);
                }
            }
            return { messagingPolicy: messagingPolicy, payload: message.payload, parameters: parameters, status: true };
        }
        else {
            throw new Error(`No messaging policy was found for Topic Name: ${message.topic} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`);
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(`Error occured When Validating Payload, check your Request. Error: ${err}`);
        throw err;
    }
}
exports.isValidMessage = isValidMessage;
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
const isValidParam = (parameter, value) => {
    if ((parameter.type === "STRING" && typeof value === "string") ||
        (parameter.type === "BOOLEAN" && typeof value === "boolean") ||
        (parameter.type === "FLOAT" && typeof value === "number") ||
        (parameter.type === "INTEGER" && typeof value === "number" && value % 1 === 0) ||
        (parameter.type === "JSON" && typeof value === "object") ||
        (parameter.type === "ENUM" && parameter.value[parameter.type]?.includes(value)) ||
        (parameter.type === "FLOAT_RANGE" &&
            typeof value === "number" &&
            parameter.value[parameter.type]?.minimumValue <= value &&
            parameter.value[parameter.type]?.maximumValue >= value) ||
        (parameter.type === "INTEGER_RANGE" &&
            typeof value === "number" &&
            value % 1 === 0 &&
            parameter.value[parameter.type]?.minimumValue <= value &&
            parameter.value[parameter.type]?.maximumValue >= value) ||
        (parameter.type === "ARRAY" && Array.isArray(value))) {
        return true;
    }
    else {
        return false;
    }
};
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
async function retrieveActionContextData(data) {
    try {
        function removeDuplicatesFromStringArray(arr) {
            return [...new Set(arr)];
        }
        function removeDuplicatesFromObjectArray(arr, key) {
            const seen = new Set();
            return arr.filter((obj) => {
                const value = obj[key];
                if (!seen.has(value)) {
                    seen.add(value);
                    return true;
                }
                return false;
            });
        }
        let components = [], devices = [], connectionPolicies = [];
        const actionContext = data.action.map((e, i) => {
            const id = i;
            const payload = e.payload;
            const options = e.options;
            const componentId = e.componentId;
            const actionType = data.actionType;
            const deviceIds = [];
            let splitTopic = e.topic.split("/");
            splitTopic[3] = splitTopic.slice(3).join().replace(/,/g, "/");
            const [protocol, topicType, topicId, topicName] = splitTopic.slice(0, 4);
            const topicTemplate = topicType === "device" ? e.topic.replace(topicId, "@{deviceId}") : e.topic.replace(topicId, "@{groupId}");
            return {
                id,
                topicTemplate,
                topic: e.topic,
                protocol,
                topicType,
                topicId,
                topicName,
                payload,
                componentId,
                actionType,
                options,
                deviceIds,
            };
        });
        const retrieveDeviceIds = await Promise.all(actionContext.map(async (e, i) => {
            if (e.topicType === "device") {
                actionContext[i].deviceIds = [e.topicId];
                return e.topicId;
            }
            else if (e.topicType === "group") {
                const topic = [e.protocol, e.topicType, e.topicId, e.topicName].join("/");
                const { things } = await (0, ctrl_iot_thing_1.listThingsInThingGroup)(e.topicId);
                if (things) {
                    actionContext[i].deviceIds = things;
                    return things;
                }
                return "";
            }
            return "";
        }));
        const deviceIds = removeDuplicatesFromStringArray(retrieveDeviceIds.flat().filter((element) => element !== undefined || element !== ""));
        devices = await (0, services_1.srvcDeviceReadManyById)(deviceIds);
        devices = devices.filter((e) => e);
        devices.forEach((device) => {
            if (device.ConnectionPolicy) {
                connectionPolicies.push(device.ConnectionPolicy);
            }
            const actionSpecs = actionContext.filter((e) => e.topicId === device.id || e.topicType === "group");
            actionSpecs.map((e) => {
                if (device.Components && device.Components.length > 0) {
                    for (const component of device.Components) {
                        if (!e?.componentId) {
                            components.push(component);
                        }
                        if (e?.componentId && component.id === e?.componentId) {
                            components.push(component);
                        }
                    }
                }
            });
        });
        const modComponents = removeDuplicatesFromObjectArray(components, "id");
        const modConnectionPolicies = removeDuplicatesFromObjectArray(connectionPolicies, "id");
        return { components: modComponents, connectionPolicies: modConnectionPolicies, devices, actionContext };
    }
    catch (err) {
        serverLogger_1.serverLogger.error(`An error when Retrieving Action Context, check your request. Error: ${err}`);
        throw err;
    }
}
exports.retrieveActionContextData = retrieveActionContextData;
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
async function handleActionRouting(data, req) {
    try {
        if (data.action && data.action.length > 0 && (data.isUserGenerated || data.isAutomated)) {
            //! Add req.auth in if condition after testing.
            const { components, connectionPolicies, devices, actionContext } = await retrieveActionContextData(data);
            // let isAllowed = await isActionAllowedByAccount(
            // 	devices,
            // 	req.auth
            // );
            // if (!isAllowed)
            // 	throw new Error(
            // 		"Authentication Failed, you are not authorized to create an Action for this topic. You do not have permissions to control some of these devices."
            // 	);
            if (components && components.length > 0 && devices && devices.length > 0 && connectionPolicies && connectionPolicies.length > 0) {
                const componentIds = components.map((component) => {
                    return component.id;
                });
                const action = await (0, services_1.srvcActionCreate)({
                    data: {
                        componentIds: componentIds,
                        status: true,
                        actionType: data.actionType || "CONTROL",
                        isAutomated: data.isAutomated || false,
                        isUserGenerated: data.isUserGenerated || false,
                        accountId: data.accountId || req.account?.id || null,
                        isValid: false,
                        metadata: {
                            components: components,
                            devices: devices,
                            actionContext: actionContext,
                            connectionPolicies: connectionPolicies,
                            ...data.metadata,
                        },
                    },
                });
                const publishResponses = devices.map(async (device) => {
                    if (device) {
                        const CommunicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(device.ConnectionPolicy?.communicationPolicyId || "");
                        const communicationType = device?.ConnectionPolicy?.communicationType;
                        const actionSpecs = actionContext.filter((e) => e.deviceIds.includes(device.id));
                        if (actionSpecs.length > 0) {
                            const protocolHandler = actionSpecs.map(async (e, i) => {
                                let publishResponse;
                                if (communicationType === "MQTT" && e) {
                                    publishResponse = await handleMQTTAction(device, e, action);
                                }
                                if (communicationType === "WEBSOCKET" && e) {
                                    publishResponse = await handleWEBSOCKETAction(device, e, action);
                                }
                                if (communicationType === "HTTP" && e) {
                                    publishResponse = await handleHTTPAction(device, e, action);
                                }
                                const updatedAction = await (0, services_1.srvcActionUpdate)({ where: { id: action.id }, data: { isValid: true } });
                                if (device.ConnectionPolicy?.connectionString) {
                                    const deviceRoot = path_1.default.join(__dirname, "../../../logs/" + device.ConnectionPolicy.connectionString);
                                    const deviceLogger = wavefuel_utils_1.logger.initiateLogger(deviceRoot, true);
                                    deviceLogger.info("Message Sent to " + device.id + " with the following Payload: " + e.payload);
                                }
                                return publishResponse;
                            });
                            return await Promise.allSettled(protocolHandler);
                        }
                    }
                });
                return await Promise.allSettled(publishResponses);
            }
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(`An error when Routing Action to Each Device, check your request.  Error: ${err}`);
        throw err;
    }
}
exports.handleActionRouting = handleActionRouting;
const handleMQTTAction = async (device, actionSpec, action) => {
    try {
        const isPayloadValid = await isValidMessage(device, {
            topic: actionSpec.topicTemplate,
            payload: actionSpec.payload,
        });
        if (isPayloadValid.status) {
            const modPayload = actionSpec.componentId
                ? { actionId: action.id, actionType: actionSpec.actionType, componentId: actionSpec?.componentId, execution: actionSpec.payload }
                : { actionId: action.id, actionType: actionSpec.actionType, execution: actionSpec.payload };
            let componentList = [];
            if (actionSpec.componentId && typeof actionSpec.componentId === "string") {
                componentList = [actionSpec.componentId];
            }
            else if (device.Components && device.Components.length > 0) {
                componentList = device?.Components?.map((e) => {
                    return e.id;
                });
            }
            const publishResponse = await shadowController.publishMessage(actionSpec.topic, modPayload, actionSpec.options);
            const { transactions } = await createMQTTTransaction(action.id, actionSpec.topic, modPayload, isPayloadValid.messagingPolicy.id, componentList, actionSpec.options?.qos || 1);
            return { transactions, publishResponse: { status: true, payload: actionSpec.payload, ...publishResponse }, actionSpec };
        }
        else {
            serverLogger_1.serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
            throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
        }
    }
    catch (err) {
        throw err;
    }
};
/**
 * Creates MQTT transactions for the specified action and components.
 *
 * @async
 * @function
 * @name createMQTTTransaction
 * @param {string} actionId - The ID of the action for which transactions are created. (required)
 * @param {string} topic - The MQTT topic for the transactions. (required)
 * @param {Object} payload - The payload for the transactions, including componentId (optional) and execution data. (required)
 * @param {Record<string, any>} payload - The execution data for the transaction. (required)
 * @param {string} messagingPolicyId - The ID of the messaging policy associated with the transactions. (required)
 * @param {Component[]} componentIds - An array of components for which transactions are created. (required)
 * @param {number} [qos] - The Quality of Service (QoS) level for the transactions. (optional)
 * @returns {Promise<any>} - A promise that returns the modified payload which contains actionId, actionType and payload with componentId and execution command.
 * @throws {Error} Throws an error if there's an issue creating transactions.
 *   Example: `Error creating MQTT transactions for action '${actionId}'`
 */
const createMQTTTransaction = async (actionId, topic, payload, messagingPolicyId, componentIds, qos) => {
    try {
        const transactions = await Promise.all(componentIds.map(async (e) => {
            const transaction = await (0, services_1.srvcTransactionCreate)({
                data: {
                    topic: topic,
                    payload: payload,
                    QOS: qos,
                    messagingPolicyId: messagingPolicyId,
                    actionId: actionId,
                    componentId: e,
                },
            });
            return transaction;
        }));
        return { transactions };
    }
    catch (err) {
        throw err;
    }
};
const handleWEBSOCKETAction = async (device, actionSpec, action) => {
    try {
        const isPayloadValid = await isValidMessage(device, {
            topic: actionSpec.topicTemplate,
            payload: actionSpec.payload,
        });
        if (isPayloadValid.status) {
            let componentList = [];
            if (actionSpec.componentId && typeof actionSpec.componentId === "string") {
                componentList = [actionSpec.componentId];
            }
            else if (device.Components && device.Components.length > 0) {
                componentList = device?.Components?.map((e) => {
                    return e.id;
                });
            }
            const wsClient = (0, websockets_1.findWebsocketClient)(device);
            const data = {
                // Data to be used for replacing values in the payload template
                device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata },
                action: { id: action.id, actionType: action.actionType, status: action.status },
                actionSpec: { topic: actionSpec.topic },
                actionId: action.id,
                deviceId: device.id,
                componentIds: device.Components?.map((e) => e.id),
                topics: device.CommunicationPolicy?.Messages.map((e) => e.topic),
                state: device.deviceState,
            };
            // Preparing to send http request
            let body = (0, exports.fillPayloadTemplateValues)(isPayloadValid.messagingPolicy.payloadFormat, data, /\@\{([^}]+)\}/g); // Filling the payload data
            body = (0, exports.fillPayloadTemplateValues)(body, actionSpec.payload, /\$\{([^}]+)\}/g);
            const publishResponse = await (0, websockets_1.sendWEBSOCKETMessage)(wsClient.ws, body, device);
            const { transactions } = await createWEBSOCKETTransaction(action.id, actionSpec.topic, actionSpec.payload, isPayloadValid.messagingPolicy.id, componentList, actionSpec.options?.qos || 1);
            return { transactions, publishResponse, actionSpec };
        }
        else {
            serverLogger_1.serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
            throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
        }
    }
    catch (err) {
        throw err;
    }
};
const createWEBSOCKETTransaction = async (actionId, topic, payload, messagingPolicyId, componentIds, qos) => {
    try {
        const transactions = await Promise.all(componentIds.map(async (e) => {
            const transaction = await (0, services_1.srvcTransactionCreate)({
                data: {
                    topic: topic,
                    payload: payload,
                    QOS: qos,
                    messagingPolicyId: messagingPolicyId,
                    actionId: actionId,
                    componentId: e,
                },
            });
            return transaction;
        }));
        return { transactions };
    }
    catch (err) {
        throw err;
    }
};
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
const fillPayloadTemplateValues = (inputString, source, regex) => {
    /**
     * The custom function for replacing values in a string data. This is created to be used with string replace function.
     *
     * @async
     * @function
     * @name handleHTTPAction
     * @param {string} match - The matched string.
     * @param {string} p1 - The first matched group.
     * @returns {string} - The string to replace the matched string.
     * @throws {Error}
     *
     */
    function replacer(match, p1) {
        let requestedValue;
        let values = p1.split(".");
        requestedValue = source[values[0]];
        if (!requestedValue) {
            return "null";
        }
        values.shift();
        for (let i of values) {
            if (requestedValue[i]) {
                requestedValue = requestedValue[i];
            }
            else {
                return "null";
            }
        }
        if (typeof requestedValue === "object")
            requestedValue = JSON.stringify(requestedValue);
        else if (typeof requestedValue === "string")
            requestedValue = `"${requestedValue}"`;
        return requestedValue;
    }
    // Repeat the process until there are no matches left
    let result = inputString;
    let previousResult;
    do {
        previousResult = result;
        result = result.replace(regex, replacer);
    } while (result !== previousResult);
    return result;
};
exports.fillPayloadTemplateValues = fillPayloadTemplateValues;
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
function extractDataFromObjectTemplate(obj1, obj2, regex, extractor) {
    const result = {};
    const stack = [{ obj1, obj2 }];
    const visited = new Set();
    while (stack.length > 0) {
        const { obj1, obj2 } = stack.pop();
        if (obj1 && obj2 && !visited.has(obj1)) {
            // Mark the object as visited
            visited.add(obj1);
            const keys1 = Object.keys(obj1);
            for (const key of keys1) {
                const childObj1 = obj1[key];
                const childObj2 = obj2[key];
                // Run custom logic for values matching the regex
                if (typeof childObj1 === "string") {
                    if (regex && childObj1.match(regex)) {
                        extractor(childObj1, childObj2, key, regex, result);
                    }
                }
                else {
                    stack.push({ obj1: childObj1, obj2: childObj2 });
                }
            }
        }
    }
    return result;
}
exports.extractDataFromObjectTemplate = extractDataFromObjectTemplate;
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
const extractData = (valueInTemplate, valueInObject, currentKey, regex, result) => {
    result[valueInTemplate.replace(regex, "$1")] = [currentKey, valueInObject];
};
exports.extractData = extractData;
/**
 * Asynchronously handles an HTTP action for a given device based on specified action specifications.
 *
 * @async
 * @function
 * @name handleHTTPAction
 *
 * @param {Device & {Components?: Component[]; ConnectionPolicy?: ConnectionPolicy | null; CommunicationPolicy?: CommunicationPolicy & { Messages: MessagingPolicy[] }}} device - The Device object.
 * @param {ActionSpec} actionSpec - The ActionSpec object.
 * @param {Action} action - The Action object.
 *
 * @returns {Promise<Record<string, any> | boolean>} - Returns the response received after the HTTP action is performed.
 *
 * @throws {Error} If there is an error during body generation, data validation, etc.
 */
const handleHTTPAction = async (device, actionSpec, action) => {
    try {
        const isPayloadValid = await isValidMessage(device, {
            // Validate the payload to be sent!
            topic: actionSpec.topicTemplate,
            payload: actionSpec.payload,
        });
        if (isPayloadValid.status && isPayloadValid.messagingPolicy.payloadFormat && isPayloadValid.messagingPolicy.confPayloadFormat) {
            const data = {
                // Data to be used for replacing values in the payload template
                device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata },
                action: { id: action.id, actionType: action.actionType, status: action.status },
                actionSpec: { topic: actionSpec.topic },
                deviceId: device.id,
                componentIds: device.Components?.map((e) => e.id),
                topics: device.CommunicationPolicy?.Messages.map((e) => e.topic),
                state: device.deviceState,
                now: Date.now(),
            };
            // Preparing to send http request
            let body = (0, exports.fillPayloadTemplateValues)(isPayloadValid.messagingPolicy.payloadFormat, data, /\@\{([^}]+)\}/g); // Filling the payload data
            body = (0, exports.fillPayloadTemplateValues)(body, actionSpec.payload, /\$\{([^}]+)\}/g);
            let response = null;
            const defaultHeaders = {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-Requested-With": "XMLHttpRequest",
                "Referrer-Policy": "no-referrer-when-downgrade",
                "X-Content-Type-Options": "nosniff",
                "X-Frame-Options": "DENY",
                "X-XSS-Protection": "1; mode=block",
                "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
                "Content-Security-Policy": "default-src 'self'",
                "Feature-Policy": "geolocation 'self'; microphone 'self'; camera 'self'", // Define policies for browser features
            };
            // Sending HTTP request
            if (isPayloadValid.messagingPolicy.commandType === "POST") {
                response = await axios_1.default.post(actionSpec.topicName, JSON.parse(body), {
                    headers: { ...defaultHeaders },
                    timeout: 5000,
                    maxRedirects: 5,
                    validateStatus: (status) => {
                        return status >= 200 && status < 300; // Reject only if the status code is outside this range
                    },
                });
            }
            else if (isPayloadValid.messagingPolicy.commandType === "GET") {
                response = await axios_1.default.get(actionSpec.topicName, {
                    headers: defaultHeaders,
                    timeout: 5000,
                    maxRedirects: 5,
                    validateStatus: (status) => {
                        return status >= 200 && status < 300; // Reject only if the status code is outside this range
                    },
                });
            }
            else {
                throw new Error("Invalid Command Type for HTTP. Check your Messaging policy's Command Type!");
            }
            let transactions;
            if (response) {
                let componentList = [];
                if (actionSpec.componentId && typeof actionSpec.componentId === "string") {
                    componentList = [actionSpec.componentId];
                }
                else if (device.Components && device.Components.length > 0) {
                    componentList = device?.Components?.map((e) => {
                        return e.id;
                    });
                }
                transactions = await createHTTPTransaction(action.id, actionSpec.topic, actionSpec.payload, response, isPayloadValid.messagingPolicy.id, componentList, actionSpec.options?.qos || 1);
                //Processing the response
                let regex = /\$\{([^}]+)\}/g;
                let newTemplateObject = JSON.parse(isPayloadValid.messagingPolicy.confPayloadFormat.replace(regex, (match, group) => `"${match}"`));
                let extractedData = extractDataFromObjectTemplate(newTemplateObject, response.data, regex, exports.extractData);
                if (Object.keys(extractedData).length) {
                    if (!device.deviceState) {
                        device.deviceState = {};
                    }
                    isPayloadValid.parameters.forEach((parameter) => {
                        if (device.deviceState && extractedData[parameter.name] && isValidParam(parameter, extractedData[parameter.name][1])) {
                            device.deviceState[extractedData[parameter.name][0]] = extractedData[parameter.name][1];
                        }
                    });
                    await (0, services_1.srvcDeviceUpdate)({
                        where: {
                            id: device.id,
                        },
                        data: {
                            deviceState: {
                                ...device.deviceState,
                            },
                        },
                    });
                }
            }
            return {
                transactions,
                publishResponse: { url: actionSpec.topicName, payload: actionSpec.payload, response: response, status: true },
                actionSpec,
            };
        }
        else {
            serverLogger_1.serverLogger.error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
            throw new Error(`Invalid Payload ${{ topicId: actionSpec.topicId, payload: actionSpec.payload }}, Review the Request Body.`);
        }
    }
    catch (err) {
        throw err;
    }
};
const createHTTPTransaction = async (actionId, topic, payload, confPayload, messagingPolicyId, componentIds, qos) => {
    try {
        const transactions = await Promise.all(componentIds.map(async (e) => {
            const transaction = await (0, services_1.srvcTransactionCreate)({
                data: {
                    topic: topic,
                    payload: payload,
                    QOS: qos,
                    messagingPolicyId: messagingPolicyId,
                    actionId: actionId,
                    componentId: e,
                },
            });
            const confTransaction = await (0, services_1.srvcTransactionCreate)({
                data: {
                    topic: topic,
                    payload: confPayload,
                    QOS: qos,
                    messagingPolicyId: messagingPolicyId,
                    actionId: actionId,
                    componentId: e,
                    isConfirmation: true,
                },
            });
            return { transaction: transaction, confTransaction: confTransaction };
        }));
        return { transactions };
    }
    catch (err) {
        throw err;
    }
};
async function handleMultipleActionRouting(actions, req) {
    const resp = await Promise.allSettled(actions.map(async (e) => {
        const action = await handleActionRouting(e, req);
        return action;
    }));
    return resp;
}
exports.handleMultipleActionRouting = handleMultipleActionRouting;
async function processPublishData(body, device, messagingPolicy) {
    if (!device.ConnectionPolicy) {
        throw new Error("Connection Policy is not available for device: " + device.id);
    }
    const paramRegex = /\$\{([^}]+)\}/g;
    const deviceRegex = /\@\{([^}]+)\}/g;
    let _device = device;
    let newTemplateObject = JSON.parse(messagingPolicy.payloadFormat.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`));
    let extractedData = extractDataFromObjectTemplate(newTemplateObject, body, paramRegex, exports.extractData);
    let action = await (0, services_1.srvcActionCreate)({
        data: {
            actionType: "CONTROL",
            status: true,
            isAutomated: false,
            isUserGenerated: false,
            accountId: null,
            isValid: false,
            metadata: {},
        },
    });
    let transaction = await (0, services_1.srvcTransactionCreate)({
        data: {
            topic: messagingPolicy.topic,
            actionId: action.id,
            messagingPolicyId: messagingPolicy.id,
        },
    });
    let message = "hello world";
    const deviceRoot = path_1.default.join(__dirname, "../../../logs/" + device.ConnectionPolicy.connectionString);
    const deviceLogger = wavefuel_utils_1.logger.initiateLogger(deviceRoot, true);
    deviceLogger.info("Message Received to Server by " + device.id + ": " + message);
    if (Object.keys(extractedData).length) {
        if (!device.deviceState) {
            device.deviceState = {};
        }
        messagingPolicy.Parameters.forEach((parameter) => {
            if (device.deviceState && extractedData[parameter.name] && isValidParam(parameter, extractedData[parameter.name][1])) {
                device.deviceState[extractedData[parameter.name][0]] = extractedData[parameter.name][1];
            }
        });
        _device = await (0, services_1.srvcDeviceUpdate)({
            where: {
                id: device.id,
            },
            data: {
                deviceState: {
                    ...device.deviceState,
                },
            },
        });
    }
    let payloadMessage = (0, exports.fillPayloadTemplateValues)(messagingPolicy.confPayloadFormat, {
        deviceId: device.id,
        actionId: action.id,
        state: device.deviceState,
        ISOnow: new Date().toISOString(),
        now: Date.now(),
    }, deviceRegex);
    if (device.ConnectionPolicy.connectionType === "WEBSOCKET") {
        global.wssDict[device.ConnectionPolicy.connectionString].clients.forEach((ws) => {
            if (ws.deviceName === device.ConnectionPolicy.connectionString) {
                //! This should work with present logic later change it depending on new websocket logic.
                serverLogger_1.serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
                ws.send(payloadMessage);
            }
        });
    }
    return { action, transaction, device: _device };
}
exports.processPublishData = processPublishData;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hY3Rpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtYWN0aW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEseUZBQTJFO0FBaUIzRSw4Q0FBK0Y7QUFDL0Ysa0RBYzZCO0FBRzdCLGtEQUEwQjtBQUUxQiwyREFBZ0U7QUFDaEUsbURBQXdDO0FBQ3hDLGdEQUF3QjtBQUN4Qix1RUFBb0U7QUF1RHBFOzs7Ozs7Ozs7Ozs7Ozs7OztHQWlCRztBQUVJLEtBQUssVUFBVSxjQUFjLENBQ25DLE1BQThGLEVBQzlGLE9BQXdEO0lBRXhELElBQUk7UUFDSCxNQUFNLGVBQWUsR0FBUSxNQUFNLElBQUEsdUNBQTRCLEVBQUM7WUFDL0QsS0FBSyxFQUFFO2dCQUNOLHFCQUFxQixFQUFFLE1BQU0sRUFBRSxnQkFBZ0IsRUFBRSxxQkFBcUI7Z0JBQ3RFLEtBQUssRUFBRSxPQUFPLENBQUMsS0FBSzthQUNwQjtZQUNELE9BQU8sRUFBRTtnQkFDUixVQUFVLEVBQUUsSUFBSTthQUNoQjtTQUNELENBQUMsQ0FBQztRQUNILElBQUksZUFBZSxJQUFJLGVBQWUsRUFBRSxVQUFVLEVBQUU7WUFDbkQsTUFBTSxVQUFVLEdBQUcsZUFBZSxFQUFFLFVBQVUsQ0FBQztZQUMvQyxNQUFNLGNBQWMsR0FBYSxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUM5RCxLQUFLLE1BQU0sU0FBUyxJQUFJLFVBQVUsSUFBSSxFQUFFLEVBQUU7Z0JBQ3pDLElBQ0MsY0FBYyxDQUFDLFFBQVEsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDO29CQUN2QyxDQUFDLENBQ0EsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFFBQVEsSUFBSSxPQUFPLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxLQUFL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