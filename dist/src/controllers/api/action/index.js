"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processSpreadOfPayload = exports.processSearchableData = exports.extractData = exports.extractDataFromObjectTemplate = exports.fillPayloadTemplateValues = exports.extractNestedStrings = exports.handleQueryValue = exports.findActiveSessionsAndActions = exports.processPublishData = exports.processSubscribeData = exports.createTransaction = exports.retrieveActionContextData = exports.isValidParam = exports.isValidMessage = exports.handleMultipleActionRouting = exports.handleActionRouting = exports.deviceWithQuotesRegex = exports.paramWithQuotesRegex = exports.deviceRegex = exports.paramRegex = void 0;
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const wavefuel_utils_1 = require("wavefuel-utils");
const services_1 = require("../../../data/services");
const srvc_mgSession_1 = require("../../../data/services/srvc-mgSession");
const crypto_1 = __importDefault(require("crypto"));
const ctrl_http_1 = require("./ctrl-http");
const ctrl_mqtt_1 = require("./ctrl-mqtt");
const ctrl_websocket_1 = require("./ctrl-websocket");
const mw_auth_1 = require("../../../middleware/authentication/mw-auth");
const route_validations_1 = require("../../../middleware/route-validations");
const ctrl_iot_thing_1 = require("../../mqtt/ctrl-iot-thing");
const prisma_1 = require("../../../data/prisma");
const srvc_sessionConfig_1 = require("../../../data/services/srvc-sessionConfig");
exports.paramRegex = /\$\{([^}]+)\}/g;
exports.deviceRegex = /\@\{([^}]+)\}/g;
exports.paramWithQuotesRegex = /"\$\{([^{}]+)\}"/g;
exports.deviceWithQuotesRegex = /"\@\{([^}]+)\}"/g;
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
async function handleActionRouting(data, auth) {
    try {
        if (data.action && data.action.length > 0 && (data.isUserGenerated || data.isAutomated)) {
            const { connectionPolicies, devices, actionContext, deviceIds } = await retrieveActionContextData(data);
            if (auth) {
                let isAllowed = await (0, mw_auth_1.isActionAllowedByAccount)(devices, auth);
                if (!isAllowed) {
                    serverLogger_1.serverLogger.error("Authentication Failed, you are not authorized to create an Action for this topic. You do not have permissions to control some of these devices.");
                    throw new Error("Authentication Failed, you are not authorized to create an Action for this topic. You do not have permissions to control some of these devices.");
                }
            }
            if (devices && devices.length > 0 && connectionPolicies && connectionPolicies.length > 0) {
                const action = await (0, services_1.srvcActionCreate)({
                    data: {
                        deviceIds: deviceIds,
                        status: true,
                        actionType: data.actionType || "CONTROL",
                        isAutomated: data.isAutomated || false,
                        isUserGenerated: data.isUserGenerated || false,
                        accountId: data.accountId || null,
                        isValid: false,
                        metadata: {
                            devices: devices,
                            actionContext: actionContext,
                            connectionPolicies: connectionPolicies,
                            ...data.metadata,
                        },
                    },
                });
                const publishResponses = devices.map(async (device) => {
                    if (device) {
                        const communicationType = device.ConnectionPolicy?.communicationType;
                        const actionSpecs = actionContext.filter((e) => e.deviceIds.includes(device.id));
                        if (actionSpecs.length > 0) {
                            const protocolHandler = actionSpecs.map(async (e, i) => {
                                let publishResponse;
                                if (communicationType === "MQTT" && e) {
                                    publishResponse = await (0, ctrl_mqtt_1.handleMQTTAction)(device, e, action);
                                }
                                if (communicationType === "WEBSOCKET" && e) {
                                    publishResponse = await (0, ctrl_websocket_1.handleWEBSOCKETAction)(device, e, action);
                                }
                                if (communicationType === "HTTP" && e) {
                                    publishResponse = await (0, ctrl_http_1.handleHTTPAction)(device, e, action);
                                }
                                const updatedAction = await (0, services_1.srvcActionUpdate)({ where: { id: action.id }, data: { isValid: true } });
                                if (device.ConnectionPolicy?.connectionString)
                                    (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy?.connectionString).info("Message Sent to " +
                                        device.id +
                                        " with the following Payload: " +
                                        (publishResponse?.publishResponse?.payload
                                            ? JSON.stringify(publishResponse?.publishResponse?.payload)
                                            : publishResponse?.publishResponse?.payload));
                                return publishResponse;
                            });
                            return (await Promise.allSettled(protocolHandler)).map((protocolHandler) => {
                                if (protocolHandler.status === "rejected" && protocolHandler.reason) {
                                    protocolHandler.reason = { message: protocolHandler.reason.message, stack: protocolHandler.reason.stack };
                                }
                                return protocolHandler;
                            });
                        }
                    }
                });
                return (await Promise.allSettled(publishResponses)).map((publishResponse) => {
                    if (publishResponse.status === "rejected" && publishResponse.reason) {
                        publishResponse.reason = { message: publishResponse.reason.message, stack: publishResponse.reason.stack };
                    }
                    return publishResponse;
                });
            }
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(`An error when Routing Action to Each Device, check your request.  Error: ${err}`);
        throw err;
    }
}
exports.handleActionRouting = handleActionRouting;
async function handleMultipleActionRouting(actions, auth) {
    const resp = await Promise.allSettled(actions.map(async (e) => {
        const action = await handleActionRouting(e, auth);
        return action;
    }));
    return resp.map((action) => {
        if (action.status === "rejected" && action.reason) {
            action.reason = { message: action.reason.message, stack: action.reason.stack };
        }
        return action;
    });
}
exports.handleMultipleActionRouting = handleMultipleActionRouting;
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
            if (device.Item.isSecure) {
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
                        serverLogger_1.serverLogger.error(`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${parameter.type}.\nParameter Value: ${JSON.stringify(parameter.value, null, 2)}.`);
                        if (device.ConnectionPolicy?.connectionString)
                            (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy?.connectionString).error(`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${parameter.type}.\nParameter Value: ${JSON.stringify(parameter.value, null, 2)}.`);
                        throw new Error(`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${parameter.type}.\nParameter Value: ${JSON.stringify(parameter.value, null, 2)}.`);
                    }
                }
            }
            return { messagingPolicy: messagingPolicy, payload: message.payload, parameters: parameters, status: true };
        }
        else {
            serverLogger_1.serverLogger.error(`No messaging policy was found for Topic Name: ${message.topic} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`);
            if (device.ConnectionPolicy?.connectionString)
                (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy?.connectionString).error(`No messaging policy was found for Topic Name: ${message.topic} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`);
            throw new Error(`No messaging policy was found for Topic Name: ${message.topic} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`);
        }
    }
    catch (err) {
        serverLogger_1.serverLogger.error(`Error occured When Validating Payload, check your Request. Error: ${err}`);
        if (device?.ConnectionPolicy?.connectionString)
            (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy?.connectionString).error(`Error occured When Validating Payload, check your Request. Error: ${err}`);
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
exports.isValidParam = isValidParam;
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
        let devices = [], connectionPolicies = [];
        const actionContext = data.action.map((e, i) => {
            const id = i;
            const payload = e.payload;
            if (!e.options)
                e.options = {};
            const options = e.options;
            if (e.options.isForwardPayload !== true && e.options.isForwardPayload !== false)
                e.options.isForwardPayload = true;
            const actionType = data.actionType;
            const deviceIds = [];
            let splitTopic = e.topic.split("/");
            splitTopic[3] = splitTopic.slice(3).join().replace(/,/g, "/");
            const [protocol, topicType, topicId, topicName] = splitTopic.slice(0, 4);
            const topicTemplate = topicType === "device"
                ? e.topic.replace(topicId, "@{operation.removeQuotes(@{deviceId})}")
                : e.topic.replace(topicId, "@{operation.removeQuotes(@{groupId})}");
            return {
                id,
                topicTemplate,
                topic: e.topic,
                protocol,
                topicType,
                topicId,
                topicName,
                payload,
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
        });
        const modConnectionPolicies = removeDuplicatesFromObjectArray(connectionPolicies, "id");
        return { connectionPolicies: modConnectionPolicies, devices, actionContext, deviceIds };
    }
    catch (err) {
        serverLogger_1.serverLogger.error(`An error when Retrieving Action Context, check your request. Error: ${err}`);
        throw err;
    }
}
exports.retrieveActionContextData = retrieveActionContextData;
const createTransaction = async (actionId, topic, payload, messagingPolicyId, componentIds, deviceId, qos, globalSession, session, isConfirmation) => {
    try {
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
        const transaction = await (0, services_1.srvcTransactionCreate)({
            data: {
                deviceId: deviceId,
                topic: topic,
                payload: payload,
                QOS: qos,
                messagingPolicyId: messagingPolicyId,
                actionId: actionId,
                Components: {
                    connect: componentIds.map((e) => {
                        return {
                            id: e,
                        };
                    }),
                },
                Sessions: {
                    connect: sessionIds,
                },
                isConfirmation: isConfirmation || false,
            },
        });
        return transaction;
    }
    catch (err) {
        serverLogger_1.serverLogger.error(`Error in creating Transaction for ${deviceId}: ${err}`);
        throw err;
    }
};
exports.createTransaction = createTransaction;
function rsaEncrypt(publicKeyPEM, plaintext) {
    // Load RSA public key
    const publicKey = crypto_1.default.createPublicKey(publicKeyPEM);
    // Encrypt the plaintext
    const encryptedBuffer = crypto_1.default.publicEncrypt({
        key: publicKey,
        padding: crypto_1.default.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
    }, Buffer.from(plaintext, "utf8"));
    // Return the encrypted ciphertext as a base64-encoded string
    return encryptedBuffer.toString("base64");
}
function rsaDecrypt(key, encryptedData) {
    const padding = crypto_1.default.constants.RSA_PKCS1_PADDING;
    // If key is a string, assume it's in PEM format and convert to buffer
    if (typeof key === "string") {
        key = Buffer.from(key, "utf-8");
    }
    // Decrypt with private key
    const decryptedData = crypto_1.default.privateDecrypt({
        key: key,
        padding: padding,
        oaepHash: "sha256",
    }, Buffer.from(encryptedData, "base64"));
    return decryptedData.toString("utf-8");
}
const processSubscribeData = async (device, action, actionSpec, messagingPolicy) => {
    if (!messagingPolicy) {
        serverLogger_1.serverLogger.error("Invalid Messaging Policy, Could not process Payload appropriately.");
        if (device.ConnectionPolicy?.connectionString)
            (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy?.connectionString).error("Invalid Messaging Policy, Could not process Payload appropriately.");
        throw new Error("Invalid Messaging Policy, Could not process Payload appropriately.");
    }
    let otaUrl = `${process.env.FUELSERVERURL}/api/${device.organizationId}/firmware/download/recent/bin/${device.id}`;
    const modMessagingPolicy = messagingPolicy;
    let confMessagingStructure = modMessagingPolicy.confPayloadFormat || "";
    let item = await (0, services_1.srvcItemReadById)(device.itemId);
    let itemConfig;
    let searchedComponents = [];
    if (item && item.ItemConfiguration) {
        itemConfig = await (0, services_1.srvcItemConfigurationReadById)(item.ItemConfiguration.id);
    }
    let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(device.ConnectionPolicy.communicationPolicyId));
    let connectionPolicy = await (0, services_1.srvcConnectionPolicyReadById)(device.ConnectionPolicy?.id);
    const data = {
        // Data to be used for replacing values in the payload template
        device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata, serialNumber: device.serialNumber },
        action: { id: action.id, actionType: action.actionType, status: action.status },
        actionSpec: { topic: actionSpec.topic },
        item: item,
        itemConfig: itemConfig,
        itemConfigParameters: itemConfig?.ItemConfigParameters || [],
        itemId: device.itemId,
        actionId: action.id,
        actionType: action.actionType,
        deviceId: device.id,
        connectionString: connectionPolicy?.connectionString,
        apiKey: connectionPolicy?.apiKey,
        accessToken: connectionPolicy?.Certificate?.accessToken,
        connectionType: connectionPolicy?.connectionType,
        connectionPolicy: connectionPolicy,
        publicKey: connectionPolicy?.Certificate?.publicKey?.replace(/\n/g, "\\n"),
        componentIds: device.Components?.map((e) => e.id),
        components: device.Components,
        component: {},
        modifiedComponents: [],
        topics: communicationPolicy?.Messages.map((e) => e.topic),
        state: device.deviceState,
        sessionId: actionSpec.payload.sessionId || {
            ISOtimestamp: new Date().toISOString(),
            timestamp: Date.now(),
        },
        generator: {
            ISOtimestamp: new Date().toISOString(),
            timestamp: Date.now(),
            md5: (string) => {
                return crypto_1.default.createHash("md5").update(string).digest("hex").toString();
            },
            rsaEncrypt: rsaEncrypt,
            rsaDecrypt: rsaDecrypt,
        },
        operation: {
            ...wavefuel_utils_1.math,
            ...wavefuel_utils_1.string.string,
            ...wavefuel_utils_1.array,
            return1: (...args) => {
                return 1;
            },
            concat: (...args) => {
                return args
                    .map((arg) => {
                    if (typeof arg === "number") {
                        return arg.toString();
                    }
                    else if (typeof arg === "string") {
                        return arg;
                    }
                    else {
                        return JSON.stringify(arg);
                    }
                })
                    .join("");
            },
            removeQuotes: (string) => {
                return string;
            },
        },
        url: otaUrl,
        topic: actionSpec.topicName,
    };
    let message = "";
    let globalSession, session;
    let transaction;
    let modifiedPayloadValues = {};
    let payloadParameters = {};
    if (modMessagingPolicy.payloadFormat) {
        if (messagingPolicy.retain) {
            transaction = await (0, exports.createTransaction)(action.id, (0, exports.fillPayloadTemplateValues)(actionSpec.topic, data).result, data.payload, modMessagingPolicy.id, searchedComponents.map((e) => e.id), device.id, actionSpec.options?.qos || 1, session, globalSession);
        }
        data.transactionId = transaction?.id || Date.now();
        if (device?.ConnectionPolicy?.connectionString)
            (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).info("Message Format sending to Device " + device.id + ": " + modMessagingPolicy.payloadFormat);
        let { result, modifiedValues, parameters } = (0, exports.fillPayloadTemplateValues)(modMessagingPolicy.payloadFormat, data, actionSpec.payload, {
            isSecureMessage: device.Item.isSecure,
        }); // Filling the payload data.
        searchedComponents = [...new Set(data.modifiedComponents)];
        let uniqueKey = modifiedValues.sessionId || null;
        // Processes the message being sent. Add the messageId to the message being sent change.
        if (uniqueKey || uniqueKey === 0) {
            data["sessionId"] = uniqueKey;
        }
        ({ globalSession: globalSession, session } = await (0, exports.findActiveSessionsAndActions)(modMessagingPolicy, device, uniqueKey, searchedComponents, action));
        data.topic = actionSpec.topicName;
        if (communicationPolicy.messageFormat === "JSON") {
            data.payload = JSON.parse(result);
        }
        else if (communicationPolicy.messageFormat === "ARRAY") {
            data.payload = JSON.parse(result);
        }
        else {
            serverLogger_1.serverLogger.error("Invalid Message Structure! Change message structure of this device's communication policy.");
            if (device.ConnectionPolicy?.connectionString)
                (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error("Invalid Message Structure! Change message structure of this device's communication policy.");
            throw new Error("Invalid Message Structure! Change message structure of this device's communication policy.");
        }
        message = result;
        modifiedPayloadValues = modifiedValues;
        payloadParameters = {
            ...parameters,
        };
        if (messagingPolicy.retain && transaction?.id) {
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
            (0, services_1.srvcTransactionUpdate)({
                data: {
                    payload: data.payload,
                    Sessions: {
                        connect: sessionIds,
                    },
                },
                where: {
                    id: transaction.id,
                },
            }).catch((err) => {
                serverLogger_1.serverLogger.error(err);
                if (device.ConnectionPolicy?.connectionString)
                    (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy?.connectionString).error(err);
            });
        }
    }
    if (modMessagingPolicy.confPayloadFormat && communicationPolicy.confMessageStructure !== "@{payload}") {
        let { result, modifiedValues } = (0, exports.fillPayloadTemplateValues)(modMessagingPolicy.confPayloadFormat, data, actionSpec.payload, {
            isSecureMessage: false,
        }); // Filling the payload data.
        confMessagingStructure = result;
        let searchedConfComponents = [...new Set(data.modifiedComponents)];
        if (!globalSession && !session) {
            let uniqueKey = modifiedValues.sessionId || null;
            // Processes the message being sent. Add the messageId to the message being sent change.
            if (uniqueKey || uniqueKey === 0) {
                data["sessionId"] = uniqueKey;
            }
            ({ globalSession: globalSession, session } = await (0, exports.findActiveSessionsAndActions)(modMessagingPolicy, device, uniqueKey, searchedConfComponents, action));
        }
    }
    return {
        message,
        session,
        globalSession,
        components: searchedComponents,
        communicationPolicy,
        transaction,
        confMessage: confMessagingStructure,
        modifiedValues: modifiedPayloadValues,
        parameters: payloadParameters,
    };
};
exports.processSubscribeData = processSubscribeData;
async function processPublishData(msg, device, messagingPolicy) {
    try {
        if (device?.ConnectionPolicy?.connectionString)
            (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).info("Message Received to Server by " + device.id + ": " + msg);
        let message, topic = "", payload = {};
        let modMessagingPolicy;
        let action;
        let dataToStoreInDevice = {};
        let extractedCommunicationPolicyData = {};
        let commPolTransaction;
        let components = [];
        let transaction;
        let confTransaction;
        let session = undefined;
        let uniqueKey;
        if (!device.ConnectionPolicy) {
            serverLogger_1.serverLogger.error("Connection Policy is not available for device: " + device.id);
            throw new Error("Connection Policy is not available for device: " + device.id);
        }
        let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(device.ConnectionPolicy.communicationPolicyId));
        if (!communicationPolicy) {
            if (device?.ConnectionPolicy?.connectionString)
                (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error("Communication Policy not found!");
            throw new Error("Communication Policy not found!");
        }
        if (typeof msg === "string") {
            if (!communicationPolicy.messageFormat) {
                if (device?.ConnectionPolicy?.connectionString)
                    (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error("No communication policy message format found!");
                throw new Error("No communication policy message format found!");
            }
            message = convertMessage(msg, communicationPolicy.messageFormat);
        }
        else {
            message = msg;
        }
        let communicationPolicyTemplate = communicationPolicy.messageStructure
            .replace(exports.paramRegex, (match) => `"${match}"`)
            .replace(exports.deviceRegex, (match) => `"${match}"`);
        if (communicationPolicyTemplate.includes('..."@{payload}"')) {
            extractedCommunicationPolicyData = processSpreadOfPayload(communicationPolicyTemplate, message, communicationPolicy.messageFormat || "JSON");
        }
        else {
            extractedCommunicationPolicyData = extractDataFromObjectTemplate(JSON.parse(communicationPolicyTemplate), message, exports.deviceRegex, exports.extractData);
        }
        let globalSession = await (0, srvc_mgSession_1.srvcSessionReadFirst)({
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
        if (extractedCommunicationPolicyData["transactionId"][1] && (0, route_validations_1.isMongoId)(extractedCommunicationPolicyData["transactionId"][1])) {
            commPolTransaction = await (0, services_1.srvcTransactionReadById)(extractedCommunicationPolicyData["transactionId"][1]);
            if (commPolTransaction?.actionId) {
                action = await (0, services_1.srvcActionReadById)(commPolTransaction.actionId);
                if (action) {
                    session = await (0, srvc_mgSession_1.srvcSessionReadFirst)({
                        where: {
                            activeActionId: action.id,
                            deviceId: device.id,
                            isActive: true,
                        },
                    });
                }
            }
            if (commPolTransaction?.componentIds) {
                components = await (0, services_1.srvcComponentReadManyById)(commPolTransaction?.componentIds);
            }
        }
        if (!messagingPolicy && typeof extractedCommunicationPolicyData["topic"][1] === "string") {
            topic =
                device.ConnectionPolicy.connectionType.toLowerCase() +
                    "/device/@{operation.removeQuotes(@{deviceId})}/" +
                    extractedCommunicationPolicyData["topic"][1];
            payload = extractedCommunicationPolicyData["payload"][1];
            let retrievedMessagingPolicy = communicationPolicy.Messages.find((messagingPolicy) => messagingPolicy.topic === topic); //! If redis is trustworthy, we can reduce this line.
            modMessagingPolicy = retrievedMessagingPolicy ? await (0, services_1.srvcMessagingPolicyReadById)(retrievedMessagingPolicy.id) : null;
        }
        else if (messagingPolicy) {
            modMessagingPolicy = messagingPolicy;
            topic = messagingPolicy.topic;
            payload = message;
        }
        if (modMessagingPolicy?.payloadFormat) {
            let messagingPolicyPayloadTemplate = JSON.parse(modMessagingPolicy.payloadFormat.replace(exports.paramRegex, (match) => `"${match}"`).replace(exports.deviceRegex, (match) => `"${match}"`));
            let extractedPayload = undefined;
            if (communicationPolicyTemplate.includes('..."@{payload}"')) {
                extractedPayload = processSpreadOfPayload(communicationPolicyTemplate, messagingPolicyPayloadTemplate, communicationPolicy.messageFormat || "JSON");
            }
            else {
                extractedPayload = extractDataFromObjectTemplate(JSON.parse(communicationPolicyTemplate), messagingPolicyPayloadTemplate, exports.deviceRegex, exports.extractData);
            }
            modMessagingPolicy.payloadFormat = JSON.stringify(extractedPayload["payload"][1] ? extractedPayload["payload"][1] : {})
                .replace(exports.paramWithQuotesRegex, (match) => match.slice(1, -1))
                .replace(exports.deviceWithQuotesRegex, (match) => match.slice(1, -1));
        }
        //Sets the messaging policy, topic and payload.
        if (topic && payload && modMessagingPolicy) {
            let payloadTemplateObject = JSON.parse(modMessagingPolicy.payloadFormat.replace(exports.paramRegex, (match) => `"${match}"`).replace(exports.deviceRegex, (match) => `"${match}"`));
            // Extract data from the payload object sent in messaging policy
            let extractedParameterData = extractDataFromObjectTemplate(payloadTemplateObject, payload, exports.paramRegex, exports.extractData);
            modMessagingPolicy.Parameters.filter((e) => e || e === false).forEach((parameter) => {
                if (extractedParameterData[parameter.name] && (0, exports.isValidParam)(parameter, extractedParameterData[parameter.name][1])) {
                    dataToStoreInDevice[extractedParameterData[parameter.name][0]] = extractedParameterData[parameter.name][1];
                }
            });
            let item = await (0, services_1.srvcItemReadById)(device.itemId); //!
            let itemConfig;
            if (item && item.ItemConfiguration) {
                itemConfig = await (0, services_1.srvcItemConfigurationReadById)(item.ItemConfiguration.id);
            }
            const data = {
                // Data to be used for replacing values in the payload template
                device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata },
                item: item,
                itemConfig: itemConfig,
                itemConfigParameters: itemConfig?.ItemConfigParameters || [],
                itemId: device.itemId,
                deviceId: device.id,
                componentIds: device.Components?.map((e) => e.id),
                components: device.Components,
                topic: extractedCommunicationPolicyData["topic"] && extractedCommunicationPolicyData["topic"][1]
                    ? extractedCommunicationPolicyData["topic"][1]
                    : topic,
                component: {},
                modifiedComponents: [],
                topics: communicationPolicy?.Messages.map((e) => e.topic),
                state: device.deviceState,
                sessionId: {
                    ISOtimestamp: new Date().toISOString(),
                    timestamp: Date.now(),
                },
                generator: {
                    ISOtimestamp: new Date().toISOString(),
                    timestamp: Date.now(),
                    md5: (string) => {
                        return crypto_1.default.createHash("md5").update(string).digest("hex").toString();
                    },
                    rsaEncrypt: rsaEncrypt,
                    rsaDecrypt: rsaDecrypt,
                },
                operation: {
                    ...wavefuel_utils_1.math,
                    ...wavefuel_utils_1.string.string,
                    ...wavefuel_utils_1.array,
                    return1: (...args) => {
                        return 1;
                    },
                    concat: (...args) => {
                        return args
                            .map((arg) => {
                            if (typeof arg === "number") {
                                return arg.toString();
                            }
                            else if (typeof arg === "string") {
                                return arg;
                            }
                            else {
                                return JSON.stringify(arg);
                            }
                        })
                            .join("");
                    },
                    removeQuotes: (string) => {
                        return string;
                    },
                },
            };
            let extractedSearchableData = extractDataFromObjectTemplate(payloadTemplateObject, payload, exports.deviceRegex, exports.extractData);
            let processedData = await (0, exports.processSearchableData)(extractedSearchableData, device);
            uniqueKey = processedData.uniqueKey;
            if (processedData.component && components.every((e) => e?.id !== processedData.component?.id)) {
                components.push(processedData.component);
            }
            // Processes the message being sent. Add the messageId to the message being sent change.
            if (!uniqueKey && modMessagingPolicy.confPayloadFormat) {
                let { searchedData, format } = fetchFromTemplate(modMessagingPolicy.confPayloadFormat, data, /\@{sessionId(?:\.\w+)*}/g);
                uniqueKey = searchedData;
                modMessagingPolicy.confPayloadFormat = format;
            }
            if (!session && !action) {
                let resp = await (0, exports.findActiveSessionsAndActions)(modMessagingPolicy, device, uniqueKey, [], action); //!
                action = resp.modAction;
                session = resp.session;
            }
            if (!action) {
                action = await (0, services_1.srvcActionCreate)({
                    data: {
                        componentIds: components.filter((e) => e).map((e) => e.id),
                        deviceIds: [device.id],
                        isValid: false,
                        isAutomated: true,
                        status: false,
                        isUserGenerated: false,
                        metadata: {
                            components: components.filter((e) => e),
                            devices: [device],
                        },
                    },
                });
            }
            data.actionId = action.id;
            data.action = { id: action.id, actionType: action.actionType, status: action.status };
            if (modMessagingPolicy.retain) {
                transaction = await (0, exports.createTransaction)(action.id, (0, exports.fillPayloadTemplateValues)(modMessagingPolicy.topic, data).result, message, modMessagingPolicy.id, components.filter((e) => e).map((e) => e.id), device.id, modMessagingPolicy.QOS || 1, session, globalSession);
            }
            if (device?.ConnectionPolicy?.connectionString)
                (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).info("Enriched payload of Message Received to Server by " + device.id + ": " + message);
            if (!extractedCommunicationPolicyData["transactionId"]) {
                extractedCommunicationPolicyData["transactionId"] = ["transactionId", transaction?.id || Date.now()];
            }
            confTransaction = await processPublishConfirmation(modMessagingPolicy, communicationPolicy, data, extractedCommunicationPolicyData, action, device, components, session, globalSession);
            if (Object.keys(dataToStoreInDevice).length > 0) {
                let deviceState = {
                    ...device.deviceState,
                    ...dataToStoreInDevice,
                };
                device.deviceState = deviceState;
                components
                    .filter((e) => e)
                    .forEach((e) => {
                    deviceState[e.id] = {
                        ...deviceState[e.id],
                        ...dataToStoreInDevice,
                    };
                });
                (0, services_1.srvcDeviceUpdate)({
                    where: {
                        id: device.id,
                    },
                    data: {
                        deviceState: deviceState,
                    },
                });
            }
        }
        else {
            const data = {
                // Data to be used for replacing values in the payload template
                device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata, serialNumber: device.serialNumber },
                deviceId: device.id,
                operation: {
                    removeQuotes: (string) => {
                        return string;
                    },
                },
            };
            transaction = await (0, exports.createTransaction)(action?.id, (0, exports.fillPayloadTemplateValues)(topic, data).result, message, modMessagingPolicy?.id, components.filter((e) => e).map((e) => e.id), device.id, modMessagingPolicy?.QOS || 1, session, globalSession);
            if (device?.ConnectionPolicy?.connectionString)
                (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).info("Enriched payload of Message Received to Server by " + device.id + ": " + message);
        }
        return { action, device, transaction, confTransaction, session, globalSession };
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
        if (device?.ConnectionPolicy?.connectionString)
            (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).error(err);
        throw err;
    }
}
exports.processPublishData = processPublishData;
async function handleStartSession(action, components, device, sessionConfig, uniqueKey, messagingPolicy) {
    let session = null;
    if (!action) {
        action = await (0, services_1.srvcActionCreate)({
            data: {
                componentIds: components ? components.map((e) => e.id) : undefined,
                deviceIds: [device.id],
                isValid: false,
                isAutomated: true,
                status: false,
                isUserGenerated: false,
                metadata: {
                    components: components ? components : undefined,
                    devices: [device],
                },
            },
        });
    }
    await (0, srvc_mgSession_1.srvcSessionUpdateMany)({
        data: {
            isActive: false,
        },
        where: {
            isActive: true,
            sessionConfigId: sessionConfig.id,
            deviceId: device.id,
            uniqueKey: {
                equals: {
                    value: !uniqueKey && uniqueKey !== 0 ? null : uniqueKey,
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
            sessionType: messagingPolicy.policyType,
        },
    });
    return { action, session };
}
async function handleStopSession(action, device, sessionConfig, uniqueKey) {
    let session = null;
    session = await (0, srvc_mgSession_1.srvcSessionReadFirst)({
        where: {
            deviceId: device.id,
            sessionConfigId: sessionConfig.id,
            uniqueKey: {
                equals: {
                    value: !uniqueKey && uniqueKey !== 0 ? null : uniqueKey,
                },
            },
            isActive: true,
        },
    });
    if (session) {
        if (!action) {
            action = await (0, services_1.srvcActionReadById)(session.activeActionId);
        }
        if (action) {
            await (0, srvc_mgSession_1.srvcSessionUpdate)({
                //! After implementation, check if you can directly update insead of finding and updating seperately
                data: {
                    isActive: false,
                },
                where: {
                    id: session.id,
                },
            });
            let sessions = await (0, srvc_mgSession_1.srvcSessionReadMany)({
                where: {
                    isActive: true,
                    activeActionId: action.id,
                },
            });
            if (sessions.length === 0) {
                await (0, services_1.srvcActionUpdate)({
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
    return { action, session };
}
async function handleUpdateSession(action, device, sessionConfig, uniqueKey) {
    let session = null;
    session = await (0, srvc_mgSession_1.srvcSessionReadFirst)({
        where: {
            deviceId: device.id,
            sessionConfigId: sessionConfig.id,
            uniqueKey: {
                equals: {
                    value: uniqueKey,
                },
            },
            isActive: true,
        },
    });
    if (session) {
        action = (await (0, services_1.srvcActionReadById)(session.activeActionId));
    }
    return { action, session };
}
const findActiveSessionsAndActions = async (messagingPolicy, device, uniqueKey = null, components, action) => {
    let session;
    let globalSession;
    let sessionConfig;
    if (messagingPolicy.sessionConfigId) {
        //! Or, change the if condition to if there is a sessionId, then check for sessionConfig.
        // Create a session, create an action, get the unique sessionId from the data and store it in the session.
        sessionConfig = await (0, srvc_sessionConfig_1.srvcSessionConfigReadFirst)({
            where: {
                id: messagingPolicy.sessionConfigId, //! Either this, or if you are not confident about sessionConfigId value present in messagingpolicy, change this code to search all sessionConfigs that might contain this messaging policy Id
            },
        });
        globalSession = await (0, srvc_mgSession_1.srvcSessionReadFirst)({
            where: {
                deviceId: device.id,
                isActive: true,
                uniqueKey: {
                    equals: {
                        value: null,
                    },
                },
            },
            include: {
                SessionConfig: true,
            },
        });
        if (globalSession && Date.now() - (globalSession.updatedAt.valueOf() || 0) > (globalSession.SessionConfig?.timeout || 0) * 1000) {
            (0, srvc_mgSession_1.srvcSessionUpdate)({
                data: {
                    isActive: false,
                },
                where: {
                    id: globalSession.id,
                },
            });
        }
        if (!sessionConfig) {
            return { session, globalSession, sessionConfig, modAction: action };
        }
        if (messagingPolicy.id === sessionConfig.start) {
            ({ action: action, session: session } = await handleStartSession(action, components, device, sessionConfig, uniqueKey, messagingPolicy));
        }
        else if (messagingPolicy.id === sessionConfig.stop) {
            ({ action: action, session: session } = await handleStopSession(action, device, sessionConfig, uniqueKey));
        }
        else if (sessionConfig.update.includes(messagingPolicy.id) && (uniqueKey || uniqueKey === 0)) {
            ({ action: action, session: session } = await handleUpdateSession(action, device, sessionConfig, uniqueKey));
        }
        if (session && sessionConfig && Date.now() - (session.updatedAt.valueOf() || 0) > (sessionConfig.timeout || 0) * 1000) {
            (0, srvc_mgSession_1.srvcSessionUpdate)({
                data: {
                    isActive: false,
                },
                where: {
                    id: session.id,
                },
            });
        }
    }
    return { session, globalSession, sessionConfig, modAction: action };
};
exports.findActiveSessionsAndActions = findActiveSessionsAndActions;
function parseQueryString(fullString) {
    let _fullString = fullString ? fullString.split("?") : [];
    const queryString = _fullString[1]; // Extracts the query string part
    if (!queryString)
        return {};
    const pattern = /([^&=]+)=([^&]*)/g;
    const query = {};
    queryString.replace(pattern, (match, key, value) => {
        query[key] = decodeURIComponent(value || "");
        return match;
    });
    return { query, fullString: _fullString };
}
const handleQueryValue = (p1, source) => {
    if (p1.includes("?")) {
        let { query, fullString } = parseQueryString(p1);
        if (fullString && fullString[0].startsWith("component")) {
            let component = source.components.find((e) => {
                for (let i in query) {
                    if (i === "pin") {
                        let itemConfigParameter = source.itemConfig.ItemConfigParameters.find((itemConfigParameter) => itemConfigParameter.pins.includes(query["pin"]));
                        if (e.componentNumber !== itemConfigParameter?.componentNumber) {
                            return false;
                        }
                    }
                    else if (query[i] != e[i]) {
                        return false;
                    }
                }
                return true;
            });
            if (component) {
                //! If you want to track query used by component, just Make source.modifiedComponentIds an object with componentId as key and query as value.
                source.component = component;
                p1 = fullString[0];
            }
            else {
                throw new Error("There is no Component found with the query parameters you sent, Check the query parameters being sent!");
            }
        }
    }
    return p1;
};
exports.handleQueryValue = handleQueryValue;
function extractNestedStrings(str) {
    let bracketStack = [];
    let stringStack = [];
    let matches = [];
    str = str.trim();
    for (let i = 0; i < str.length; i++) {
        let char = str[i];
        if ((char === "@" || char === "$") && str[i + 1] === "{") {
            bracketStack.push(char + str[i + 1]);
            stringStack.push("");
            for (let j = 0; j < stringStack.length; j++) {
                stringStack[j] += char + str[i + 1];
            }
            i += 1;
        }
        else if (char === "{") {
            for (let j = 0; j < stringStack.length; j++) {
                stringStack[j] += char;
            }
            bracketStack.push(char);
        }
        else if (char === "}") {
            for (let j = 0; j < stringStack.length; j++) {
                stringStack[j] += char;
            }
            if (bracketStack[bracketStack.length - 1] === "{") {
                bracketStack.pop();
            }
            else if (bracketStack[bracketStack.length - 1] === "@{" || bracketStack[bracketStack.length - 1] === "${") {
                bracketStack.pop();
                let topString = stringStack.pop();
                if (topString)
                    matches.push(topString);
            }
        }
        else {
            for (let j = 0; j < stringStack.length; j++) {
                stringStack[j] += char;
            }
        }
    }
    while (stringStack.length > 0) {
        let topString = stringStack.pop();
        if (topString)
            matches.push(topString);
    }
    matches.push(str.trim());
    return matches.filter(Boolean);
}
exports.extractNestedStrings = extractNestedStrings;
function customSplit(inputStr) {
    const result = [];
    let current = "";
    let parenthesesLevel = 0;
    for (let i = 0; i < inputStr.length; i++) {
        const char = inputStr[i];
        if (char === "." && parenthesesLevel === 0) {
            result.push(current);
            current = "";
        }
        else {
            current += char;
            if (char === "(") {
                parenthesesLevel++;
            }
            else if (char === ")") {
                parenthesesLevel--;
            }
        }
    }
    if (current) {
        result.push(current);
    }
    return result;
}
function parseStringifiedFunction(str) {
    // Regular expression to match function name and parameters
    const regex = /([a-zA-Z_$][0-9a-zA-Z_$]*)\s*\(([\s\S]*?)\)/;
    // Match the function name and parameters
    const matches = str.match(regex);
    if (matches) {
        const functionName = matches[1];
        const parametersStr = matches[2];
        // Split parameters string by commas considering the possibility of quoted strings
        const parameters = [];
        let parameter = "";
        let inQuotes = false;
        let inSingleQuotes = false;
        let inJson = 0;
        let inArray = 0;
        for (let i = 0; i < parametersStr.length; i++) {
            const char = parametersStr[i];
            if (char === "," && !inQuotes && !inSingleQuotes && inJson === 0 && inArray === 0) {
                parameters.push(parameter.trim());
                parameter = "";
            }
            else {
                parameter += char;
                if (char === '"' && !inSingleQuotes) {
                    inQuotes = !inQuotes;
                }
                else if (char === "'" && !inQuotes) {
                    inSingleQuotes = !inSingleQuotes;
                }
                else if (char === "{" && !inQuotes && !inSingleQuotes) {
                    if (inArray === 0) {
                        inJson++;
                    }
                }
                else if (char === "}" && !inQuotes && !inSingleQuotes) {
                    if (inArray === 0) {
                        inJson--;
                    }
                }
                else if (char === "[" && !inQuotes && !inSingleQuotes) {
                    if (inJson === 0) {
                        inArray++;
                    }
                }
                else if (char === "]" && !inQuotes && !inSingleQuotes) {
                    if (inJson === 0) {
                        inArray--;
                    }
                }
            }
        }
        if (parameter !== "") {
            parameters.push(parameter.trim());
        }
        // Trim each parameter and convert to appropriate datatype
        const parsedParameters = parameters.map((param) => {
            param = param.trim();
            // Check if parameter is a number
            if (!isNaN(param)) {
                return parseFloat(param);
            }
            // Check if parameter is null
            else if (param.toLowerCase() === "null") {
                return null;
            }
            // Check if parameter is a string (enclosed in quotes)
            else if ((param.startsWith('"') && param.endsWith('"')) || (param.startsWith("'") && param.endsWith("'"))) {
                return param.slice(1, -1); // Remove quotes
            }
            // Check if parameter is a JSON array
            else {
                try {
                    // Try to parse as JSON array
                    return JSON.parse(param);
                }
                catch (e) {
                    // If parsing as JSON fails, treat as variable name
                    return param;
                }
            }
        });
        return {
            functionName: functionName,
            parameters: parsedParameters,
        };
    }
    else {
        return {
            functionName: null,
            parameters: null,
        }; // No match found
    }
}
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
 */ //component.id?
const fillPayloadTemplateValues = (inputString, deviceSource = {}, paramSource = {}, options = {}) => {
    let modifiedValues = {};
    let parameters = {};
    function replacer(match, p1) {
        let requestedValue = "";
        let source = match.startsWith("$") ? paramSource : deviceSource;
        p1 = (0, exports.handleQueryValue)(p1, source);
        let values = customSplit(p1);
        let arrayValues = [];
        for (let i = 0; i < values.length; ++i) {
            arrayValues = [];
            values[i] = values[i].replace(/\[(.*?)\]/g, (match, p1) => {
                arrayValues.push(p1);
                return "";
            });
            if (i === 0) {
                if (values[i].match(/([a-zA-Z0-9_]+)\(([^)]*)\)/)) {
                    const { functionName: functionName, parameters: params } = parseStringifiedFunction(values[i]) || {};
                    if (functionName && typeof source[functionName] === "function") {
                        requestedValue = source[functionName](...params);
                    }
                    else {
                        throw new Error(`Function ${functionName} not found in data object.`);
                    }
                }
                else {
                    requestedValue = source[values[0]];
                }
            }
            else {
                if (values[i].match(/([a-zA-Z0-9_]+)\(([^)]*)\)/)) {
                    const { functionName: functionName, parameters: params } = parseStringifiedFunction(values[i]) || {};
                    if (functionName && typeof requestedValue[functionName] === "function") {
                        requestedValue = requestedValue[functionName](...params);
                    }
                    else {
                        throw new Error(`Function ${functionName} not found in data object.`);
                    }
                }
                else {
                    requestedValue = requestedValue[values[i]];
                }
            }
            if (!requestedValue && requestedValue !== 0 && requestedValue !== false) {
                if (!options.isSecureMessage) {
                    return "null";
                }
                throw new Error(`Didn't find any value for ${match[0] === "$" ? "Parameter" : "Data"} sent as ${match}. Check if the ${match} is valid in ${match[0] === "$" ? "Payload sent" : "data accessible."}`);
            }
            if (arrayValues && arrayValues.length > 0) {
                for (let key of arrayValues) {
                    if (requestedValue[key] || requestedValue[key] === 0 || requestedValue[key] === false) {
                        if (key.match(/([a-zA-Z0-9_]+)\(([^)]*)\)/)) {
                            const { functionName: functionName, parameters: params } = parseStringifiedFunction(values[i]) || {};
                            if (functionName && typeof requestedValue[functionName] === "function") {
                                requestedValue = requestedValue[functionName](...params);
                            }
                            else {
                                throw new Error(`Function ${functionName} not found in data object.`);
                            }
                        }
                        else {
                            requestedValue = requestedValue[key];
                        }
                    }
                    else {
                        if (!options.isSecureMessage) {
                            return "null";
                        }
                        throw new Error(`Didn't find any value for ${match[0] === "$" ? "Parameter" : "Data"} sent as ${match}. Check if the ${match} is valid in ${match[0] === "$" ? "Payload sent" : "data accessible."}`);
                    }
                }
            }
            if ((values[0] === "component" || values[0] === "components") && i === 0 && requestedValue) {
                if (!source.modifiedComponents) {
                    source.modifiedComponents = [requestedValue];
                }
                else {
                    source.modifiedComponents.push(requestedValue);
                }
            }
        }
        modifiedValues[p1] = requestedValue;
        if (typeof requestedValue !== "string" ||
            (typeof requestedValue === "string" && !options.isOnlyPayload && !match.includes("@{operation.removeQuotes("))) {
            requestedValue = JSON.stringify(requestedValue);
        }
        return requestedValue;
    }
    const bracketMatchingAlgorithm = (string) => {
        while (string.includes("...")) {
            let index = string.indexOf("...");
            let startIndex = index + 3;
            let endIndex = index + 3;
            let curly = 0;
            let square = 0;
            if (string[startIndex] === "{") {
                curly++;
            }
            else if (string[startIndex] === "[") {
                square++;
            }
            while (endIndex < string.length && !(curly === 0 && square === 0)) {
                endIndex++;
                if (string[endIndex] === "{") {
                    curly++;
                }
                else if (string[endIndex] === "[") {
                    square++;
                }
                else if (string[endIndex] === "}") {
                    curly--;
                }
                else if (string[endIndex] === "]") {
                    square--;
                }
            }
            if (curly === 0 && square === 0) {
                let slicedString = string.slice(startIndex, endIndex + 1);
                string = string.replace("..." + slicedString, slicedString.slice(1, -1));
            }
        }
        return string;
    };
    let matches = extractNestedStrings(inputString);
    matches.push(inputString);
    if (options.isOnlyPayload) {
        matches = ["@{payload}"];
    }
    for (let i = 0; i < matches.length; ++i) {
        let spreadParsedMessage = bracketMatchingAlgorithm(matches[i]);
        if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length >= 2) {
            let result = replacer(spreadParsedMessage, spreadParsedMessage.slice(2, -1));
            for (let j = i + 1; j < matches.length; ++j) {
                while (matches[j].includes(matches[i])) {
                    matches[j] = matches[j].replace(matches[i], result);
                }
            }
            while (inputString.includes(matches[i])) {
                inputString = inputString.replace(matches[i], result);
            }
            if (matches[i].startsWith("$")) {
                parameters[matches[i].slice(2, -1)] = result;
            }
            matches[i] = result;
        }
    }
    return { result: inputString, modifiedValues, parameters };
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
 * @returns {Record<string, any>} - The result object, modified according to the payload of the extractor function. Returns an empty object if no match is found.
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
const processSearchableData = async (extractedSearchableData, device) => {
    let component;
    if (extractedSearchableData["componentId"] && extractedSearchableData["componentId"][1]) {
        component = await (0, services_1.srvcComponentReadById)(extractedSearchableData["componentId"][1]);
    }
    else if (extractedSearchableData["componentNumber"] && extractedSearchableData["componentNumber"][1]) {
        component = await (0, services_1.srvcComponentRead)({
            where: {
                componentNumber_deviceId: {
                    componentNumber: extractedSearchableData["componentNumber"][1],
                    deviceId: device.id,
                },
            },
        });
    }
    else if (extractedSearchableData["componentPin"] && extractedSearchableData["componentPin"][1]) {
        let item = await (0, services_1.srvcItemReadById)(device.itemId);
        if (item && item.ItemConfiguration) {
            let itemConfig = await (0, services_1.srvcItemConfigurationReadById)(item.ItemConfiguration.id);
            if (itemConfig) {
                let itemConfigParameter = itemConfig.ItemConfigParameters.find((e) => e.pins.includes(extractedSearchableData["componentPin"][1]));
                if (itemConfigParameter?.componentNumber) {
                    component = await (0, services_1.srvcComponentRead)({
                        where: {
                            componentNumber_deviceId: {
                                componentNumber: itemConfigParameter.componentNumber,
                                deviceId: device.id,
                            },
                        },
                    });
                }
            }
        }
    }
    let uniqueKey = extractedSearchableData["sessionId"] ? extractedSearchableData["sessionId"][1] : null;
    return { component, uniqueKey };
};
exports.processSearchableData = processSearchableData;
async function processPublishConfirmation(messagingPolicy, communicationPolicy, data, extractedCommunicationPolicyData, action, device, components, session, globalSession) {
    let confTransaction;
    let payloadMessage = "";
    if (messagingPolicy.confPayloadFormat) {
        if (communicationPolicy.confMessageStructure && communicationPolicy.confMessageStructure !== "@{payload}") {
            let communicationPolicyData = {};
            let messagingPolicyPayloadTemplate = JSON.parse(messagingPolicy.confPayloadFormat.replace(exports.paramRegex, (match) => `"${match}"`).replace(exports.deviceRegex, (match) => `"${match}"`));
            let communicationPolicyTemplate = communicationPolicy.confMessageStructure
                .replace(exports.paramRegex, (match) => `"${match}"`)
                .replace(exports.deviceRegex, (match) => `"${match}"`);
            let extractedPayload = undefined;
            if (communicationPolicyTemplate.includes('..."@{payload}"')) {
                extractedPayload = processSpreadOfPayload(communicationPolicyTemplate, messagingPolicyPayloadTemplate, communicationPolicy.messageFormat || "JSON");
            }
            else {
                extractedPayload = extractDataFromObjectTemplate(JSON.parse(communicationPolicyTemplate), messagingPolicyPayloadTemplate, exports.deviceRegex, exports.extractData);
            }
            let confMessage = JSON.stringify(extractedPayload["payload"][1])
                .replace(exports.paramWithQuotesRegex, (match) => match.slice(1, -1))
                .replace(exports.deviceWithQuotesRegex, (match) => match.slice(1, -1));
            payloadMessage = (0, exports.fillPayloadTemplateValues)(confMessage, data, {}, { isSecureMessage: device.Item.isSecure }).result;
            if (communicationPolicy.messageFormat === "JSON" || communicationPolicy.messageFormat === "ARRAY") {
                messagingPolicyPayloadTemplate[extractedPayload["payload"][0]] = JSON.parse(payloadMessage);
            }
            Object.keys(extractedCommunicationPolicyData).forEach((i) => {
                communicationPolicyData[i] = extractedCommunicationPolicyData[i][1];
            });
            payloadMessage = (0, exports.fillPayloadTemplateValues)(JSON.stringify(messagingPolicyPayloadTemplate)
                .replace(exports.paramWithQuotesRegex, (match) => match.slice(1, -1))
                .replace(exports.deviceWithQuotesRegex, (match) => match.slice(1, -1)), communicationPolicyData, {}, { isSecureMessage: device.Item.isSecure }).result;
        }
        else {
            //! Should process the @ variables.
            payloadMessage = messagingPolicy.confPayloadFormat;
        }
        if (device.ConnectionPolicy.connectionType === "WEBSOCKET" && global.wssDict[device.ConnectionPolicy.connectionString]) {
            global.wssDict[device.ConnectionPolicy.connectionString].clients.forEach((ws) => {
                if (ws.deviceName === device.ConnectionPolicy.connectionString) {
                    //! This should work with present logic later change it depending on new websocket logic.
                    serverLogger_1.serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
                    if (device?.ConnectionPolicy?.connectionString)
                        (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).info(`Message sent from server to ${device.id}: ${payloadMessage}`);
                    ws.send(payloadMessage); //! Change this to the websocket function being used in the handleWebsocket later.
                }
            });
        }
        if (messagingPolicy.retain) {
            confTransaction = await (0, exports.createTransaction)(action.id, (0, exports.fillPayloadTemplateValues)(messagingPolicy.topic, data).result, payloadMessage ? JSON.parse(payloadMessage) : {}, messagingPolicy.id, components.filter((e) => e).map((e) => e.id), device.id, messagingPolicy.QOS || 1, session, globalSession, true);
        }
    }
    else if (communicationPolicy.defaultConfMessage) {
        // Default message if no payload is there to send.
        payloadMessage = (0, exports.fillPayloadTemplateValues)(communicationPolicy.defaultConfMessage, data, {}, { isSecureMessage: device.Item.isSecure }).result;
        if (device.ConnectionPolicy.connectionType === "WEBSOCKET" && global.wssDict[device.ConnectionPolicy.connectionString]) {
            global.wssDict[device.ConnectionPolicy.connectionString].clients.forEach((ws) => {
                if (ws.deviceName === device.ConnectionPolicy.connectionString) {
                    //! This should work with present logic later change it depending on new websocket logic.
                    serverLogger_1.serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
                    if (device?.ConnectionPolicy?.connectionString)
                        (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy.connectionString).info(`Message sent from server to ${device.id}: ${payloadMessage}`);
                    ws.send(payloadMessage);
                }
            });
        }
        if (messagingPolicy.retain) {
            confTransaction = await (0, exports.createTransaction)(action.id, (0, exports.fillPayloadTemplateValues)(messagingPolicy.topic, data).result, payloadMessage ? JSON.parse(payloadMessage) : {}, messagingPolicy.id, components.filter((e) => e).map((e) => e.id), device.id, messagingPolicy.QOS || 1, session, globalSession, true);
        }
    }
    return confTransaction;
}
function fetchFromTemplate(format, data, regex) {
    let searchedData = null;
    format = format.replace(regex, (matched) => {
        let requestedValue = undefined;
        matched
            .trim()
            .slice(2, -1)
            .split(".")
            .forEach((e, i) => {
            if (i === 0) {
                requestedValue = data[e];
            }
            else {
                requestedValue = requestedValue[e];
            }
            if (!requestedValue && requestedValue !== 0) {
                requestedValue = "null";
                return false;
            }
        });
        searchedData = requestedValue;
        if (typeof requestedValue === "string")
            requestedValue = `"${requestedValue}"`;
        return requestedValue;
    });
    return { searchedData, format };
}
function convertMessage(msg, messageFormat) {
    if (messageFormat === "JSON") {
        return JSON.parse(msg);
    }
    else if (messageFormat === "ARRAY") {
        return JSON.parse(msg);
    }
    else {
        throw new Error("Invalid Message Structure! Change message structure of this device's Communication Policy.");
    }
}
function processSpreadOfPayload(messageStructure, message, messageFormat = "JSON") {
    try {
        // Search for the pattern in the input string
        const subString = '..."@{payload}"';
        const match = messageStructure.split(subString);
        let structureOpen;
        let structureClose;
        let result;
        let extractedData = {};
        if (messageFormat === "JSON") {
            structureOpen = "{";
            structureClose = "}";
        }
        else if (messageFormat === "ARRAY") {
            structureOpen = "[";
            structureClose = "]";
        }
        else {
            throw Error("");
        }
        // Left nearest substring
        let firstHalf = match[0].trim();
        // Right nearest substring
        let lastHalf = match[1].trim();
        let index = messageStructure.indexOf(subString);
        if (index === 1) {
            lastHalf = structureOpen + lastHalf.slice(1);
            firstHalf = "";
        }
        else if (index === messageStructure.length - subString.length - 1) {
            firstHalf = firstHalf.slice(0, -1) + structureClose;
            lastHalf = "";
        }
        else {
            firstHalf = firstHalf.slice(0, -1) + structureClose;
            lastHalf = structureOpen + lastHalf.slice(1);
        }
        let key;
        if (messageFormat === "JSON") {
            result = {};
            firstHalf = (firstHalf ? JSON.parse(firstHalf) : {});
            lastHalf = (lastHalf ? JSON.parse(lastHalf) : {});
            for (let i in message) {
                key = null;
                if (firstHalf[i]) {
                    if (typeof firstHalf[i] === "string") {
                        key = firstHalf[i].match(/\@\{([^}]+)\}/g);
                        if (key && key[0]) {
                            extractedData[key[0].slice(2, -1)] = [i, message[i]];
                        }
                    }
                }
                else if (lastHalf[i]) {
                    if (typeof lastHalf[i] === "string") {
                        key = lastHalf[i].match(/\@\{([^}]+)\}/g);
                        if (key && key[0]) {
                            extractedData[key[0].slice(2, -1)] = [i, message[i]];
                        }
                    }
                }
                else {
                    result[i] = message[i];
                }
            }
        }
        else if (messageFormat === "ARRAY") {
            result = [];
            firstHalf = (firstHalf ? JSON.parse(firstHalf) : []);
            lastHalf = (lastHalf ? JSON.parse(lastHalf) : []);
            for (let i = 0; i < firstHalf.length; ++i) {
                if (typeof firstHalf[i] === "string") {
                    key = firstHalf[i].match(/\@\{([^}]+)\}/g);
                    if (key && key[0]) {
                        extractedData[key[0].slice(2, -1)] = [i, message[i]];
                    }
                }
            }
            for (let i = firstHalf.length; i < message.length - lastHalf.length; ++i) {
                result.push(message[i]);
            }
            for (let i = message.length - lastHalf.length; i < message.length; ++i) {
                if (typeof lastHalf[i] === "string") {
                    key = lastHalf[i - message.length + lastHalf.length].match(/\@\{([^}]+)\}/g);
                    if (key && key[0]) {
                        extractedData[key[0].slice(2, -1)] = [i, message[i]];
                    }
                }
            }
        }
        else {
            throw Error();
        }
        extractedData["payload"] = ["payload", result];
        return extractedData;
    }
    catch (err) {
        throw new Error("Error occured while processing ...${payload}. Check your communication policy payload implementation.");
    }
}
exports.processSpreadOfPayload = processSpreadOfPayload;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2FjdGlvbi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFtQkEsMEVBQXdGO0FBQ3hGLG1EQUE4RjtBQUM5RixxREF3QmdDO0FBQ2hDLDBFQU0rQztBQUUvQyxvREFBNEI7QUFFNUIsMkNBQStDO0FBQy9DLDJDQUErQztBQUMvQyxxREFBeUQ7QUFDekQsd0VBQXNGO0FBQ3RGLDZFQUFrRTtBQUNsRSw4REFBbUU7QUFDbkUsaURBQTZDO0FBRTdDLGtGQUF1RjtBQXVEMUUsUUFBQSxVQUFVLEdBQUcsZ0JBQWdCLENBQUM7QUFDOUIsUUFBQSxXQUFXLEdBQUcsZ0JBQWdCLENBQUM7QUFDL0IsUUFBQSxvQkFBb0IsR0FBRyxtQkFBbUIsQ0FBQztBQUMzQyxRQUFBLHFCQUFxQixHQUFHLGtCQUFrQixDQUFDO0FBRXhEOzs7Ozs7Ozs7Ozs7O0dBYUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3hDLElBQXlCLEVBQ3pCLElBR0M7SUFFRCxJQUFJLENBQUM7UUFDSixJQUFJLElBQUksQ0FBQyxNQUFNLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxNQUFNLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLGVBQWUsSUFBSSxJQUFJLENBQUMsV0FBVyxDQUFDLEVBQUUsQ0FBQztZQUN6RixNQUFNLEVBQUUsa0JBQWtCLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxTQUFTLEVBQUUsR0FBRyxNQUFNLHlCQUF5QixDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3hHLElBQUksSUFBSSxFQUFFLENBQUM7Z0JBQ1YsSUFBSSxTQUFTLEdBQUcsTUFBTSxJQUFBLGtDQUF3QixFQUFDLE9BQU8sRUFBRSxJQUFJLENBQUMsQ0FBQztnQkFDOUQsSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDO29CQUNoQiwyQkFBWSxDQUFDLEtBQUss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