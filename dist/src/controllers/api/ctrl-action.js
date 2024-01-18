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
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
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
            const desiredPayload = {
                state: {
                    desired: {
                        ...modPayload,
                    },
                },
            };
            const shadow = await shadowController.getThingShadow(device.id);
            if (shadow?.state?.desired?.execution) {
                const executionKeys = Object.keys(shadow.state.desired.execution);
                const desiredKeys = Object.keys(shadow.state.desired);
                for (const desiredKey of desiredKeys) {
                    if (desiredPayload.state.desired[desiredKey] === undefined) {
                        desiredPayload.state.desired[desiredKey] = null;
                    }
                }
                for (const executionKey of executionKeys) {
                    if (desiredPayload.state.desired.execution[executionKey] === undefined) {
                        desiredPayload.state.desired.execution[executionKey] = null;
                    }
                }
                desiredPayload["state"]["desired"]["shadowMismatchCount"] = 0;
            }
            await shadowController.updateThingShadow(device.id, desiredPayload);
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
                "X-Requested-With": "XMLHttpRequest", // Identify AJAX requests
                "Referrer-Policy": "no-referrer-when-downgrade", // Control referrer information
                "X-Content-Type-Options": "nosniff", // Prevent browsers from MIME-sniffing a response away from the declared content type
                "X-Frame-Options": "DENY", // Avoid clickjacking attacks
                "X-XSS-Protection": "1; mode=block", // Enable browser's XSS protection
                "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload", // Enforce HTTPS for a specified duration
                "Content-Security-Policy": "default-src 'self'", // Define the allowed sources for content
                "Feature-Policy": "geolocation 'self'; microphone 'self'; camera 'self'", // Define policies for browser features
            };
            // Sending HTTP request
            if (isPayloadValid.messagingPolicy.commandType === "POST") {
                response = await axios_1.default.post(actionSpec.topicName, JSON.parse(body), {
                    headers: { ...defaultHeaders },
                    timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
                    maxRedirects: 5, // Maximum number of redirects allowed
                    validateStatus: (status) => {
                        return status >= 200 && status < 300; // Reject only if the status code is outside this range
                    },
                });
            }
            else if (isPayloadValid.messagingPolicy.commandType === "GET") {
                response = await axios_1.default.get(actionSpec.topicName, {
                    headers: defaultHeaders,
                    timeout: 5000, // Set a timeout of 5 seconds (adjust as needed)
                    maxRedirects: 5, // Maximum number of redirects allowed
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
async function processPublishData(msg, device, messagingPolicy) {
    const paramRegex = /\$\{([^}]+)\}/g;
    const deviceRegex = /\@\{([^}]+)\}/g;
    let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(device.ConnectionPolicy.communicationPolicyId));
    let message, topic, body;
    let _messagingPolicy;
    let action;
    if (!messagingPolicy) {
        if (typeof msg === "string") {
            //! check this logic later
            if (!device.ConnectionPolicy) {
                throw new Error("Connection Policy is not available for device: " + device.id);
            }
            if (communicationPolicy.messageFormat === "JSON") {
                message = JSON.parse(msg);
            }
            else if (communicationPolicy.messageFormat === "ARRAY") {
                message = JSON.parse(msg);
            }
            else {
                throw new Error("Invalid Message Structure! Change message structure of this device's communiaction policy.");
            }
        }
        else {
            message = msg;
        }
        let communicationPolicyTemplateObject = JSON.parse(communicationPolicy.messageStructure.replace(paramRegex, (match) => `"${match}"`));
        let extractedCommunicationPolicyData = extractDataFromObjectTemplate(communicationPolicyTemplateObject, message, paramRegex, exports.extractData);
        topic = "websocket/device/@{deviceId}/" + extractedCommunicationPolicyData["topic"][1];
        body = extractedCommunicationPolicyData["body"][1];
        if (extractedCommunicationPolicyData["transactionId"][1]) {
            action = await (0, services_1.srvcActionReadById)(extractedCommunicationPolicyData["sessionId"][1]);
        }
        _messagingPolicy = communicationPolicy.Messages.find((messagingPolicy) => messagingPolicy.topic === topic); //! If redis is trustworthy, we can reduce this line.
        if (!_messagingPolicy) {
            throw new Error("No messaging Policy was found");
        }
        _messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(_messagingPolicy.id);
        if (!_messagingPolicy) {
            throw new Error("No messaging Policy was found");
        }
    }
    else {
        _messagingPolicy = messagingPolicy;
        topic = messagingPolicy.topic;
        body = typeof msg === "string" ? JSON.parse(msg) : msg;
    }
    let _device = device;
    let newTemplateObject = JSON.parse(_messagingPolicy.payloadFormat.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`));
    let extractedData = extractDataFromObjectTemplate(newTemplateObject, body, paramRegex, exports.extractData);
    if (!action) {
        action = await (0, services_1.srvcActionCreate)({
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
    }
    let transaction = await (0, services_1.srvcTransactionCreate)({
        data: {
            topic: _messagingPolicy.topic,
            actionId: action.id,
            messagingPolicyId: _messagingPolicy.id,
        },
    });
    const deviceRoot = path_1.default.join(__dirname, "../../../logs/" + device.ConnectionPolicy.connectionString); //! Make sure connection policy is not null for whatever device is sent
    const deviceLogger = wavefuel_utils_1.logger.initiateLogger(deviceRoot, true);
    deviceLogger.info("Message Received to Server by " + device.id + ": " + msg);
    if (Object.keys(extractedData).length) {
        if (!device.deviceState) {
            device.deviceState = {};
        }
        _messagingPolicy.Parameters.forEach((parameter) => {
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
    let data = {
        deviceId: device.id,
        actionId: action.id,
        state: device.deviceState,
        ISOnow: new Date().toISOString(),
        now: Date.now(),
    };
    if (_messagingPolicy.confPayloadFormat) {
        let payloadMessage = (0, exports.fillPayloadTemplateValues)(_messagingPolicy.confPayloadFormat, data, deviceRegex);
        if (device.ConnectionPolicy.connectionType === "WEBSOCKET") {
            global.wssDict[device.ConnectionPolicy.connectionString].clients.forEach((ws) => {
                if (ws.deviceName === device.ConnectionPolicy.connectionString) {
                    //! This should work with present logic later change it depending on new websocket logic.
                    serverLogger_1.serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
                    ws.send(payloadMessage);
                }
            });
        }
    }
    else if (communicationPolicy.defaultConfMessage) {
        let payloadMessage = (0, exports.fillPayloadTemplateValues)(communicationPolicy.defaultConfMessage, data, deviceRegex);
        if (device.ConnectionPolicy.connectionType === "WEBSOCKET") {
            global.wssDict[device.ConnectionPolicy.connectionString].clients.forEach((ws) => {
                if (ws.deviceName === device.ConnectionPolicy.connectionString) {
                    //! This should work with present logic later change it depending on new websocket logic.
                    serverLogger_1.serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
                    ws.send(payloadMessage);
                }
            });
        }
    }
    return { action, transaction, device: _device };
}
exports.processPublishData = processPublishData;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hY3Rpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtYWN0aW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEseUZBQTJFO0FBaUIzRSw4Q0FBK0Y7QUFDL0Ysa0RBZTZCO0FBRzdCLGtEQUEwQjtBQUUxQiwyREFBZ0U7QUFDaEUsbURBQXdDO0FBQ3hDLGdEQUF3QjtBQUN4Qix1RUFBb0U7QUF1RHBFOzs7Ozs7Ozs7Ozs7Ozs7OztHQWlCRztBQUVJLEtBQUssVUFBVSxjQUFjLENBQ25DLE1BQThGLEVBQzlGLE9BQXdEO0lBRXhELElBQUksQ0FBQztRQUNKLE1BQU0sZUFBZSxHQUFRLE1BQU0sSUFBQSx1Q0FBNEIsRUFBQztZQUMvRCxLQUFLLEVBQUU7Z0JBQ04scUJBQXFCLEVBQUUsTUFBTSxFQUFFLGdCQUFnQixFQUFFLHFCQUFxQjtnQkFDdEUsS0FBSyxFQUFFLE9BQU8sQ0FBQyxLQUFLO2FBQ3BCO1lBQ0QsT0FBTyxFQUFFO2dCQUNSLFVBQVUsRUFBRSxJQUFJO2FBQ2hCO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxlQUFlLElBQUksZUFBZSxFQUFFLFVBQVUsRUFBRSxDQUFDO1lBQ3BELE1BQU0sVUFBVSxHQUFHLGVBQWUsRUFBRSxVQUFVLENBQUM7WUFDL0MsTUFBTSxjQUFjLEdBQWEsTUFBTSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUM7WUFDOUQsS0FBSyxNQUFNLFNBQVMsSUFBSSxVQUFVLElBQUksRUFBRSxFQUFFLENBQUM7Z0JBQzFDLElBQ0MsY0FBYyxDQUFDLFFBQVEsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDO29CQUN2QyxDQUFDLENBQ0EsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFFBQVEsSUFBSSxPQUFPLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFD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