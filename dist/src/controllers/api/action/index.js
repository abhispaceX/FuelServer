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
exports.processSpreadOfPayload = exports.processSearchableData = exports.extractData = exports.extractDataFromObjectTemplate = exports.fillPayloadTemplateValues = exports.bracketMatchingAlgorithm = exports.extractNestedStrings = exports.handleQueryValue = exports.findActiveSessionsAndActions = exports.processPublishData = exports.processSubscribeData = exports.createTransaction = exports.retrieveActionContextData = exports.isValidParam = exports.isValidMessage = exports.handleMultipleActionRouting = exports.handleActionRouting = exports.deviceWithQuotesRegex = exports.paramWithQuotesRegex = exports.deviceRegex = exports.paramRegex = void 0;
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const wavefuel_utils_1 = require("wavefuel-utils");
const services_1 = require("../../../data/services");
const crypto_1 = __importDefault(require("crypto"));
const qs = __importStar(require("qs"));
const ctrl_http_1 = require("./ctrl-http");
const ctrl_mqtt_1 = require("./ctrl-mqtt");
const ctrl_websocket_1 = require("./ctrl-websocket");
const mw_auth_1 = require("../../../middleware/authentication/mw-auth");
const route_validations_1 = require("../../../middleware/route-validations");
const ctrl_iot_thing_1 = require("../../mqtt/ctrl-iot-thing");
const deviceLogger_1 = require("../../../middleware/logger/deviceLogger");
const errorHandler_1 = require("../../../middleware/errors/errorHandler");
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
                    throw new errorHandler_1.ServerError("Authentication Failed, you are not authorized to create an Action for this topic. You do not have permissions to control some of these devices.", errorHandler_1.ErrorCodes.AUTHENTICATION_FAILED);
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
                serverLogger_1.serverLogger.info(`Action Successfully Generated: ${action.id}`, {
                    documentId: action.id,
                    operation: "CREATE",
                    documentType: "ACTION",
                    ref: {
                        id: action.id,
                        isAutomated: action.isAutomated,
                        isUserGenerated: action.isUserGenerated,
                        actionType: action.actionType,
                        accountId: action.accountId,
                        deviceIds: deviceIds,
                    },
                });
                const publishResponses = devices.map(async (device) => {
                    try {
                        if (device) {
                            const actionSpecs = actionContext.filter((e) => e.deviceIds.includes(device.id));
                            if (actionSpecs.length > 0) {
                                const protocolHandler = actionSpecs.map(async (e, i) => {
                                    try {
                                        let publishResponse;
                                        if (e && e.protocol === "mqtt") {
                                            publishResponse = await (0, ctrl_mqtt_1.handleMQTTAction)(device, e, action);
                                        }
                                        if (e && e.protocol === "websocket") {
                                            publishResponse = await (0, ctrl_websocket_1.handleWEBSOCKETAction)(device, e, action);
                                        }
                                        if (e && e.protocol === "http") {
                                            publishResponse = await (0, ctrl_http_1.handleHTTPAction)(device, e, action);
                                        }
                                        if (e && e.protocol === "zigbee") {
                                            publishResponse = await (0, ctrl_mqtt_1.handleMQTTAction)(device, e, action);
                                        }
                                        if (e && e.protocol === "blemesh") {
                                            publishResponse = await (0, ctrl_mqtt_1.handleMQTTAction)(device, e, action);
                                        }
                                        if (e && e.protocol === "xmpp") {
                                            publishResponse = await (0, ctrl_mqtt_1.handleMQTTAction)(device, e, action);
                                        }
                                        if (e && e.protocol === "amqp") {
                                            publishResponse = await (0, ctrl_mqtt_1.handleMQTTAction)(device, e, action);
                                        }
                                        if (e && e.protocol === "coap") {
                                            publishResponse = await (0, ctrl_mqtt_1.handleMQTTAction)(device, e, action);
                                        }
                                        const updatedAction = await (0, services_1.srvcActionUpdate)({ where: { id: action.id }, data: { isValid: true } });
                                        (0, deviceLogger_1.getDeviceLogger)(device)?.message(`Subscribed Message: ${JSON.stringify(e.payload)}`, {
                                            operation: "SUBSCRIBE",
                                            ref: {
                                                enrich: true,
                                                payload: e.payload,
                                                topic: e.topic,
                                                protocol: e.protocol,
                                                actionType: e.actionType,
                                            },
                                        });
                                        return publishResponse;
                                    }
                                    catch (err) {
                                        let error = new errorHandler_1.ServerError(`Could not Process Publish Message for this device: ${device.id}`, errorHandler_1.ErrorCodes.FAILED_TO_PUBLISH, { message: `Could not Process Publish Message for this device: ${device.id}` }, err);
                                        (0, deviceLogger_1.getDeviceLogger)(device)?.error(`Server tried to Publish message but failed`, {
                                            operation: "SUBSCRIBE",
                                            ref: {
                                                enrich: true,
                                                isValid: false,
                                                payload: e.payload,
                                                topic: e.topic,
                                                protocol: e.protocol,
                                                actionType: e.actionType,
                                            },
                                        });
                                        (0, errorHandler_1.handleError)({ err: error, shouldThrow: true });
                                    }
                                });
                                return (await Promise.allSettled(protocolHandler)).map((protocolHandler) => {
                                    if (protocolHandler.status === "rejected" && protocolHandler.reason) {
                                        protocolHandler.reason = { message: protocolHandler.reason.message, stack: protocolHandler.reason.stack };
                                    }
                                    return protocolHandler;
                                });
                            }
                        }
                        throw new errorHandler_1.ServerError("Invalid Device Id, Could not Process Publish Message.", errorHandler_1.ErrorCodes.FAILED_TO_PUBLISH);
                    }
                    catch (err) {
                        (0, errorHandler_1.handleError)({ err, shouldThrow: true });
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
                communicationPolicyId: device?.Item?.communicationPolicyId,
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
                        throw new errorHandler_1.ServerError(`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${parameter.type}.\nParameter Value: ${JSON.stringify(parameter.value)}.`, errorHandler_1.ErrorCodes.BAD_REQUEST);
                    }
                }
            }
            return { messagingPolicy: messagingPolicy, payload: message.payload, parameters: parameters, status: true };
        }
        else {
            throw new errorHandler_1.ServerError(`No messaging policy was found for Topic Name: ${message.topic} and Device: ${device.id}. Check either your topic name or your device connection policy's communicationPolicy.`, errorHandler_1.ErrorCodes.DOCUMENT_NOT_FOUND);
        }
    }
    catch (err) {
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
        serverLogger_1.serverLogger.info("Retrieved Action Context Data", { operation: "ACTION_CONTEXT" });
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
                DeviceSessions: {
                    connect: sessionIds,
                },
                isConfirmation: isConfirmation || false,
            },
        });
        serverLogger_1.serverLogger.info(`Transaction Successfully Generated: ${transaction.id}`, {
            documentId: transaction.id,
            operation: "CREATE",
            documentType: "TRANSACTION",
            ref: {
                isConfirmation: transaction.isConfirmation,
                topic: transaction.topic,
                qos: transaction.QOS,
            },
        });
        return transaction;
    }
    catch (err) {
        throw err;
    }
};
exports.createTransaction = createTransaction;
const processSubscribeData = async (device, action, actionSpec, messagingPolicy, vendor, vendorAuthToken) => {
    if (!messagingPolicy) {
        throw new errorHandler_1.ServerError("Invalid Messaging Policy, Could not process Payload appropriately.", errorHandler_1.ErrorCodes.DOCUMENT_NOT_FOUND);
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
    const communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(device.Item.communicationPolicyId));
    const connectionPolicy = await (0, services_1.srvcConnectionPolicyReadById)(device.ConnectionPolicy?.id);
    const certificate = await (0, services_1.srvcCertificateReadById)(connectionPolicy?.Certificate?.id);
    const data = {
        // Data to be used for replacing values in the payload template
        device: device,
        connectionPolicy: connectionPolicy,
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
        accessToken: certificate?.accessToken,
        connectionType: connectionPolicy?.connectionType,
        publicKey: certificate?.publicKey?.replace(/\n/g, "\\n"),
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
        vendor: {
            clientId: vendorAuthToken?.clientId,
            clientSecret: vendorAuthToken?.clientSecret,
            authorizationUrl: vendorAuthToken?.authorizationUrl,
            redirectUri: vendorAuthToken?.redirectUri,
            tokenUrl: vendorAuthToken?.tokenUrl,
            apiToken: vendorAuthToken?.apiToken,
            accessToken: vendorAuthToken?.accessToken,
            refreshToken: vendorAuthToken?.refreshToken,
        },
        generator: {
            ISOtimestamp: new Date().toISOString(),
            timestamp: Date.now(),
            md5: (string) => {
                if (typeof string !== "string")
                    return null;
                else
                    return crypto_1.default.createHash("md5").update(string).digest("hex").toString();
            },
            base64: (string) => {
                return Buffer.from(string).toString("base64");
            },
            sha256: (string) => {
                if (typeof string !== "string")
                    return null;
                else
                    return crypto_1.default.createHash("sha256").update(string).digest("hex");
            },
            sha256Hmac: (string, secret) => {
                if (typeof string !== "string" || typeof secret !== "string")
                    return null;
                else
                    return crypto_1.default.createHmac("sha256", secret).update(string, "utf8").digest("hex");
            },
            decodeURIComponent: (string) => {
                if (typeof string !== "string")
                    return null;
                else
                    return decodeURIComponent(string);
            },
            rsaEncrypt: wavefuel_utils_1.crypto.rsaPublicEncrypt,
            rsaDecrypt: wavefuel_utils_1.crypto.rsaPrivateDecrypt,
        },
        operation: {
            ...wavefuel_utils_1.math,
            ...wavefuel_utils_1.string.string,
            ...wavefuel_utils_1.array,
            return1: (...args) => {
                return 1;
            },
            concat: (concatKey, ...args) => {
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
                    .join(concatKey);
            },
            removeQuotes: (string) => {
                return string;
            },
            addQuotes: (string) => {
                return `\"${string}\"`;
            },
            getCertificate: (certificateType, fileType) => {
                if (certificateType === "ca") {
                    if (fileType === "string")
                        return process.env.CACERT;
                    else if (fileType === "file")
                        return `${device.id}/${fileType}/caCertificate.pem`;
                }
                if (certificateType === "client") {
                    if (fileType === "string")
                        return certificate?.certificatePEM;
                    else if (fileType === "file")
                        return `${device.id}/${fileType}/clientCertificate.pem.crt`;
                }
                if (certificateType === "private") {
                    if (fileType === "string")
                        return certificate?.privateKey;
                    else if (fileType === "file")
                        return `${device.id}/${fileType}/privateKey.pem.key`;
                }
                if (certificateType === "public") {
                    if (fileType === "string")
                        return certificate?.publicKey;
                    else if (fileType === "file")
                        return `${device.id}/${fileType}/publicKey.pem.key`;
                }
            },
            queryParse: (query) => {
                return qs.parse(query);
            },
            queryStringify: (query) => {
                return qs.stringify(query);
            },
            jsonStringify: (object) => {
                return JSON.stringify(object);
            },
            jsonParse: (string) => {
                return JSON.parse(string);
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
        (0, deviceLogger_1.getDeviceLogger)(device)?.message("Receiving Message for MessagingPolicy: " + modMessagingPolicy.id, {
            operation: "SUBSCRIBE",
            ref: {
                enrich: false,
                isConfirmation: transaction?.isConfirmation,
                payloadFormat: modMessagingPolicy.payloadFormat,
                topic: modMessagingPolicy.topic,
                commandType: modMessagingPolicy.commandType,
                policyType: modMessagingPolicy.policyType,
            },
        });
        let { result, modifiedValues, parameters } = (0, exports.fillPayloadTemplateValues)(modMessagingPolicy.payloadFormat, data, actionSpec.payload, {
            isSecureMessage: device.Item.isSecure,
        }); // Filling the payload data.
        (0, deviceLogger_1.getDeviceLogger)(device)?.message("Enriched Message: " + result, {
            operation: "SUBSCRIBE",
            ref: {
                enrich: true,
                isConfirmation: transaction?.isConfirmation,
                payload: result,
                topic: modMessagingPolicy.topic,
                commandType: modMessagingPolicy.commandType,
                policyType: modMessagingPolicy.policyType,
            },
        });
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
            if (device.ConnectionPolicy?.connectionString)
                (0, deviceLogger_1.getDeviceLogger)(device)?.error("Invalid Message Structure! Change message structure of this device's communication policy.");
            throw new errorHandler_1.ServerError("Invalid Message Structure! Change message structure of this device's communication policy.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
                    DeviceSessions: {
                        connect: sessionIds,
                    },
                },
                where: {
                    id: transaction.id,
                },
            }).catch((err) => {
                let deviceLogger = (0, deviceLogger_1.getDeviceLogger)(device);
                (0, errorHandler_1.handleError)({ err, shouldLog: true, deviceLogger });
            });
        }
    }
    if (modMessagingPolicy.confPayloadFormat && communicationPolicy.confMessageStructure !== "@{payload}") {
        (0, deviceLogger_1.getDeviceLogger)(device)?.message("Receiving Message for MessagingPolicy: " + modMessagingPolicy.id, {
            operation: "SUBSCRIBE",
            ref: {
                enrich: false,
                isConfirmation: transaction?.isConfirmation,
                confPayloadFormat: modMessagingPolicy.confPayloadFormat,
                topic: modMessagingPolicy.topic,
                commandType: modMessagingPolicy.commandType,
                policyType: modMessagingPolicy.policyType,
            },
        });
        let { result, modifiedValues } = (0, exports.fillPayloadTemplateValues)(modMessagingPolicy.confPayloadFormat, data, actionSpec.payload, {
            isSecureMessage: false,
        }); // Filling the payload data.
        (0, deviceLogger_1.getDeviceLogger)(device)?.message("Enriched Message: " + result, {
            operation: "SUBSCRIBE",
            ref: {
                enrich: true,
                isConfirmation: transaction?.isConfirmation,
                payload: result,
                topic: modMessagingPolicy.topic,
                commandType: modMessagingPolicy.commandType,
                policyType: modMessagingPolicy.policyType,
            },
        });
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
            throw new errorHandler_1.ServerError("Connection Policy is not available for device: " + device.id, errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        }
        const connectionPolicy = await (0, services_1.srvcConnectionPolicyReadById)(device.ConnectionPolicy.id);
        const certificate = await (0, services_1.srvcCertificateReadById)(connectionPolicy?.Certificate?.id);
        const communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(device.Item.communicationPolicyId));
        if (!communicationPolicy) {
            throw new errorHandler_1.ServerError("Communication Policy not found!", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        }
        if (typeof msg === "string") {
            serverLogger_1.serverLogger.info(`Message Received to Server: ${msg}`, {
                operation: "SUBSCRIBE",
                ref: {
                    enrich: false,
                    deviceId: device.id,
                    communicationPolicyId: communicationPolicy.id,
                    messagingPolicyId: modMessagingPolicy?.id,
                    commandType: modMessagingPolicy?.commandType,
                    connectionType: connectionPolicy?.connectionType,
                },
                context: {
                    itemId: device.itemId,
                    foreignId: device.foreignId,
                },
            });
            if (!communicationPolicy.messageFormat) {
                throw new errorHandler_1.ServerError("No Communication policy message format found!", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
            }
            message = convertMessage(msg, communicationPolicy.messageFormat);
        }
        else {
            message = msg;
            serverLogger_1.serverLogger.info(`Message Received to Server: ${JSON.stringify(msg)}`, {
                operation: "SUBSCRIBE",
                ref: {
                    enrich: false,
                    deviceId: device.id,
                    communicationPolicyId: communicationPolicy.id,
                    messagingPolicyId: modMessagingPolicy?.id,
                    commandType: modMessagingPolicy?.commandType,
                    connectionType: connectionPolicy?.connectionType,
                },
                context: {
                    itemId: device.itemId,
                    foreignId: device.foreignId,
                },
            });
        }
        let messageStructure = communicationPolicy.messageStructure &&
            (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && messagingPolicy?.isTopicUnique))
            ? communicationPolicy.messageStructure
            : "";
        messageStructure =
            communicationPolicy.payloadCentricMessageStructure &&
                (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !messagingPolicy?.isTopicUnique))
                ? communicationPolicy.payloadCentricMessageStructure
                : messageStructure;
        let communicationPolicyTemplate = messageStructure.replace(exports.paramRegex, (match) => `"${match}"`).replace(exports.deviceRegex, (match) => `"${match}"`);
        if (communicationPolicyTemplate.includes('..."@{payload}"')) {
            extractedCommunicationPolicyData = processSpreadOfPayload(communicationPolicyTemplate, message, communicationPolicy.messageFormat || "JSON");
        }
        else {
            extractedCommunicationPolicyData = extractDataFromObjectTemplate(JSON.parse(communicationPolicyTemplate), message, exports.deviceRegex, exports.extractData);
        }
        let globalSession = await (0, services_1.srvcDeviceSessionReadFirst)({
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
        if (extractedCommunicationPolicyData["transactionId"] &&
            extractedCommunicationPolicyData["transactionId"][1] &&
            (0, route_validations_1.isMongoId)(extractedCommunicationPolicyData["transactionId"][1])) {
            commPolTransaction = await (0, services_1.srvcTransactionReadById)(extractedCommunicationPolicyData["transactionId"][1]);
            if (commPolTransaction?.actionId) {
                action = await (0, services_1.srvcActionReadById)(commPolTransaction.actionId);
                if (action) {
                    session = await (0, services_1.srvcDeviceSessionReadFirst)({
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
        (0, deviceLogger_1.getDeviceLogger)(device)?.message(`Device Published a Message to Server: ${JSON.stringify(message)}`, {
            operation: "PUBLISH",
            ref: {
                enrich: false,
                payload: message,
                raw: JSON.stringify(msg),
                isConfirmation: transaction?.isConfirmation,
                confPayloadFormat: modMessagingPolicy?.confPayloadFormat,
                topic: modMessagingPolicy?.topic,
                commandType: modMessagingPolicy?.commandType,
                policyType: modMessagingPolicy?.policyType,
            },
        });
        serverLogger_1.serverLogger.info(`"Receiving Message from Device ${device.id}: ${JSON.stringify(message)}`, {
            operation: "SUBSCRIBE",
            ref: { enrich: false, isConfirmation: transaction?.isConfirmation, payload: message, session: null },
            context: {
                payload: message,
                deviceId: device.id,
                communicationPolicyId: communicationPolicy.id,
                messagingPolicyId: modMessagingPolicy?.id,
                commandType: modMessagingPolicy?.commandType,
                connectionType: connectionPolicy?.connectionType,
                itemId: device.itemId,
                deviceForeignId: device.foreignId,
            },
        });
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
            serverLogger_1.serverLogger.info(`Processing Subscribed Message from ${device.id} for ${topic}`, {
                operation: "SUBSCRIBE",
                ref: { payload, enrich: false, topic },
            });
            let payloadTemplateObject = JSON.parse(modMessagingPolicy.payloadFormat.replace(exports.paramRegex, (match) => `"${match}"`).replace(exports.deviceRegex, (match) => `"${match}"`));
            // Extract data from the payload object sent in messaging policy
            let extractedParameterData = extractDataFromObjectTemplate(payloadTemplateObject, payload, exports.paramRegex, exports.extractData);
            modMessagingPolicy.Parameters.filter((e) => e || e === false).forEach((parameter) => {
                if (extractedParameterData[parameter.name] && (0, exports.isValidParam)(parameter, extractedParameterData[parameter.name][1])) {
                    dataToStoreInDevice[extractedParameterData[parameter.name][0]] = extractedParameterData[parameter.name][1];
                }
            });
            let item = await (0, services_1.srvcItemReadById)(device.itemId);
            let itemConfig;
            if (item && item.ItemConfiguration) {
                itemConfig = await (0, services_1.srvcItemConfigurationReadById)(item.ItemConfiguration.id);
            }
            const data = {
                // Data to be used for replacing values in the payload template
                device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata },
                connectionPolicy: connectionPolicy,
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
                        if (typeof string !== "string")
                            return null;
                        else
                            return crypto_1.default.createHash("md5").update(string).digest("hex").toString();
                    },
                    base64: (string) => {
                        return Buffer.from(string).toString("base64");
                    },
                    sha256: (string) => {
                        if (typeof string !== "string")
                            return null;
                        else
                            return crypto_1.default.createHash("sha256").update(string).digest("hex");
                    },
                    sha256Hmac: (string, secret) => {
                        if (typeof string !== "string" || typeof secret !== "string")
                            return null;
                        else
                            return crypto_1.default.createHmac("sha256", secret).update(string, "utf8").digest("hex");
                    },
                    decodeURIComponent: (string) => {
                        if (typeof string !== "string")
                            return null;
                        else
                            return decodeURIComponent(string);
                    },
                    rsaEncrypt: wavefuel_utils_1.crypto.rsaPublicEncrypt,
                    rsaDecrypt: wavefuel_utils_1.crypto.rsaPrivateDecrypt,
                },
                operation: {
                    ...wavefuel_utils_1.math,
                    ...wavefuel_utils_1.string.string,
                    ...wavefuel_utils_1.array,
                    return1: (...args) => {
                        return 1;
                    },
                    concat: (concatKey, ...args) => {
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
                            .join(concatKey);
                    },
                    removeQuotes: (string) => {
                        return string;
                    },
                    addQuotes: (string) => {
                        return `\"${string}\"`;
                    },
                    getCertificate: (certificateType, fileType) => {
                        if (certificateType === "ca") {
                            if (fileType === "string")
                                return process.env.CACERT;
                            else if (fileType === "file")
                                return `${device.id}/${fileType}/caCertificate.pem`;
                        }
                        if (certificateType === "client") {
                            if (fileType === "string")
                                return certificate?.certificatePEM;
                            else if (fileType === "file")
                                return `${device.id}/${fileType}/clientCertificate.pem.crt`;
                        }
                        if (certificateType === "private") {
                            if (fileType === "string")
                                return certificate?.privateKey;
                            else if (fileType === "file")
                                return `${device.id}/${fileType}/privateKey.pem.key`;
                        }
                        if (certificateType === "public") {
                            if (fileType === "string")
                                return certificate?.publicKey;
                            else if (fileType === "file")
                                return `${device.id}/${fileType}/publicKey.pem.key`;
                        }
                    },
                    queryParse: (query) => {
                        return qs.parse(query);
                    },
                    queryStringify: (query) => {
                        return qs.stringify(query);
                    },
                    jsonStringify: (object) => {
                        return JSON.stringify(object);
                    },
                    jsonParse: (string) => {
                        return JSON.parse(string);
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
                serverLogger_1.serverLogger.info(`Could not find an associated Action for this paylod, Creating a new Action for ${device.id}`, {
                    operation: "CREATE",
                    documentType: "ACTION",
                    context: { payload },
                });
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
            let payloadTopic = (0, exports.fillPayloadTemplateValues)(modMessagingPolicy.topic, data).result;
            if (modMessagingPolicy.retain) {
                transaction = await (0, exports.createTransaction)(action.id, payloadTopic, message, modMessagingPolicy.id, components.filter((e) => e).map((e) => e.id), device.id, modMessagingPolicy.QOS || 1, session, globalSession);
            }
            serverLogger_1.serverLogger.info(`Enriched Payload: ${JSON.stringify(message)}`, {
                operation: "SUBSCRIBE",
                ref: { enrich: true, isValid: true, payload: message },
                context: {
                    payload: message,
                    actionId: action.id,
                    topic: payloadTopic,
                    commandType: modMessagingPolicy?.commandType,
                    connectionType: connectionPolicy?.connectionType,
                },
            });
            (0, deviceLogger_1.getDeviceLogger)(device)?.message(`Enriched Payload: ${JSON.stringify(message)}`, {
                operation: "PUBLISH",
                ref: { enrich: true, isValid: true, payload: message },
                context: {
                    payload: message,
                    raw: msg,
                    actionId: action.id,
                    topic: payloadTopic,
                    commandType: modMessagingPolicy?.commandType,
                    connectionType: connectionPolicy?.connectionType,
                },
            });
            if (!extractedCommunicationPolicyData["transactionId"]) {
                extractedCommunicationPolicyData["transactionId"] = ["transactionId", transaction?.id || Date.now()];
            }
            confTransaction = await processPublishConfirmation(modMessagingPolicy, communicationPolicy, data, dataToStoreInDevice, extractedCommunicationPolicyData, action, device, components, session, globalSession);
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
                }).then(() => {
                    (0, deviceLogger_1.getDeviceLogger)(device)?.state(`Device State Updated due to ${action?.commandType} Action: ${action.id}, confirmation transaction stored successfully.`, {
                        operation: "STATE_CHANGE",
                        ref: {
                            transactionId: confTransaction?.id,
                            payload: confTransaction?.payload,
                            qos: confTransaction?.QOS,
                            actionId: confTransaction?.actionId,
                            isConfirmation: confTransaction?.isConfirmation,
                        },
                        context: {
                            state: deviceState,
                            actionId: action.id,
                            topic: payloadTopic,
                            commandType: action?.commandType,
                            connectionType: action?.connectionType,
                        },
                    });
                });
            }
        }
        else {
            const data = {
                // Data to be used for replacing values in the payload template
                device: device,
                connectionPolicy: connectionPolicy,
                deviceId: device.id,
                operation: {
                    removeQuotes: (string) => {
                        return string;
                    },
                },
            };
            let payloadTopic = (0, exports.fillPayloadTemplateValues)(topic || "UndefinedTopic", data).result;
            transaction = await (0, exports.createTransaction)(action?.id, payloadTopic, message, modMessagingPolicy?.id, components.filter((e) => e).map((e) => e.id), device.id, modMessagingPolicy?.QOS || 1, session, globalSession);
            (0, deviceLogger_1.getDeviceLogger)(device)?.message(`Unexpected Message, Could not identify a messaging policy for this Payload: ${JSON.stringify(message)}`, {
                operation: "PUBLISH",
                ref: { enrich: true, isValid: false, payload: message },
                context: {
                    raw: JSON.stringify(msg),
                    actionId: action?.id,
                    topic: payloadTopic,
                    commandType: modMessagingPolicy?.commandType,
                    connectionType: connectionPolicy?.connectionType,
                },
            });
        }
        return { action, device, transaction, confTransaction, session, globalSession };
    }
    catch (err) {
        let deviceLogger = (0, deviceLogger_1.getDeviceLogger)(device);
        (0, errorHandler_1.handleError)({ err, shouldThrow: false, deviceLogger });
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
        serverLogger_1.serverLogger.info(`Action Successfully Generated: ${action.id}`, {
            documentId: action.id,
            operation: "CREATE",
            documentType: "ACTION",
            ref: {
                id: action.id,
                isAutomated: action.isAutomated,
                isUserGenerated: action.isUserGenerated,
                actionType: action.actionType,
                accountId: action.accountId,
                deviceIds: [device.id],
            },
        });
    }
    await (0, services_1.srvcDeviceSessionUpdateMany)({
        data: {
            isActive: false,
        },
        where: {
            isActive: true,
            deviceSessionConfigId: sessionConfig.id,
            deviceId: device.id,
            uniqueKey: {
                equals: {
                    value: !uniqueKey && uniqueKey !== 0 ? null : uniqueKey,
                },
            },
        },
    });
    serverLogger_1.serverLogger.info(`Updated Previous Session to Inactive based on Action: ${action?.id}`, {
        operation: "UPDATE",
        documentType: "DEVICE_SESSION",
        ref: { actionId: action?.id, uniqueKey: uniqueKey, sessionConfigId: sessionConfig.id },
    });
    session = await (0, services_1.srvcDeviceSessionCreate)({
        data: {
            deviceSessionConfigId: sessionConfig.id,
            deviceId: device.id,
            activeActionId: action.id,
            isActive: true,
            uniqueKey: {
                value: uniqueKey,
            },
            sessionType: messagingPolicy.policyType,
        },
    });
    serverLogger_1.serverLogger.info(`Starting Session based on Action: ${action?.id}`, {
        operation: "CREATE",
        documentType: "DEVICE_SESSION",
        documentId: session.id,
        ref: { actionId: action?.id, uniqueKey: uniqueKey, sessionConfigId: sessionConfig.id },
    });
    return { action, session };
}
async function handleStopSession(action, device, sessionConfig, uniqueKey) {
    let session = null;
    session = await (0, services_1.srvcDeviceSessionReadFirst)({
        where: {
            deviceId: device.id,
            deviceSessionConfigId: sessionConfig.id,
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
            await (0, services_1.srvcDeviceSessionUpdate)({
                //! After implementation, check if you can directly update insead of finding and updating seperately
                data: {
                    isActive: false,
                },
                where: {
                    id: session.id,
                },
            });
            serverLogger_1.serverLogger.info(`Updated Previous Session to Inactive based on Action: ${action?.id}`, {
                operation: "UPDATE",
                documentType: "DEVICE_SESSION",
                documentId: session.id,
                ref: { actionId: action?.id, uniqueKey: uniqueKey, sessionConfigId: sessionConfig.id },
            });
            let sessions = await (0, services_1.srvcDeviceSessionReadMany)({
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
                serverLogger_1.serverLogger.info(`Updated Previous Action: ${action?.id}`, {
                    operation: "UPDATE",
                    documentType: "ACTION",
                    ref: { actionId: action?.id, uniqueKey: uniqueKey, sessionConfigId: sessionConfig.id },
                });
            }
        }
    }
    return { action, session };
}
async function handleUpdateSession(action, device, sessionConfig, uniqueKey) {
    let session = null;
    session = await (0, services_1.srvcDeviceSessionReadFirst)({
        where: {
            deviceId: device.id,
            deviceSessionConfigId: sessionConfig.id,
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
    serverLogger_1.serverLogger.info(`Retreived Device Session due to Action: ${action?.id}`, {
        operation: "READ",
        documentType: "DEVICE_SESSION",
        ref: { actionId: action?.id, uniqueKey: uniqueKey, sessionConfigId: sessionConfig.id },
    });
    return { action, session };
}
const findActiveSessionsAndActions = async (messagingPolicy, device, uniqueKey = null, components, action) => {
    let session;
    let globalSession;
    let sessionConfig;
    if (messagingPolicy.sessionConfigId) {
        //! Or, change the if condition to if there is a sessionId, then check for sessionConfig.
        // Create a session, create an action, get the unique sessionId from the data and store it in the session.
        sessionConfig = await (0, services_1.srvcDeviceSessionConfigReadFirst)({
            where: {
                id: messagingPolicy.sessionConfigId, //! Either this, or if you are not confident about sessionConfigId value present in messagingpolicy, change this code to search all sessionConfigs that might contain this messaging policy Id
            },
        });
        globalSession = await (0, services_1.srvcDeviceSessionReadFirst)({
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
                DeviceSessionConfig: true,
            },
        });
        const globalSessionConfig = globalSession?.DeviceSessionConfig?.id
            ? await (0, services_1.srvcDeviceSessionConfigReadById)(globalSession?.DeviceSessionConfig?.id)
            : null;
        if (globalSession && Date.now() - (globalSession.updatedAt.valueOf() || 0) > (globalSessionConfig?.timeout || 0) * 1000) {
            (0, services_1.srvcDeviceSessionUpdate)({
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
        else if (sessionConfig.updates.includes(messagingPolicy.id) && (uniqueKey || uniqueKey === 0)) {
            ({ action: action, session: session } = await handleUpdateSession(action, device, sessionConfig, uniqueKey));
        }
        if (session && sessionConfig && Date.now() - (session.updatedAt.valueOf() || 0) > (sessionConfig.timeout || 0) * 1000) {
            (0, services_1.srvcDeviceSessionUpdate)({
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
                throw new errorHandler_1.ServerError("There is no Component found with the query parameters you sent, Check the query parameters being sent!", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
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
exports.bracketMatchingAlgorithm = bracketMatchingAlgorithm;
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
        if (p1.endsWith(".optional()")) {
            p1 = p1.replace(".optional()", "");
        }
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
                        throw new errorHandler_1.ServerError(`Function ${functionName} not found in data object.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
                        throw new errorHandler_1.ServerError(`Function ${functionName} not found in data object.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    }
                }
                else {
                    requestedValue = requestedValue[values[i]];
                }
            }
            if (!requestedValue && requestedValue !== 0 && requestedValue !== false) {
                if (!options.isSecureMessage || match.endsWith(".optional()}")) {
                    return "null";
                }
                throw new errorHandler_1.ServerError(`Didn't find any value for ${match[0] === "$" ? "Parameter" : "Data"} sent as ${match}. Check if the ${match} is valid in ${match[0] === "$" ? "Payload sent" : "data accessible."}`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
                                throw new errorHandler_1.ServerError(`Function ${functionName} not found in data object.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                            }
                        }
                        else {
                            requestedValue = requestedValue[key];
                        }
                    }
                    else {
                        if (!options.isSecureMessage || match.endsWith(".optional()}")) {
                            return "null";
                        }
                        throw new errorHandler_1.ServerError(`Didn't find any value for ${match[0] === "$" ? "Parameter" : "Data"} sent as ${match}. Check if the ${match} is valid in ${match[0] === "$" ? "Payload sent" : "data accessible."}`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
            (typeof requestedValue === "string" &&
                !options.isOnlyPayload &&
                !match.includes("@{operation.removeQuotes(") &&
                !match.includes("@{operation.addQuotes("))) {
            requestedValue = JSON.stringify(requestedValue);
        }
        return requestedValue;
    }
    let matches = extractNestedStrings(inputString);
    matches.push(inputString);
    if (options.isOnlyPayload) {
        matches = ["@{payload}"];
    }
    for (let i = 0; i < matches.length; ++i) {
        let spreadParsedMessage = (0, exports.bracketMatchingAlgorithm)(matches[i]);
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
async function processPublishConfirmation(messagingPolicy, communicationPolicy, data, dataToStoreInDevice, extractedCommunicationPolicyData, action, device, components, session, globalSession) {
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
            payloadMessage = (0, exports.fillPayloadTemplateValues)(confMessage, data, dataToStoreInDevice, { isSecureMessage: device.Item.isSecure }).result;
            if (communicationPolicy.messageFormat === "JSON" || communicationPolicy.messageFormat === "ARRAY") {
                messagingPolicyPayloadTemplate[extractedPayload["payload"][0]] = JSON.parse(payloadMessage);
            }
            Object.keys(extractedCommunicationPolicyData).forEach((i) => {
                communicationPolicyData[i] = extractedCommunicationPolicyData[i][1];
            });
            payloadMessage = (0, exports.fillPayloadTemplateValues)(JSON.stringify(messagingPolicyPayloadTemplate)
                .replace(exports.paramWithQuotesRegex, (match) => match.slice(1, -1))
                .replace(exports.deviceWithQuotesRegex, (match) => match.slice(1, -1)), communicationPolicyData, dataToStoreInDevice, { isSecureMessage: device.Item.isSecure }).result;
        }
        else {
            //! Should process the @ variables.
            payloadMessage = messagingPolicy.confPayloadFormat;
        }
        if (device.ConnectionPolicy.connectionType === "WEBSOCKET" && global.wssDict[device.ConnectionPolicy.connectionString]) {
            global.wssDict[device.ConnectionPolicy.connectionString].clients.forEach((ws) => {
                if (ws.deviceName === device.ConnectionPolicy.connectionString) {
                    //! This should work with present logic later change it depending on new websocket logic.
                    serverLogger_1.serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`, { operation: "PUBLISH" });
                    (0, deviceLogger_1.getDeviceLogger)(device)?.message(`Message sent from server to ${device.id}: ${payloadMessage}`);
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
        payloadMessage = (0, exports.fillPayloadTemplateValues)(communicationPolicy.defaultConfMessage, data, dataToStoreInDevice, {
            isSecureMessage: device.Item.isSecure,
        }).result;
        if (device.ConnectionPolicy.connectionType === "WEBSOCKET" && global.wssDict[device.ConnectionPolicy.connectionString]) {
            global.wssDict[device.ConnectionPolicy.connectionString].clients.forEach((ws) => {
                if (ws.deviceName === device.ConnectionPolicy.connectionString) {
                    //! This should work with present logic later change it depending on new websocket logic.
                    serverLogger_1.serverLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
                    (0, deviceLogger_1.getDeviceLogger)(device)?.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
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
        throw new errorHandler_1.ServerError("Invalid Message Structure! Change message structure of this device's Communication Policy.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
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
        throw new errorHandler_1.ServerError("Error occured while processing ...${payload}. Check your communication policy payload implementation.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
    }
}
exports.processSpreadOfPayload = processSpreadOfPayload;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2FjdGlvbi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQW1CQSwwRUFBdUU7QUFDdkUsbURBQTBHO0FBQzFHLHFEQTZDZ0M7QUFFaEMsb0RBQTRCO0FBQzVCLHVDQUF5QjtBQUN6QiwyQ0FBK0M7QUFDL0MsMkNBQStDO0FBQy9DLHFEQUF5RDtBQUN6RCx3RUFBc0Y7QUFDdEYsNkVBQWtFO0FBQ2xFLDhEQUFtRTtBQUVuRSwwRUFBMEU7QUFDMUUsMEVBQStGO0FBdURsRixRQUFBLFVBQVUsR0FBRyxnQkFBZ0IsQ0FBQztBQUM5QixRQUFBLFdBQVcsR0FBRyxnQkFBZ0IsQ0FBQztBQUMvQixRQUFBLG9CQUFvQixHQUFHLG1CQUFtQixDQUFDO0FBQzNDLFFBQUEscUJBQXFCLEdBQUcsa0JBQWtCLENBQUM7QUFFeEQ7Ozs7Ozs7Ozs7Ozs7R0FhRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FDeEMsSUFBeUIsRUFDekIsSUFHQztJQUVELElBQUksQ0FBQztRQUNKLElBQUksSUFBSSxDQUFDLE1BQU0sSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sR0FBRyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsZUFBZSxJQUFJLElBQUksQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDO1lBQ3pGLE1BQU0sRUFBRSxrQkFBa0IsRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFLFNBQVMsRUFBRSxHQUFHLE1BQU0seUJBQXlCLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDeEcsSUFBSSxJQUFJLEVBQUUsQ0FBQztnQkFDVixJQUFJLFNBQVMsR0FBRyxNQUFNLElBQUEsa0NBQXdCLEVBQUMsT0FBTyxFQUFFLElBQUksQ0FBQyxDQUFDO2dCQUM5RCxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUM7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