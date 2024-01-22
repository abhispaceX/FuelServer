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
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const services_1 = require("../../data/services");
const axios_1 = __importDefault(require("axios"));
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const wavefuel_utils_1 = require("wavefuel-utils");
const prisma_1 = require("../../data/prisma");
const path_1 = __importDefault(require("path"));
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
async function handleActionRouting(data) {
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
                        accountId: data.accountId || null,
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
                                    const deviceLogger = (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy?.connectionString);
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
            // const shadow: any = await shadowController.getThingShadow(device.id);
            // if (shadow?.state?.desired?.execution) {
            // 	const executionKeys = Object.keys(shadow.state.desired.execution);
            // 	const desiredKeys = Object.keys(shadow.state.desired);
            // 	for (const desiredKey of desiredKeys) {
            // 		if (desiredPayload.state.desired[desiredKey] === undefined) {
            // 			desiredPayload.state.desired[desiredKey] = null;
            // 		}
            // 	}
            // 	for (const executionKey of executionKeys) {
            // 		if (desiredPayload.state.desired.execution[executionKey] === undefined) {
            // 			desiredPayload.state.desired.execution[executionKey] = null;
            // 		}
            // 	}
            // 	desiredPayload["state"]["desired"]["shadowMismatchCount"] = 0;
            // }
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
                sessionId: actionSpec.payload.sessionId || {
                    ISOtimestamp: new Date().toISOString(),
                    timestamp: Date.now(),
                },
                generator: {
                    ISOtimestamp: new Date().toISOString(),
                    timestamp: Date.now(),
                },
            };
            let session;
            let globalSession;
            let sessionConfig;
            let _messagingPolicy = isPayloadValid.messagingPolicy;
            if (_messagingPolicy && _messagingPolicy.sessionConfigId) {
                //! Or, change the if condition to if there is a sessionId, then check for sessionConfig.
                // Create a session, create an action, get the unique sessionId from the data and store it in the session.
                let uniqueKey = null;
                sessionConfig = await prisma_1.mongo.sessionConfig.findFirst({
                    where: {
                        id: _messagingPolicy.sessionConfigId, //! Either this, or if you are not confident about sessionConfigId value present in messagingpolicy, change this code to search all sessionConfigs that might contain this messaging policy Id
                    },
                });
                // Processes the message being sent. Add the messageId to the message being sent change.
                _messagingPolicy.payloadFormat = _messagingPolicy.payloadFormat.replace(/\@{sessionId(?:\.\w+)*}/g, (matched) => {
                    let requestedValue;
                    let p1 = matched.trim().slice(2, -1);
                    let values = p1.split(".");
                    let firstValue = values[0];
                    requestedValue = data[values[0]];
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
                    if (firstValue === "sessionId") {
                        uniqueKey = requestedValue;
                    }
                    if (typeof requestedValue === "object")
                        requestedValue = JSON.stringify(requestedValue);
                    else if (typeof requestedValue === "string")
                        requestedValue = `"${requestedValue}"`;
                    return requestedValue;
                });
                globalSession = await prisma_1.mongo.session.findFirst({
                    where: {
                        deviceId: device.id,
                        isActive: true,
                        uniqueKey: {
                            equals: {
                                value: null,
                            },
                        },
                    },
                });
                if (sessionConfig) {
                    if (uniqueKey) {
                        data["sessionId"] = uniqueKey;
                        if (_messagingPolicy.id === sessionConfig.start) {
                            await prisma_1.mongo.session.updateMany({
                                data: {
                                    isActive: false,
                                },
                                where: {
                                    isActive: true,
                                    sessionConfigId: sessionConfig.id,
                                    deviceId: device.id,
                                    uniqueKey: {
                                        equals: {
                                            value: uniqueKey,
                                        },
                                    },
                                },
                            });
                            session = await prisma_1.mongo.session.create({
                                data: {
                                    sessionConfigId: sessionConfig.id,
                                    deviceId: device.id,
                                    activeActionId: action.id,
                                    isActive: true,
                                    uniqueKey: {
                                        value: uniqueKey,
                                    },
                                },
                            });
                        }
                        else if (_messagingPolicy.id === sessionConfig.stop) {
                            session = await prisma_1.mongo.session.findFirst({
                                where: {
                                    deviceId: device.id,
                                    sessionConfigId: sessionConfig.id,
                                    uniqueKey: {
                                        equals: {
                                            value: uniqueKey,
                                        },
                                    },
                                },
                            });
                            if (session) {
                                await prisma_1.mongo.session.update({
                                    //! After implementation, check if you can directly update insead of finding and updating seperately
                                    data: {
                                        isActive: false,
                                    },
                                    where: {
                                        id: session.id,
                                    },
                                });
                                let sessions = await prisma_1.mongo.session.findMany({
                                    where: {
                                        isActive: true,
                                        activeActionId: action.id,
                                    },
                                });
                                if (sessions.length === 0) {
                                    await prisma_1.mongo.action.update({
                                        where: {
                                            id: action.id,
                                        },
                                        data: {
                                            status: false,
                                            isValid: false,
                                        },
                                    });
                                }
                            }
                        }
                        else if (sessionConfig.update.includes(_messagingPolicy.id)) {
                            session = await prisma_1.mongo.session.findFirst({
                                where: {
                                    deviceId: device.id,
                                    sessionConfigId: sessionConfig.id,
                                    uniqueKey: {
                                        equals: {
                                            value: uniqueKey,
                                        },
                                    },
                                },
                            });
                        }
                    }
                    else {
                        if (_messagingPolicy.id === sessionConfig.start) {
                            if (globalSession) {
                                throw new Error("There is a global session already running! Only by ending that global session, you can start another global session.");
                            }
                            await prisma_1.mongo.session.updateMany({
                                data: {
                                    isActive: false,
                                },
                                where: {
                                    isActive: true,
                                    sessionConfigId: sessionConfig.id,
                                    deviceId: device.id,
                                    uniqueKey: {
                                        equals: {
                                            value: uniqueKey,
                                        },
                                    },
                                },
                            });
                            session = await prisma_1.mongo.session.create({
                                data: {
                                    sessionConfigId: sessionConfig.id,
                                    deviceId: device.id,
                                    activeActionId: action.id,
                                    isActive: true,
                                    uniqueKey: {
                                        value: uniqueKey,
                                    },
                                },
                            });
                        }
                        else if (_messagingPolicy.id === sessionConfig.stop) {
                            //! If there is someone trying to stop a session, why bother stopping him whether he has issue or not.
                            session = await prisma_1.mongo.session.findFirst({
                                where: {
                                    deviceId: device.id,
                                    sessionConfigId: sessionConfig.id,
                                    uniqueKey: {
                                        equals: {
                                            value: uniqueKey,
                                        },
                                    },
                                },
                            });
                            if (session) {
                                await prisma_1.mongo.session.update({
                                    //! After implementation, check if you can directly update insead of finding and updating seperately
                                    data: {
                                        isActive: false,
                                    },
                                    where: {
                                        id: session.id,
                                    },
                                });
                                let sessions = await prisma_1.mongo.session.findMany({
                                    where: {
                                        isActive: true,
                                        activeActionId: action.id,
                                    },
                                });
                                if (sessions.length === 0) {
                                    await prisma_1.mongo.action.update({
                                        where: {
                                            id: action.id,
                                        },
                                        data: {
                                            status: false,
                                            isValid: false,
                                        },
                                    });
                                }
                            }
                        }
                    }
                }
            }
            // Preparing to send http request
            let body = (0, exports.fillPayloadTemplateValues)(_messagingPolicy.payloadFormat, data, /\@\{([^}]+)\}/g); // Filling the payload data
            body = (0, exports.fillPayloadTemplateValues)(body, actionSpec.payload, /\$\{([^}]+)\}/g);
            let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(device.ConnectionPolicy.communicationPolicyId));
            data.topic = actionSpec.topicName;
            if (communicationPolicy.messageFormat === "JSON") {
                data.body = JSON.parse(body);
            }
            else if (communicationPolicy.messageFormat === "ARRAY") {
                data.body = JSON.parse(body);
            }
            else {
                throw new Error("Invalid Message Structure! Change message structure of this device's communiaction policy.");
            }
            let message = (0, exports.fillPayloadTemplateValues)(communicationPolicy.messageStructure, data, /\@\{([^}]+)\}/g);
            let sessionIds = [];
            if (session) {
                sessionIds.push({
                    id: session.id,
                });
            }
            if (globalSession) {
                sessionIds.push({
                    id: globalSession.id,
                });
            }
            await (0, services_1.srvcTransactionCreate)({
                data: {
                    topic: _messagingPolicy.topic,
                    actionId: action.id,
                    messagingPolicyId: _messagingPolicy.id,
                    payload: message,
                    Sessions: {
                        connect: sessionIds,
                    },
                },
            });
            const publishResponse = await (0, websockets_1.sendWEBSOCKETMessage)(wsClient.ws, message, device);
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
    result = result.replace(regex, replacer);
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
        if (req.account?.id && !e.accountId) {
            e.accountId = req.account?.id;
        }
        const action = await handleActionRouting(e);
        return action;
    }));
    return resp;
}
exports.handleMultipleActionRouting = handleMultipleActionRouting;
async function processPublishData(msg, device, messagingPolicy) {
    const deviceRoot = path_1.default.join(__dirname, "../../../logs/" + device.ConnectionPolicy.connectionString); //! Make sure connection policy is not null for whatever device is sent
    const deviceLogger = wavefuel_utils_1.logger.initiateLogger(deviceRoot, true);
    deviceLogger.info("Message Received to Server by " + device.id + ": " + msg);
    const paramRegex = /\$\{([^}]+)\}/g;
    const deviceRegex = /\@\{([^}]+)\}/g;
    let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(device.ConnectionPolicy.communicationPolicyId));
    let message, topic, body;
    let _messagingPolicy;
    let action;
    let dataToStoreInAction = {};
    let extractedCommunicationPolicyData = {};
    if (!messagingPolicy) {
        // Fetches messaging policy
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
        let communicationPolicyTemplateObject = JSON.parse(communicationPolicy.messageStructure.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`));
        extractedCommunicationPolicyData = extractDataFromObjectTemplate(communicationPolicyTemplateObject, message, deviceRegex, exports.extractData);
        topic = "websocket/device/@{deviceId}/" + extractedCommunicationPolicyData["topic"][1];
        body = extractedCommunicationPolicyData["body"][1];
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
    // Extract data from the payload object sent in messaging policy
    let extractedData = extractDataFromObjectTemplate(newTemplateObject, body, paramRegex, exports.extractData);
    if (Object.keys(extractedData).length > 0) {
        _messagingPolicy.Parameters.forEach((parameter) => {
            if (extractedData[parameter.name] && isValidParam(parameter, extractedData[parameter.name][1])) {
                dataToStoreInAction[extractedData[parameter.name][0]] = extractedData[parameter.name][1];
            }
        });
    }
    let session = undefined;
    let globalSession = undefined;
    let uniqueKey;
    let sessionConfig = undefined;
    let sessionIds = [];
    let data = {
        deviceId: device.id,
        state: { ...device.deviceState, ...dataToStoreInAction },
        sessionId: {
            ISOtimestamp: new Date().toISOString(),
            timestamp: Date.now(),
        },
        generator: {
            ISOtimestamp: new Date().toISOString(),
            timestamp: Date.now(),
        },
    };
    if (_messagingPolicy.sessionConfigId) {
        //! Or, change the if condition to if there is a sessionId, then check for sessionConfig.
        // Create a session, create an action, get the unique sessionId from the data and store it in the session.
        let extractedSearchableData = extractDataFromObjectTemplate(newTemplateObject, body, deviceRegex, exports.extractData);
        sessionConfig = await prisma_1.mongo.sessionConfig.findFirst({
            where: {
                id: _messagingPolicy.sessionConfigId, //! Either this, or if you are not confident about sessionConfigId value present in messagingpolicy, change this code to search all sessionConfigs that might contain this messaging policy Id
            },
        });
        uniqueKey = extractedSearchableData["sessionId"] ? extractedSearchableData["sessionId"][1] : null;
        // Processes the message being sent. Add the messageId to the message being sent change.
        if (!uniqueKey && sessionConfig?.start === _messagingPolicy.id && _messagingPolicy.confPayloadFormat) {
            _messagingPolicy.confPayloadFormat = _messagingPolicy.confPayloadFormat.replace(/\@{sessionId(?:\.\w+)*}/g, (matched) => {
                let requestedValue;
                let p1 = matched.trim().slice(2, -1);
                let values = p1.split(".");
                let firstValue = values[0];
                requestedValue = data[values[0]];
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
                if (firstValue === "sessionId") {
                    uniqueKey = requestedValue;
                }
                if (typeof requestedValue === "object")
                    requestedValue = JSON.stringify(requestedValue);
                else if (typeof requestedValue === "string")
                    requestedValue = `"${requestedValue}"`;
                return requestedValue;
            });
        }
        globalSession = await prisma_1.mongo.session.findFirst({
            where: {
                deviceId: device.id,
                isActive: true,
                uniqueKey: {
                    equals: {
                        value: null,
                    },
                },
            },
        });
        if (sessionConfig) {
            if (uniqueKey) {
                data["sessionId"] = uniqueKey;
                if (_messagingPolicy.id === sessionConfig.start) {
                    action = await (0, services_1.srvcActionCreate)({
                        data: {
                            isUserGenerated: false,
                            status: false,
                        },
                    });
                    await prisma_1.mongo.session.updateMany({
                        data: {
                            isActive: false,
                        },
                        where: {
                            isActive: true,
                            sessionConfigId: sessionConfig.id,
                            deviceId: device.id,
                            uniqueKey: {
                                equals: {
                                    value: uniqueKey,
                                },
                            },
                        },
                    });
                    session = await prisma_1.mongo.session.create({
                        data: {
                            sessionConfigId: sessionConfig.id,
                            deviceId: device.id,
                            activeActionId: action.id,
                            isActive: true,
                            uniqueKey: {
                                value: uniqueKey,
                            },
                        },
                    });
                }
                else if (_messagingPolicy.id === sessionConfig.stop) {
                    session = await prisma_1.mongo.session.findFirst({
                        where: {
                            deviceId: device.id,
                            sessionConfigId: sessionConfig.id,
                            uniqueKey: {
                                equals: {
                                    value: uniqueKey,
                                },
                            },
                        },
                    });
                    if (session) {
                        action = await prisma_1.mongo.action.findUnique({
                            where: {
                                id: session.activeActionId,
                            },
                        });
                        await prisma_1.mongo.session.update({
                            //! After implementation, check if you can directly update insead of finding and updating seperately
                            data: {
                                isActive: false,
                            },
                            where: {
                                id: session.id,
                            },
                        });
                        let sessions = await prisma_1.mongo.session.findMany({
                            where: {
                                isActive: true,
                                activeActionId: action.id,
                            },
                        });
                        if (sessions.length === 0) {
                            await prisma_1.mongo.action.update({
                                where: {
                                    id: action.id,
                                },
                                data: {
                                    status: false,
                                    isValid: false,
                                },
                            });
                        }
                    }
                }
                else if (sessionConfig.update.includes(_messagingPolicy.id)) {
                    session = await prisma_1.mongo.session.findFirst({
                        where: {
                            deviceId: device.id,
                            sessionConfigId: sessionConfig.id,
                            uniqueKey: {
                                equals: {
                                    value: uniqueKey,
                                },
                            },
                        },
                    });
                    if (session) {
                        action = await prisma_1.mongo.action.findUnique({
                            where: {
                                id: session.activeActionId,
                            },
                        });
                    }
                }
            }
            else {
                if (_messagingPolicy.id === sessionConfig.start) {
                    if (globalSession) {
                        throw new Error("There is a global session already running! Only by ending that global session, you can start another global session.");
                    }
                    action = await (0, services_1.srvcActionCreate)({
                        data: {
                            isUserGenerated: false,
                            status: false,
                        },
                    });
                    await prisma_1.mongo.session.updateMany({
                        data: {
                            isActive: false,
                        },
                        where: {
                            isActive: true,
                            sessionConfigId: sessionConfig.id,
                            deviceId: device.id,
                            uniqueKey: {
                                equals: {
                                    value: uniqueKey,
                                },
                            },
                        },
                    });
                    session = await prisma_1.mongo.session.create({
                        data: {
                            sessionConfigId: sessionConfig.id,
                            deviceId: device.id,
                            activeActionId: action.id,
                            isActive: true,
                            uniqueKey: {
                                value: uniqueKey,
                            },
                        },
                    });
                }
                else if (_messagingPolicy.id === sessionConfig.stop) {
                    //! If there is someone trying to stop a session, why bother stopping him whether he has issue or not.
                    session = await prisma_1.mongo.session.findFirst({
                        where: {
                            deviceId: device.id,
                            sessionConfigId: sessionConfig.id,
                            uniqueKey: {
                                equals: {
                                    value: uniqueKey,
                                },
                            },
                        },
                    });
                    if (session) {
                        action = await prisma_1.mongo.action.findUnique({
                            where: {
                                id: session.activeActionId,
                            },
                        });
                        await prisma_1.mongo.session.update({
                            //! After implementation, check if you can directly update insead of finding and updating seperately
                            data: {
                                isActive: false,
                            },
                            where: {
                                id: session.id,
                            },
                        });
                        let sessions = await prisma_1.mongo.session.findMany({
                            where: {
                                isActive: true,
                                activeActionId: action.id,
                            },
                        });
                        if (sessions.length === 0) {
                            await prisma_1.mongo.action.update({
                                where: {
                                    id: action.id,
                                },
                                data: {
                                    status: false,
                                    isValid: false,
                                },
                            });
                        }
                    }
                }
            }
        }
    }
    if (!action) {
        action = await (0, services_1.srvcActionCreate)({
            data: {
                status: false,
                isUserGenerated: false,
            },
        });
    }
    if (session) {
        sessionIds.push({
            id: session.id,
        });
    }
    if (globalSession) {
        sessionIds.push({
            id: globalSession.id,
        });
    }
    data.actionId = action.id;
    let transaction = await (0, services_1.srvcTransactionCreate)({
        data: {
            topic: _messagingPolicy.topic,
            actionId: action.id,
            messagingPolicyId: _messagingPolicy.id,
            payload: msg,
            Sessions: {
                connect: sessionIds,
            },
        },
    });
    if (_messagingPolicy.confPayloadFormat) {
        let payloadMessage = (0, exports.fillPayloadTemplateValues)(_messagingPolicy.confPayloadFormat, data, deviceRegex); //! For messages sent from websocket, there is no $
        let communicationPolicyData = {};
        for (let i in extractedCommunicationPolicyData) {
            communicationPolicyData[i] = extractedCommunicationPolicyData[i][1];
        }
        if (communicationPolicy.messageFormat === "JSON") {
            payloadMessage = JSON.parse(payloadMessage);
        }
        else if (communicationPolicy.messageFormat === "ARRAY") {
            payloadMessage = JSON.parse(payloadMessage);
        }
        else {
            throw new Error("Invalid Message Structure! Change message structure of this device's communiaction policy.");
        }
        communicationPolicyData["body"] = payloadMessage;
        let communicationPolicyMessage = (0, exports.fillPayloadTemplateValues)(communicationPolicy.confMessageStructure, communicationPolicyData, deviceRegex);
        await (0, services_1.srvcTransactionCreate)({
            data: {
                topic: _messagingPolicy.topic,
                actionId: action.id,
                messagingPolicyId: _messagingPolicy.id,
                payload: payloadMessage,
                Sessions: {
                    connect: sessionIds,
                },
            },
        });
        if (device.ConnectionPolicy.connectionType === "WEBSOCKET") {
            global.wssDict[device.ConnectionPolicy.connectionString].clients.forEach((ws) => {
                if (ws.deviceName === device.ConnectionPolicy.connectionString) {
                    //! This should work with present logic later change it depending on new websocket logic.
                    serverLogger_1.serverLogger.info(`Message sent from server to ${device.id}: ${communicationPolicyMessage}`);
                    ws.send(communicationPolicyMessage); //! Change this to the websocket function being used in the handleWebsocket later.
                }
            });
        }
    }
    else if (communicationPolicy.defaultConfMessage) {
        // Default message if no payload is there to send.
        let payloadMessage = (0, exports.fillPayloadTemplateValues)(communicationPolicy.defaultConfMessage, data, deviceRegex);
        await (0, services_1.srvcTransactionCreate)({
            data: {
                topic: _messagingPolicy.topic,
                actionId: action.id,
                messagingPolicyId: _messagingPolicy.id,
                payload: payloadMessage,
                Sessions: {
                    connect: sessionIds,
                },
            },
        });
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
    if (Object.keys(dataToStoreInAction).length > 0) {
        _device = await (0, services_1.srvcDeviceUpdate)({
            where: {
                id: device.id,
            },
            data: {
                deviceState: {
                    ...device.deviceState,
                    ...dataToStoreInAction,
                },
            },
        });
    }
    return { action, transaction, device: _device };
}
exports.processPublishData = processPublishData;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hY3Rpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2N0cmwtYWN0aW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEseUZBQTJFO0FBbUIzRSw4Q0FBK0Y7QUFDL0YsdUVBQXFGO0FBQ3JGLGtEQWtCNkI7QUFHN0Isa0RBQTBCO0FBRTFCLDJEQUFnRTtBQUNoRSxtREFBd0M7QUFDeEMsOENBQTBDO0FBQzFDLGdEQUF3QjtBQXVEeEI7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBaUJHO0FBRUksS0FBSyxVQUFVLGNBQWMsQ0FDbkMsTUFBOEYsRUFDOUYsT0FBd0Q7SUFFeEQsSUFBSSxDQUFDO1FBQ0osTUFBTSxlQUFlLEdBQVEsTUFBTSxJQUFBLHVDQUE0QixFQUFDO1lBQy9ELEtBQUssRUFBRTtnQkFDTixxQkFBcUIsRUFBRSxNQUFNLEVBQUUsZ0JBQWdCLEVBQUUscUJBQXFCO2dCQUN0RSxLQUFLLEVBQUUsT0FBTyxDQUFDLEtBQUs7YUFDcEI7WUFDRCxPQUFPLEVBQUU7Z0JBQ1IsVUFBVSxFQUFFLElBQUk7YUFDaEI7U0FDRCxDQUFDLENBQUM7UUFDSCxJQUFJLGVBQWUsSUFBSSxlQUFlLEVBQUUsVUFBVSxFQUFFLENBQUM7WUFDcEQsTUFBTSxVQUFVLEdBQUcsZUFBZSxFQUFFLFVBQVUsQ0FBQztZQUMvQyxNQUFNLGNBQWMsR0FBYSxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUM5RCxLQUFLLE1BQU0sU0FBUyxJQUFJLFVBQVUsSUFBSSxFQUFFLEVBQUUsQ0FBQztnQkFDMUMsSUFDQyxjQUFjLENBQUMsUUFBUSxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUM7b0JBQ3ZDLENBQUMsQ0FDQSxDQUFDLFNBQVMsQ0FBQyxJQUFJLEtBQUssUUFBUSxJQUFJLE9BQU8sT0FBTyxDQUFDLE9BQU8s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