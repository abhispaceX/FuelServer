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
const serverLogger_1 = require("../../../core/utils/logger/serverLogger");
const wavefuel_utils_1 = require("wavefuel-utils");
const services_1 = require("../../../core/services");
const crypto_1 = __importDefault(require("crypto"));
const qs = __importStar(require("qs"));
const ctrl_http_1 = require("./ctrl-http");
const ctrl_mqtt_1 = require("./ctrl-mqtt");
const ctrl_websocket_1 = require("./ctrl-websocket");
const mw_auth_1 = require("../../../middleware/authentication/mw-auth");
const route_validations_1 = require("../../../middleware/route-validations");
const ctrl_iot_thing_1 = require("../../mqtt/ctrl-iot-thing");
const deviceLogger_1 = require("../../../core/utils/logger/deviceLogger");
const errorHandler_1 = require("../../../core/utils/errors/errorHandler");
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
    let otaUrl = `${process.env.FUELSERVERURL}/api/${device.clusterId}/firmware/download/recent/bin/${device.id}`;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2FjdGlvbi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQW1CQSwwRUFBdUU7QUFDdkUsbURBQTBHO0FBQzFHLHFEQTZDZ0M7QUFFaEMsb0RBQTRCO0FBQzVCLHVDQUF5QjtBQUN6QiwyQ0FBK0M7QUFDL0MsMkNBQStDO0FBQy9DLHFEQUF5RDtBQUN6RCx3RUFBc0Y7QUFDdEYsNkVBQWtFO0FBQ2xFLDhEQUFtRTtBQUVuRSwwRUFBMEU7QUFDMUUsMEVBQStGO0FBdURsRixRQUFBLFVBQVUsR0FBRyxnQkFBZ0IsQ0FBQztBQUM5QixRQUFBLFdBQVcsR0FBRyxnQkFBZ0IsQ0FBQztBQUMvQixRQUFBLG9CQUFvQixHQUFHLG1CQUFtQixDQUFDO0FBQzNDLFFBQUEscUJBQXFCLEdBQUcsa0JBQWtCLENBQUM7QUFFeEQ7Ozs7Ozs7Ozs7Ozs7R0FhRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FDeEMsSUFBeUIsRUFDekIsSUFHQztJQUVELElBQUksQ0FBQztRQUNKLElBQUksSUFBSSxDQUFDLE1BQU0sSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sR0FBRyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsZUFBZSxJQUFJLElBQUksQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDO1lBQ3pGLE1BQU0sRUFBRSxrQkFBa0IsRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFLFNBQVMsRUFBRSxHQUFHLE1BQU0seUJBQXlCLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDeEcsSUFBSSxJQUFJLEVBQUUsQ0FBQztnQkFDVixJQUFJLFNBQVMsR0FBRyxNQUFNLElBQUEsa0NBQXdCLEVBQUMsT0FBTyxFQUFFLElBQUksQ0FBQyxDQUFDO2dCQUM5RCxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUM7b0JBQ2hCLE1BQU0sSUFBSSwwQkFBVyxDQUNwQixpSkFBaUosRUFDakoseUJBQVUsQ0FBQyxxQkFBcUIsQ0FDaEMsQ0FBQztnQkFDSCxDQUFDO1lBQ0YsQ0FBQztZQUNELElBQUksT0FBTyxJQUFJLE9BQU8sQ0FBQyxNQUFNLEdBQUcsQ0FBQyxJQUFJLGtCQUFrQixJQUFJLGtCQUFrQixDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztnQkFDMUYsTUFBTSxNQUFNLEdBQUcsTUFBTSxJQUFBLDJCQUFnQixFQUFDO29CQUNyQyxJQUFJLEVBQUU7d0JBQ0wsU0FBUyxFQUFFLFNBQVM7d0JBQ3BCLE1BQU0sRUFBRSxJQUFJO3dCQUNaLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVSxJQUFJLFNBQVM7d0JBQ3hDLFdBQVcsRUFBRyxJQUFJLENBQUMsV0FBdUIsSUFBSSxLQUFLO3dCQUNuRCxlQUFlLEVBQUcsSUFBSSxDQUFDLGVBQTJCLElBQUksS0FBSzt3QkFDM0QsU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTLElBQUksSUFBSTt3QkFDakMsT0FBTyxFQUFFLEtBQUs7d0JBQ2QsUUFBUSxFQUFFOzRCQUNULE9BQU8sRUFBRSxPQUFPOzRCQUNoQixhQUFhLEVBQUUsYUFBYTs0QkFDNUIsa0JBQWtCLEVBQUUsa0JBQXNDOzRCQUMxRCxHQUFHLElBQUksQ0FBQyxRQUFRO3lCQUNoQjtxQkFDRDtpQkFDRCxDQUFDLENBQUM7Z0JBQ0gsMkJBQVksQ0FBQyxJQUFJLENBQUMsa0NBQWtDLE1BQU0sQ0FBQyxFQUFFLEVBQUUsRUFBRTtvQkFDaEUsVUFBVSxFQUFFLE1BQU0sQ0FBQyxFQUFFO29CQUNyQixTQUFTLEVBQUUsUUFBUTtvQkFDbkIsWUFBWSxFQUFFLFFBQVE7b0JBQ3RCLEdBQUcsRUFBRTt3QkFDSixFQUFFLEVBQUUsTUFBTSxDQUFDLEVBQUU7d0JBQ2IsV0FBVyxFQUFFLE1BQU0sQ0FBQyxXQUFXO3dCQUMvQixlQUFlLEVBQUUsTUFBTSxDQUFDLGVBQWU7d0JBQ3ZDLFVBQVUsRUFBRSxNQUFNLENBQUMsVUFBVTt3QkFDN0IsU0FBUyxFQUFFLE1BQU0sQ0FBQyxTQUFTO3dCQUMzQixTQUFTLEVBQUUsU0FBUztxQkFDcEI7aUJBQ0QsQ0FBQyxDQUFDO2dCQUNILE1BQU0sZ0JBQWdCLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsTUFBTSxFQUFFLEVBQUU7b0JBQ3JELElBQUksQ0FBQzt3QkFDSixJQUFJLE1BQU0sRUFBRSxDQUFDOzRCQUNaLE1BQU0sV0FBVyxHQUE2QixhQUFhLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQzs0QkFDM0csSUFBSSxXQUFXLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO2dDQUM1QixNQUFNLGVBQWUsR0FBRyxXQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUU7b0NBQ3RELElBQUksQ0FBQzt3Q0FDSixJQUFJLGVBQW9CLENBQUM7d0NBQ3pCLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxRQUFRLEtBQUssTUFBTSxFQUFFLENBQUM7NENBQ2hDLGVBQWUsR0FBRyxNQUFNLElBQUEsNEJBQWdCLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxNQUFNLENBQUMsQ0FBQzt3Q0FDN0QsQ0FBQzt3Q0FDRCxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsUUFBUSxLQUFLLFdBQVcsRUFBRSxDQUFDOzRDQUNyQyxlQUFlLEdBQUcsTUFBTSxJQUFBLHNDQUFxQixFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsTUFBTSxDQUFDLENBQUM7d0NBQ2xFLENBQUM7d0NBQ0QsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLFFBQVEsS0FBSyxNQUFNLEVBQUUsQ0FBQzs0Q0FDaEMsZUFBZSxHQUFHLE1BQU0sSUFBQSw0QkFBZ0IsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLE1BQU0sQ0FBQyxDQUFDO3dDQUM3RCxDQUFDO3dDQUNELElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxRQUFRLEtBQUssUUFBUSxFQUFFLENBQUM7NENBQ2xDLGVBQWUsR0FBRyxNQUFNLElBQUEsNEJBQWdCLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxNQUFNLENBQUMsQ0FBQzt3Q0FDN0QsQ0FBQzt3Q0FDRCxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsUUFBUSxLQUFLLFNBQVMsRUFBRSxDQUFDOzRDQUNuQyxlQUFlLEdBQUcsTUFBTSxJQUFBLDRCQUFnQixFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsTUFBTSxDQUFDLENBQUM7d0NBQzdELENBQUM7d0NBQ0QsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLFFBQVEsS0FBSyxNQUFNLEVBQUUsQ0FBQzs0Q0FDaEMsZUFBZSxHQUFHLE1BQU0sSUFBQSw0QkFBZ0IsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLE1BQU0sQ0FBQyxDQUFDO3dDQUM3RCxDQUFDO3dDQUNELElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxRQUFRLEtBQUssTUFBTSxFQUFFLENBQUM7NENBQ2hDLGVBQWUsR0FBRyxNQUFNLElBQUEsNEJBQWdCLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxNQUFNLENBQUMsQ0FBQzt3Q0FDN0QsQ0FBQzt3Q0FDRCxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsUUFBUSxLQUFLLE1BQU0sRUFBRSxDQUFDOzRDQUNoQyxlQUFlLEdBQUcsTUFBTSxJQUFBLDRCQUFnQixFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsTUFBTSxDQUFDLENBQUM7d0NBQzdELENBQUM7d0NBQ0QsTUFBTSxhQUFhLEdBQUcsTUFBTSxJQUFBLDJCQUFnQixFQUFDLEVBQUUsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxPQUFPLEVBQUUsSUFBSSxFQUFFLEVBQUUsQ0FBQyxDQUFDO3dDQUNwRyxJQUFBLDhCQUFlLEVBQUMsTUFBTSxDQUFDLEVBQUUsT0FBTyxDQUFDLHVCQUF1QixJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsRUFBRSxFQUFFOzRDQUNwRixTQUFTLEVBQUUsV0FBVzs0Q0FDdEIsR0FBRyxFQUFFO2dEQUNKLE1BQU0sRUFBRSxJQUFJO2dEQUNaLE9BQU8sRUFBRSxDQUFDLENBQUMsT0FBTztnREFDbEIsS0FBSyxFQUFFLENBQUMsQ0FBQyxLQUFLO2dEQUNkLFFBQVEsRUFBRSxDQUFDLENBQUMsUUFBUTtnREFDcEIsVUFBVSxFQUFFLENBQUMsQ0FBQyxVQUFVOzZDQUN4Qjt5Q0FDRCxDQUFDLENBQUM7d0NBQ0gsT0FBTyxlQUFlLENBQUM7b0NBQ3hCLENBQUM7b0NBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQzt3Q0FDZCxJQUFJLEtBQUssR0FBRyxJQUFJLDBCQUFXLENBQzFCLHNEQUFzRCxNQUFNLENBQUMsRUFBRSxFQUFFLEVBQ2pFLHlCQUFVLENBQUMsaUJBQWlCLEVBQzVCLEVBQUUsT0FBTyxFQUFFLHNEQUFzRCxNQUFNLENBQUMsRUFBRSxFQUFFLEVBQUUsRUFDOUUsR0FBRyxDQUNILENBQUM7d0NBQ0YsSUFBQSw4QkFBZSxFQUFDLE1BQU0sQ0FBQyxFQUFFLEtBQUssQ0FBQyw0Q0FBNEMsRUFBRTs0Q0FDNUUsU0FBUyxFQUFFLFdBQVc7NENBQ3RCLEdBQUcsRUFBRTtnREFDSixNQUFNLEVBQUUsSUFBSTtnREFDWixPQUFPLEVBQUUsS0FBSztnREFDZCxPQUFPLEVBQUUsQ0FBQyxDQUFDLE9BQU87Z0RBQ2xCLEtBQUssRUFBRSxDQUFDLENBQUMsS0FBSztnREFDZCxRQUFRLEVBQUUsQ0FBQyxDQUFDLFFBQVE7Z0RBQ3BCLFVBQVUsRUFBRSxDQUFDLENBQUMsVUFBVTs2Q0FDeEI7eUNBQ0QsQ0FBQyxDQUFDO3dDQUNILElBQUEsMEJBQVcsRUFBQyxFQUFFLEdBQUcsRUFBRSxLQUFLLEVBQUUsV0FBVyxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7b0NBQ2hELENBQUM7Z0NBQ0YsQ0FBQyxDQUFDLENBQUM7Z0NBQ0gsT0FBTyxDQUFDLE1BQU0sT0FBTyxDQUFDLFVBQVUsQ0FBQyxlQUFlLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLGVBQWUsRUFBRSxFQUFFO29DQUMxRSxJQUFJLGVBQWUsQ0FBQyxNQUFNLEtBQUssVUFBVSxJQUFJLGVBQWUsQ0FBQyxNQUFNLEVBQUUsQ0FBQzt3Q0FDckUsZUFBZSxDQUFDLE1BQU0sR0FBRyxFQUFFLE9BQU8sRUFBRSxlQUFlLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxLQUFLLEVBQUUsZUFBZSxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUUsQ0FBQztvQ0FDM0csQ0FBQztvQ0FDRCxPQUFPLGVBQWUsQ0FBQztnQ0FDeEIsQ0FBQyxDQUFDLENBQUM7NEJBQ0osQ0FBQzt3QkFDRixDQUFDO3dCQUNELE1BQU0sSUFBSSwwQkFBVyxDQUFDLHVEQUF1RCxFQUFFLHlCQUFVLENBQUMsaUJBQWlCLENBQUMsQ0FBQztvQkFDOUcsQ0FBQztvQkFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO3dCQUNkLElBQUEsMEJBQVcsRUFBQyxFQUFFLEdBQUcsRUFBRSxXQUFXLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztvQkFDekMsQ0FBQztnQkFDRixDQUFDLENBQUMsQ0FBQztnQkFDSCxPQUFPLENBQUMsTUFBTSxPQUFPLENBQUMsVUFBVSxDQUFDLGdCQUFnQixDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsRUFBRTtvQkFDM0UsSUFBSSxlQUFlLENBQUMsTUFBTSxLQUFLLFVBQVUsSUFBSSxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUM7d0JBQ3JFLGVBQWUsQ0FBQyxNQUFNLEdBQUcsRUFBRSxPQUFPLEVBQUUsZUFBZSxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsS0FBSyxFQUFFLGVBQWUsQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUM7b0JBQzNHLENBQUM7b0JBQ0QsT0FBTyxlQUFlLENBQUM7Z0JBQ3hCLENBQUMsQ0FBQyxDQUFDO1lBQ0osQ0FBQztRQUNGLENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUEzSUQsa0RBMklDO0FBRU0sS0FBSyxVQUFVLDJCQUEyQixDQUNoRCxPQUE4QixFQUM5QixJQUdDO0lBRUQsTUFBTSxJQUFJLEdBQUcsTUFBTSxPQUFPLENBQUMsVUFBVSxDQUNwQyxPQUFPLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxDQUFNLEVBQUUsRUFBRTtRQUM1QixNQUFNLE1BQU0sR0FBRyxNQUFNLG1CQUFtQixDQUFDLENBQUMsRUFBRSxJQUFJLENBQUMsQ0FBQztRQUNsRCxPQUFPLE1BQU0sQ0FBQztJQUNmLENBQUMsQ0FBQyxDQUNGLENBQUM7SUFDRixPQUFPLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxNQUFNLEVBQUUsRUFBRTtRQUMxQixJQUFJLE1BQU0sQ0FBQyxNQUFNLEtBQUssVUFBVSxJQUFJLE1BQU0sQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUNuRCxNQUFNLENBQUMsTUFBTSxHQUFHLEVBQUUsT0FBTyxFQUFFLE1BQU0sQ0FBQyxNQUFNLENBQUMsT0FBTyxFQUFFLEtBQUssRUFBRSxNQUFNLENBQUMsTUFBTSxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQ2hGLENBQUM7UUFDRCxPQUFPLE1BQU0sQ0FBQztJQUNmLENBQUMsQ0FBQyxDQUFDO0FBQ0osQ0FBQztBQW5CRCxrRUFtQkM7QUFFRDs7Ozs7Ozs7Ozs7Ozs7Ozs7R0FpQkc7QUFDSSxLQUFLLFVBQVUsY0FBYyxDQUNuQyxNQUE2SCxFQUM3SCxPQUF3RDtJQUV4RCxJQUFJLENBQUM7UUFDSixNQUFNLGVBQWUsR0FBcUMsTUFBTSxJQUFBLHVDQUE0QixFQUFDO1lBQzVGLEtBQUssRUFBRTtnQkFDTixxQkFBcUIsRUFBRSxNQUFNLEVBQUUsSUFBSSxFQUFFLHFCQUFxQjtnQkFDMUQsS0FBSyxFQUFFLE9BQU8sQ0FBQyxLQUFLO2FBQ3BCO1lBQ0QsT0FBTyxFQUFFO2dCQUNSLFVBQVUsRUFBRSxJQUFJO2FBQ2hCO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxlQUFlLElBQUksZUFBZSxFQUFFLFVBQVUsRUFBRSxDQUFDO1lBQ3BELE1BQU0sVUFBVSxHQUFHLGVBQWUsRUFBRSxVQUFVLENBQUM7WUFDL0MsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDO2dCQUMxQixNQUFNLGNBQWMsR0FBYSxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQztnQkFDOUQsS0FBSyxNQUFNLFNBQVMsSUFBSSxVQUFVLElBQUksRUFBRSxFQUFFLENBQUM7b0JBQzFDLElBQ0MsY0FBYyxDQUFDLFFBQVEsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDO3dCQUN2QyxDQUFDLENBQ0EsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFFBQVEsSUFBSSxPQUFPLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxLQUFLLFFBQVEsQ0FBQzs0QkFDcEYsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFNBQVMsSUFBSSxPQUFPLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxLQUFLLFNBQVMsQ0FBQzs0QkFDdEYsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE9BQU8sSUFBSSxPQUFPLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxLQUFLLFFBQVEsQ0FBQzs0QkFDbkYsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFNBQVM7Z0NBQzVCLE9BQU8sT0FBTyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEtBQUssUUFBUTtnQ0FDbkQsT0FBTyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQzs0QkFDM0MsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE1BQU0sSUFBSSxPQUFPLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxLQUFLLFFBQVEsQ0FBQzs0QkFDbEYsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE1BQU07Z0NBQ3hCLFNBQVMsQ0FBQyxLQUErQixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsRUFBRSxRQUFRLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQzs0QkFDdkcsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLGFBQWE7Z0NBQ2hDLE9BQU8sT0FBTyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEtBQUssUUFBUTtnQ0FDbEQsU0FBUyxDQUFDLEtBQTZCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLFlBQVksSUFBSSxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUM7Z0NBQ3hHLFNBQVMsQ0FBQyxLQUE2QixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsRUFBRSxZQUFZLElBQUksT0FBTyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLENBQUM7NEJBQzNHLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxlQUFlO2dDQUNsQyxPQUFPLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxLQUFLLFFBQVE7Z0NBQ25ELE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDO2dDQUN4QyxTQUFTLENBQUMsS0FBNkIsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEVBQUUsWUFBWSxJQUFJLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQztnQ0FDeEcsU0FBUyxDQUFDLEtBQTZCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLFlBQVksSUFBSSxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsQ0FBQzs0QkFDM0csQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE9BQU8sSUFBSSxLQUFLLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FDOUUsRUFDQSxDQUFDO3dCQUNGLE1BQU0sSUFBSSwwQkFBVyxDQUNwQixnREFBZ0QsU0FBUyxDQUFDLElBQUksZ0RBQWdELFNBQVMsQ0FBQyxJQUN4SCx1QkFBdUIsSUFBSSxDQUFDLFNBQVMsQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLEdBQUcsRUFDekQseUJBQVUsQ0FBQyxXQUFXLENBQ3RCLENBQUM7b0JBQ0gsQ0FBQztnQkFDRixDQUFDO1lBQ0YsQ0FBQztZQUNELE9BQU8sRUFBRSxlQUFlLEVBQUUsZUFBZSxFQUFFLE9BQU8sRUFBRSxPQUFPLENBQUMsT0FBTyxFQUFFLFVBQVUsRUFBRSxVQUFVLEVBQUUsTUFBTSxFQUFFLElBQUksRUFBRSxDQUFDO1FBQzdHLENBQUM7YUFBTSxDQUFDO1lBQ1AsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLGlEQUFpRCxPQUFPLENBQUMsS0FBSyxnQkFBZ0IsTUFBTSxDQUFDLEVBQUUsd0ZBQXdGLEVBQy9LLHlCQUFVLENBQUMsa0JBQWtCLENBQzdCLENBQUM7UUFDSCxDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBN0RELHdDQTZEQztBQUVEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBeUJHO0FBRUksTUFBTSxZQUFZLEdBQUcsQ0FBQyxTQUE0QixFQUFFLEtBQVUsRUFBRSxFQUFFO0lBQ3hFLElBQ0MsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFFBQVEsSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLENBQUM7UUFDMUQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFNBQVMsSUFBSSxPQUFPLEtBQUssS0FBSyxTQUFTLENBQUM7UUFDNUQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE9BQU8sSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLENBQUM7UUFDekQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFNBQVMsSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLElBQUksS0FBSyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7UUFDOUUsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE1BQU0sSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLENBQUM7UUFDeEQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE1BQU0sSUFBSyxTQUFTLENBQUMsS0FBK0IsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEVBQUUsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQzFHLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxhQUFhO1lBQ2hDLE9BQU8sS0FBSyxLQUFLLFFBQVE7WUFDeEIsU0FBUyxDQUFDLEtBQTZCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLFlBQVksSUFBSSxLQUFLO1lBQzlFLFNBQVMsQ0FBQyxLQUE2QixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsRUFBRSxZQUFZLElBQUksS0FBSyxDQUFDO1FBQ2pGLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxlQUFlO1lBQ2xDLE9BQU8sS0FBSyxLQUFLLFFBQVE7WUFDekIsS0FBSyxHQUFHLENBQUMsS0FBSyxDQUFDO1lBQ2QsU0FBUyxDQUFDLEtBQTZCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLFlBQVksSUFBSSxLQUFLO1lBQzlFLFNBQVMsQ0FBQyxLQUE2QixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsRUFBRSxZQUFZLElBQUksS0FBSyxDQUFDO1FBQ2pGLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxPQUFPLElBQUksS0FBSyxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUNuRCxDQUFDO1FBQ0YsT0FBTyxJQUFJLENBQUM7SUFDYixDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU8sS0FBSyxDQUFDO0lBQ2QsQ0FBQztBQUNGLENBQUMsQ0FBQztBQXZCVyxRQUFBLFlBQVksZ0JBdUJ2QjtBQUVGOzs7Ozs7Ozs7Ozs7R0FZRztBQUNJLEtBQUssVUFBVSx5QkFBeUIsQ0FBQyxJQUF5QjtJQUN4RSxJQUFJLENBQUM7UUFDSixTQUFTLCtCQUErQixDQUFDLEdBQWE7WUFDckQsT0FBTyxDQUFDLEdBQUcsSUFBSSxHQUFHLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQztRQUMxQixDQUFDO1FBQ0QsU0FBUywrQkFBK0IsQ0FBQyxHQUFlLEVBQUUsR0FBVztZQUNwRSxNQUFNLElBQUksR0FBRyxJQUFJLEdBQUcsRUFBRSxDQUFDO1lBQ3ZCLE9BQU8sR0FBRyxDQUFDLE1BQU0sQ0FBQyxDQUFDLEdBQXdCLEVBQUUsRUFBRTtnQkFDOUMsTUFBTSxLQUFLLEdBQUcsR0FBRyxDQUFDLEdBQUcsQ0FBQyxDQUFDO2dCQUN2QixJQUFJLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDO29CQUN0QixJQUFJLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDO29CQUNoQixPQUFPLElBQUksQ0FBQztnQkFDYixDQUFDO2dCQUNELE9BQU8sS0FBSyxDQUFDO1lBQ2QsQ0FBQyxDQUFDLENBQUM7UUFDSixDQUFDO1FBQ0QsSUFBSSxPQUFPLEdBQStCLEVBQUUsRUFDM0Msa0JBQWtCLEdBQStCLEVBQUUsQ0FBQztRQUNyRCxNQUFNLGFBQWEsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLEVBQUUsRUFBRTtZQUM5QyxNQUFNLEVBQUUsR0FBRyxDQUFDLENBQUM7WUFDYixNQUFNLE9BQU8sR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDO1lBQzFCLElBQUksQ0FBQyxDQUFDLENBQUMsT0FBTztnQkFBRSxDQUFDLENBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztZQUMvQixNQUFNLE9BQU8sR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDO1lBQzFCLElBQUksQ0FBQyxDQUFDLE9BQU8sQ0FBQyxnQkFBZ0IsS0FBSyxJQUFJLElBQUksQ0FBQyxDQUFDLE9BQU8sQ0FBQyxnQkFBZ0IsS0FBSyxLQUFLO2dCQUFFLENBQUMsQ0FBQyxPQUFRLENBQUMsZ0JBQWdCLEdBQUcsSUFBSSxDQUFDO1lBQ3BILE1BQU0sVUFBVSxHQUFHLElBQUksQ0FBQyxVQUFVLENBQUM7WUFDbkMsTUFBTSxTQUFTLEdBQWEsRUFBRSxDQUFDO1lBQy9CLElBQUksVUFBVSxHQUFHLENBQUMsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQ3BDLFVBQVUsQ0FBQyxDQUFDLENBQUMsR0FBRyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDLE9BQU8sQ0FBQyxJQUFJLEVBQUUsR0FBRyxDQUFDLENBQUM7WUFDOUQsTUFBTSxDQUFDLFFBQVEsRUFBRSxTQUFTLEVBQUUsT0FBTyxFQUFFLFNBQVMsQ0FBQyxHQUFHLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ3pFLE1BQU0sYUFBYSxHQUNsQixTQUFTLEtBQUssUUFBUTtnQkFDckIsQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLE9BQU8sRUFBRSx3Q0FBd0MsQ0FBQztnQkFDcEUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLE9BQU8sRUFBRSx1Q0FBdUMsQ0FBQyxDQUFDO1lBQ3RFLE9BQU87Z0JBQ04sRUFBRTtnQkFDRixhQUFhO2dCQUNiLEtBQUssRUFBRSxDQUFDLENBQUMsS0FBSztnQkFDZCxRQUFRO2dCQUNSLFNBQVM7Z0JBQ1QsT0FBTztnQkFDUCxTQUFTO2dCQUNULE9BQU87Z0JBQ1AsVUFBVTtnQkFDVixPQUFPO2dCQUNQLFNBQVM7YUFDVCxDQUFDO1FBQ0gsQ0FBQyxDQUFDLENBQUM7UUFDSCwyQkFBWSxDQUFDLElBQUksQ0FBQywrQkFBK0IsRUFBRSxFQUFFLFNBQVMsRUFBRSxnQkFBZ0IsRUFBRSxDQUFDLENBQUM7UUFDcEYsTUFBTSxpQkFBaUIsR0FBRyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQzFDLGFBQWEsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLENBQUMsRUFBRSxDQUFDLEVBQUUsRUFBRTtZQUNoQyxJQUFJLENBQUMsQ0FBQyxTQUFTLEtBQUssUUFBUSxFQUFFLENBQUM7Z0JBQzlCLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxTQUFTLEdBQUcsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUM7Z0JBQ3pDLE9BQU8sQ0FBQyxDQUFDLE9BQU8sQ0FBQztZQUNsQixDQUFDO2lCQUFNLElBQUksQ0FBQyxDQUFDLFNBQVMsS0FBSyxPQUFPLEVBQUUsQ0FBQztnQkFDcEMsTUFBTSxLQUFLLEdBQUcsQ0FBQyxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUMsQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUFDLE9BQU8sRUFBRSxDQUFDLENBQUMsU0FBUyxDQUFDLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO2dCQUMxRSxNQUFNLEVBQUUsTUFBTSxFQUFFLEdBQUcsTUFBTSxJQUFBLHVDQUFzQixFQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQztnQkFDM0QsSUFBSSxNQUFNLEVBQUUsQ0FBQztvQkFDWixhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsU0FBUyxHQUFHLE1BQU0sQ0FBQztvQkFDcEMsT0FBTyxNQUFNLENBQUM7Z0JBQ2YsQ0FBQztnQkFDRCxPQUFPLEVBQUUsQ0FBQztZQUNYLENBQUM7WUFDRCxPQUFPLEVBQUUsQ0FBQztRQUNYLENBQUMsQ0FBQyxDQUNGLENBQUM7UUFDRixNQUFNLFNBQVMsR0FBYSwrQkFBK0IsQ0FDMUQsaUJBQWlCLENBQUMsSUFBSSxFQUFFLENBQUMsTUFBTSxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUUsQ0FBQyxPQUFPLEtBQUssU0FBUyxJQUFJLE9BQU8sS0FBSyxFQUFFLENBQUMsQ0FDckYsQ0FBQztRQUNGLE9BQU8sR0FBRyxNQUFNLElBQUEsaUNBQXNCLEVBQUMsU0FBUyxDQUFDLENBQUM7UUFDbEQsT0FBTyxHQUFHLE9BQU8sQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ25DLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQyxNQUFNLEVBQUUsRUFBRTtZQUMxQixJQUFJLE1BQU8sQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDO2dCQUM5QixrQkFBa0IsQ0FBQyxJQUFJLENBQUMsTUFBTyxDQUFDLGdCQUFnQixDQUFDLENBQUM7WUFDbkQsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO1FBQ0gsTUFBTSxxQkFBcUIsR0FBRywrQkFBK0IsQ0FBQyxrQkFBa0IsRUFBRSxJQUFJLENBQUMsQ0FBQztRQUN4RixPQUFPLEVBQUUsa0JBQWtCLEVBQUUscUJBQXFCLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxTQUFTLEVBQUUsQ0FBQztJQUN6RixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUFoRkQsOERBZ0ZDO0FBRU0sTUFBTSxpQkFBaUIsR0FBRyxLQUFLLEVBQ3JDLFFBQTRCLEVBQzVCLEtBQWEsRUFDYixPQUE0QixFQUM1QixpQkFBcUMsRUFDckMsWUFBc0IsRUFDdEIsUUFBZ0IsRUFDaEIsR0FBd0IsRUFDeEIsYUFBb0MsRUFDcEMsT0FBOEIsRUFDOUIsY0FBd0IsRUFDVCxFQUFFO0lBQ2pCLElBQUksQ0FBQztRQUNKLElBQUksVUFBVSxHQUEyQyxFQUFFLENBQUM7UUFDNUQsSUFBSSxPQUFPLEVBQUUsQ0FBQztZQUNiLFVBQVUsQ0FBQyxJQUFJLENBQUM7Z0JBQ2YsRUFBRSxFQUFFLE9BQU8sQ0FBQyxFQUFFO2FBQ2QsQ0FBQyxDQUFDO1FBQ0osQ0FBQztRQUNELElBQUksYUFBYSxFQUFFLENBQUM7WUFDbkIsVUFBVSxDQUFDLElBQUksQ0FBQztnQkFDZixFQUFFLEVBQUUsYUFBYSxDQUFDLEVBQUU7YUFDcEIsQ0FBQyxDQUFDO1FBQ0osQ0FBQztRQUNELE1BQU0sV0FBVyxHQUFHLE1BQU0sSUFBQSxnQ0FBcUIsRUFBQztZQUMvQyxJQUFJLEVBQUU7Z0JBQ0wsUUFBUSxFQUFFLFFBQVE7Z0JBQ2xCLEtBQUssRUFBRSxLQUFLO2dCQUNaLE9BQU8sRUFBRSxPQUFPO2dCQUNoQixHQUFHLEVBQUUsR0FBRztnQkFDUixpQkFBaUIsRUFBRSxpQkFBaUI7Z0JBQ3BDLFFBQVEsRUFBRSxRQUFRO2dCQUNsQixVQUFVLEVBQUU7b0JBQ1gsT0FBTyxFQUFFLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTt3QkFDL0IsT0FBTzs0QkFDTixFQUFFLEVBQUUsQ0FBQzt5QkFDTCxDQUFDO29CQUNILENBQUMsQ0FBQztpQkFDRjtnQkFDRCxjQUFjLEVBQUU7b0JBQ2YsT0FBTyxFQUFFLFVBQVU7aUJBQ25CO2dCQUNELGNBQWMsRUFBRSxjQUFjLElBQUksS0FBSzthQUN2QztTQUNELENBQUMsQ0FBQztRQUNILDJCQUFZLENBQUMsSUFBSSxDQUFDLHVDQUF1QyxXQUFXLENBQUMsRUFBRSxFQUFFLEVBQUU7WUFDMUUsVUFBVSxFQUFFLFdBQVcsQ0FBQyxFQUFFO1lBQzFCLFNBQVMsRUFBRSxRQUFRO1lBQ25CLFlBQVksRUFBRSxhQUFhO1lBQzNCLEdBQUcsRUFBRTtnQkFDSixjQUFjLEVBQUUsV0FBVyxDQUFDLGNBQWM7Z0JBQzFDLEtBQUssRUFBRSxXQUFXLENBQUMsS0FBSztnQkFDeEIsR0FBRyxFQUFFLFdBQVcsQ0FBQyxHQUFHO2FBQ3BCO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsT0FBTyxXQUFXLENBQUM7SUFDcEIsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDLENBQUM7QUEzRFcsUUFBQSxpQkFBaUIscUJBMkQ1QjtBQUVLLE1BQU0sb0JBQW9CLEdBQUcsS0FBSyxFQUN4QyxNQUtDLEVBQ0QsTUFBYyxFQUNkLFVBQXNCLEVBQ3RCLGVBQWlELEVBQ2pELE1BQStCLEVBQy9CLGVBQWlELEVBQ2hELEVBQUU7SUFDSCxJQUFJLENBQUMsZUFBZSxFQUFFLENBQUM7UUFDdEIsTUFBTSxJQUFJLDBCQUFXLENBQUMsb0VBQW9FLEVBQUUseUJBQVUsQ0FBQyxrQkFBa0IsQ0FBQyxDQUFDO0lBQzVILENBQUM7SUFDRCxJQUFJLE1BQU0sR0FBVyxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsYUFBYSxRQUFRLE1BQU0sQ0FBQyxTQUFTLGlDQUFpQyxNQUFNLENBQUMsRUFBRSxFQUFFLENBQUM7SUFDdEgsTUFBTSxrQkFBa0IsR0FBRyxlQUFlLENBQUM7SUFDM0MsSUFBSSxzQkFBc0IsR0FBRyxrQkFBa0IsQ0FBQyxpQkFBaUIsSUFBSSxFQUFFLENBQUM7SUFDeEUsSUFBSSxJQUFJLEdBQUcsTUFBTSxJQUFBLDJCQUFnQixFQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUNqRCxJQUFJLFVBQVUsQ0FBQztJQUNmLElBQUksa0JBQWtCLEdBQVUsRUFBRSxDQUFDO0lBQ25DLElBQUksSUFBSSxJQUFJLElBQUksQ0FBQyxpQkFBaUIsRUFBRSxDQUFDO1FBQ3BDLFVBQVUsR0FBRyxNQUFNLElBQUEsd0NBQTZCLEVBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLEVBQUUsQ0FBQyxDQUFDO0lBQzdFLENBQUM7SUFDRCxNQUFNLG1CQUFtQixHQUF3QyxDQUFDLE1BQU0sSUFBQSwwQ0FBK0IsRUFBQyxNQUFPLENBQUMsSUFBSyxDQUFDLHFCQUFxQixDQUFDLENBQUUsQ0FBQztJQUMvSSxNQUFNLGdCQUFnQixHQUFxQyxNQUFNLElBQUEsdUNBQTRCLEVBQUMsTUFBTSxDQUFDLGdCQUFnQixFQUFFLEVBQUcsQ0FBQyxDQUFDO0lBQzVILE1BQU0sV0FBVyxHQUFnQyxNQUFNLElBQUEsa0NBQXVCLEVBQUMsZ0JBQWdCLEVBQUUsV0FBVyxFQUFFLEVBQUcsQ0FBQyxDQUFDO0lBQ25ILE1BQU0sSUFBSSxHQUF3QjtRQUNqQywrREFBK0Q7UUFDL0QsTUFBTSxFQUFFLE1BQU07UUFDZCxnQkFBZ0IsRUFBRSxnQkFBZ0I7UUFDbEMsTUFBTSxFQUFFLEVBQUUsRUFBRSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUUsVUFBVSxFQUFFLE1BQU0sQ0FBQyxVQUFVLEVBQUUsTUFBTSxFQUFFLE1BQU0sQ0FBQyxNQUFNLEVBQUU7UUFDL0UsVUFBVSxFQUFFLEVBQUUsS0FBSyxFQUFFLFVBQVUsQ0FBQyxLQUFLLEVBQUU7UUFDdkMsSUFBSSxFQUFFLElBQUk7UUFDVixVQUFVLEVBQUUsVUFBVTtRQUN0QixvQkFBb0IsRUFBRSxVQUFVLEVBQUUsb0JBQW9CLElBQUksRUFBRTtRQUM1RCxNQUFNLEVBQUUsTUFBTSxDQUFDLE1BQU07UUFDckIsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO1FBQ25CLFVBQVUsRUFBRSxNQUFNLENBQUMsVUFBVTtRQUM3QixRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7UUFDbkIsZ0JBQWdCLEVBQUUsZ0JBQWdCLEVBQUUsZ0JBQWdCO1FBQ3BELE1BQU0sRUFBRSxnQkFBZ0IsRUFBRSxNQUFNO1FBQ2hDLFdBQVcsRUFBRSxXQUFXLEVBQUUsV0FBVztRQUNyQyxjQUFjLEVBQUUsZ0JBQWdCLEVBQUUsY0FBYztRQUNoRCxTQUFTLEVBQUUsV0FBVyxFQUFFLFNBQVMsRUFBRSxPQUFPLENBQUMsS0FBSyxFQUFFLEtBQUssQ0FBQztRQUN4RCxZQUFZLEVBQUUsTUFBTSxDQUFDLFVBQVUsRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7UUFDakQsVUFBVSxFQUFFLE1BQU0sQ0FBQyxVQUFVO1FBQzdCLFNBQVMsRUFBRSxFQUFFO1FBQ2Isa0JBQWtCLEVBQUUsRUFBRTtRQUN0QixNQUFNLEVBQUUsbUJBQW1CLEVBQUUsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQztRQUN6RCxLQUFLLEVBQUUsTUFBTSxDQUFDLFdBQVc7UUFDekIsU0FBUyxFQUFFLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUyxJQUFJO1lBQzFDLFlBQVksRUFBRSxJQUFJLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRTtZQUN0QyxTQUFTLEVBQUUsSUFBSSxDQUFDLEdBQUcsRUFBRTtTQUNyQjtRQUNELE1BQU0sRUFBRTtZQUNQLFFBQVEsRUFBRSxlQUFlLEVBQUUsUUFBUTtZQUNuQyxZQUFZLEVBQUUsZUFBZSxFQUFFLFlBQVk7WUFDM0MsZ0JBQWdCLEVBQUUsZUFBZSxFQUFFLGdCQUFnQjtZQUNuRCxXQUFXLEVBQUUsZUFBZSxFQUFFLFdBQVc7WUFDekMsUUFBUSxFQUFFLGVBQWUsRUFBRSxRQUFRO1lBQ25DLFFBQVEsRUFBRSxlQUFlLEVBQUUsUUFBUTtZQUNuQyxXQUFXLEVBQUUsZUFBZSxFQUFFLFdBQVc7WUFDekMsWUFBWSxFQUFFLGVBQWUsRUFBRSxZQUFZO1NBQzNDO1FBQ0QsU0FBUyxFQUFFO1lBQ1YsWUFBWSxFQUFFLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFO1lBQ3RDLFNBQVMsRUFBRSxJQUFJLENBQUMsR0FBRyxFQUFFO1lBQ3JCLEdBQUcsRUFBRSxDQUFDLE1BQWMsRUFBRSxFQUFFO2dCQUN2QixJQUFJLE9BQU8sTUFBTSxLQUFLLFFBQVE7b0JBQUUsT0FBTyxJQUFJLENBQUM7O29CQUN2QyxPQUFPLGdCQUFNLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDOUUsQ0FBQztZQUNELE1BQU0sRUFBRSxDQUFDLE1BQWMsRUFBRSxFQUFFO2dCQUMxQixPQUFPLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQyxDQUFDO1lBQy9DLENBQUM7WUFDRCxNQUFNLEVBQUUsQ0FBQyxNQUFjLEVBQUUsRUFBRTtnQkFDMUIsSUFBSSxPQUFPLE1BQU0sS0FBSyxRQUFRO29CQUFFLE9BQU8sSUFBSSxDQUFDOztvQkFDdkMsT0FBTyxnQkFBTSxDQUFDLFVBQVUsQ0FBQyxRQUFRLENBQUMsQ0FBQyxNQUFNLENBQUMsTUFBTSxDQUFDLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQ3RFLENBQUM7WUFDRCxVQUFVLEVBQUUsQ0FBQyxNQUFjLEVBQUUsTUFBYyxFQUFFLEVBQUU7Z0JBQzlDLElBQUksT0FBTyxNQUFNLEtBQUssUUFBUSxJQUFJLE9BQU8sTUFBTSxLQUFLLFFBQVE7b0JBQUUsT0FBTyxJQUFJLENBQUM7O29CQUNyRSxPQUFPLGdCQUFNLENBQUMsVUFBVSxDQUFDLFFBQVEsRUFBRSxNQUFNLENBQUMsQ0FBQyxNQUFNLENBQUMsTUFBTSxFQUFFLE1BQU0sQ0FBQyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztZQUN0RixDQUFDO1lBQ0Qsa0JBQWtCLEVBQUUsQ0FBQyxNQUFjLEVBQUUsRUFBRTtnQkFDdEMsSUFBSSxPQUFPLE1BQU0sS0FBSyxRQUFRO29CQUFFLE9BQU8sSUFBSSxDQUFDOztvQkFDdkMsT0FBTyxrQkFBa0IsQ0FBQyxNQUFNLENBQUMsQ0FBQztZQUN4QyxDQUFDO1lBQ0QsVUFBVSxFQUFFLHVCQUFRLENBQUMsZ0JBQWdCO1lBQ3JDLFVBQVUsRUFBRSx1QkFBUSxDQUFDLGlCQUFpQjtTQUN0QztRQUNELFNBQVMsRUFBRTtZQUNWLEdBQUcscUJBQU07WUFDVCxHQUFHLHVCQUFRLENBQUMsTUFBTTtZQUNsQixHQUFHLHNCQUFPO1lBQ1YsT0FBTyxFQUFFLENBQUMsR0FBRyxJQUFXLEVBQUUsRUFBRTtnQkFDM0IsT0FBTyxDQUFDLENBQUM7WUFDVixDQUFDO1lBQ0QsTUFBTSxFQUFFLENBQUMsU0FBa0IsRUFBRSxHQUFHLElBQVcsRUFBRSxFQUFFO2dCQUM5QyxPQUFPLElBQUk7cUJBQ1QsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7b0JBQ1osSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUUsQ0FBQzt3QkFDN0IsT0FBTyxHQUFHLENBQUMsUUFBUSxFQUFFLENBQUM7b0JBQ3ZCLENBQUM7eUJBQU0sSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUUsQ0FBQzt3QkFDcEMsT0FBTyxHQUFHLENBQUM7b0JBQ1osQ0FBQzt5QkFBTSxDQUFDO3dCQUNQLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQyxHQUFHLENBQUMsQ0FBQztvQkFDNUIsQ0FBQztnQkFDRixDQUFDLENBQUM7cUJBQ0QsSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDO1lBQ25CLENBQUM7WUFDRCxZQUFZLEVBQUUsQ0FBQyxNQUFXLEVBQUUsRUFBRTtnQkFDN0IsT0FBTyxNQUFNLENBQUM7WUFDZixDQUFDO1lBQ0QsU0FBUyxFQUFFLENBQUMsTUFBYyxFQUFFLEVBQUU7Z0JBQzdCLE9BQU8sS0FBSyxNQUFNLElBQUksQ0FBQztZQUN4QixDQUFDO1lBQ0QsY0FBYyxFQUFFLENBQUMsZUFBdUQsRUFBRSxRQUEyQixFQUFFLEVBQUU7Z0JBQ3hHLElBQUksZUFBZSxLQUFLLElBQUksRUFBRSxDQUFDO29CQUM5QixJQUFJLFFBQVEsS0FBSyxRQUFRO3dCQUFFLE9BQU8sT0FBTyxDQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUM7eUJBQ2hELElBQUksUUFBUSxLQUFLLE1BQU07d0JBQUUsT0FBTyxHQUFHLE1BQU0sQ0FBQyxFQUFFLElBQUksUUFBUSxvQkFBb0IsQ0FBQztnQkFDbkYsQ0FBQztnQkFDRCxJQUFJLGVBQWUsS0FBSyxRQUFRLEVBQUUsQ0FBQztvQkFDbEMsSUFBSSxRQUFRLEtBQUssUUFBUTt3QkFBRSxPQUFPLFdBQVcsRUFBRSxjQUFjLENBQUM7eUJBQ3pELElBQUksUUFBUSxLQUFLLE1BQU07d0JBQUUsT0FBTyxHQUFHLE1BQU0sQ0FBQyxFQUFFLElBQUksUUFBUSw0QkFBNEIsQ0FBQztnQkFDM0YsQ0FBQztnQkFDRCxJQUFJLGVBQWUsS0FBSyxTQUFTLEVBQUUsQ0FBQztvQkFDbkMsSUFBSSxRQUFRLEtBQUssUUFBUTt3QkFBRSxPQUFPLFdBQVcsRUFBRSxVQUFVLENBQUM7eUJBQ3JELElBQUksUUFBUSxLQUFLLE1BQU07d0JBQUUsT0FBTyxHQUFHLE1BQU0sQ0FBQyxFQUFFLElBQUksUUFBUSxxQkFBcUIsQ0FBQztnQkFDcEYsQ0FBQztnQkFDRCxJQUFJLGVBQWUsS0FBSyxRQUFRLEVBQUUsQ0FBQztvQkFDbEMsSUFBSSxRQUFRLEtBQUssUUFBUTt3QkFBRSxPQUFPLFdBQVcsRUFBRSxTQUFTLENBQUM7eUJBQ3BELElBQUksUUFBUSxLQUFLLE1BQU07d0JBQUUsT0FBTyxHQUFHLE1BQU0sQ0FBQyxFQUFFLElBQUksUUFBUSxvQkFBb0IsQ0FBQztnQkFDbkYsQ0FBQztZQUNGLENBQUM7WUFDRCxVQUFVLEVBQUUsQ0FBQyxLQUFhLEVBQUUsRUFBRTtnQkFDN0IsT0FBTyxFQUFFLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQ3hCLENBQUM7WUFDRCxjQUFjLEVBQUUsQ0FBQyxLQUE4QixFQUFFLEVBQUU7Z0JBQ2xELE9BQU8sRUFBRSxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztZQUM1QixDQUFDO1lBQ0QsYUFBYSxFQUFFLENBQUMsTUFBMkIsRUFBRSxFQUFFO2dCQUM5QyxPQUFPLElBQUksQ0FBQyxTQUFTLENBQUMsTUFBTSxDQUFDLENBQUM7WUFDL0IsQ0FBQztZQUNELFNBQVMsRUFBRSxDQUFDLE1BQWMsRUFBRSxFQUFFO2dCQUM3QixPQUFPLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUM7WUFDM0IsQ0FBQztTQUNEO1FBQ0QsR0FBRyxFQUFFLE1BQU07UUFDWCxLQUFLLEVBQUUsVUFBVSxDQUFDLFNBQVM7S0FDM0IsQ0FBQztJQUNGLElBQUksT0FBTyxHQUFHLEVBQUUsQ0FBQztJQUNqQixJQUFJLGFBQWtCLEVBQUUsT0FBWSxDQUFDO0lBQ3JDLElBQUksV0FBa0QsQ0FBQztJQUN2RCxJQUFJLHFCQUFxQixHQUF3QixFQUFFLENBQUM7SUFDcEQsSUFBSSxpQkFBaUIsR0FBd0IsRUFBRSxDQUFDO0lBQ2hELElBQUksa0JBQWtCLENBQUMsYUFBYSxFQUFFLENBQUM7UUFDdEMsSUFBSSxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUM7WUFDNUIsV0FBVyxHQUFHLE1BQU0sSUFBQSx5QkFBaUIsRUFDcEMsTUFBTSxDQUFDLEVBQUUsRUFDVCxJQUFBLGlDQUF5QixFQUFDLFVBQVUsQ0FBQyxLQUFLLEVBQUUsSUFBSSxDQUFDLENBQUMsTUFBTSxFQUN4RCxJQUFJLENBQUMsT0FBTyxFQUNaLGtCQUFrQixDQUFDLEVBQUUsRUFDckIsa0JBQWtCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLEVBQ25DLE1BQU0sQ0FBQyxFQUFFLEVBQ1QsVUFBVSxDQUFDLE9BQU8sRUFBRSxHQUFHLElBQUksQ0FBQyxFQUM1QixPQUFPLEVBQ1AsYUFBYSxDQUNiLENBQUM7UUFDSCxDQUFDO1FBRUQsSUFBSSxDQUFDLGFBQWEsR0FBRyxXQUFXLEVBQUUsRUFBRSxJQUFJLElBQUksQ0FBQyxHQUFHLEVBQUUsQ0FBQztRQUNuRCxJQUFBLDhCQUFlLEVBQUMsTUFBTSxDQUFDLEVBQUUsT0FBTyxDQUFDLHlDQUF5QyxHQUFHLGtCQUFrQixDQUFDLEVBQUUsRUFBRTtZQUNuRyxTQUFTLEVBQUUsV0FBVztZQUN0QixHQUFHLEVBQUU7Z0JBQ0osTUFBTSxFQUFFLEtBQUs7Z0JBQ2IsY0FBYyxFQUFFLFdBQVcsRUFBRSxjQUFjO2dCQUMzQyxhQUFhLEVBQUUsa0JBQWtCLENBQUMsYUFBYTtnQkFDL0MsS0FBSyxFQUFFLGtCQUFrQixDQUFDLEtBQUs7Z0JBQy9CLFdBQVcsRUFBRSxrQkFBa0IsQ0FBQyxXQUFXO2dCQUMzQyxVQUFVLEVBQUUsa0JBQWtCLENBQUMsVUFBVTthQUN6QztTQUNELENBQUMsQ0FBQztRQUNILElBQUksRUFBRSxNQUFNLEVBQUUsY0FBYyxFQUFFLFVBQVUsRUFBRSxHQUFHLElBQUEsaUNBQXlCLEVBQUMsa0JBQWtCLENBQUMsYUFBYSxFQUFFLElBQUksRUFBRSxVQUFVLENBQUMsT0FBTyxFQUFFO1lBQ2xJLGVBQWUsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVE7U0FDckMsQ0FBQyxDQUFDLENBQUMsNEJBQTRCO1FBRWhDLElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsRUFBRSxPQUFPLENBQUMsb0JBQW9CLEdBQUcsTUFBTSxFQUFFO1lBQy9ELFNBQVMsRUFBRSxXQUFXO1lBQ3RCLEdBQUcsRUFBRTtnQkFDSixNQUFNLEVBQUUsSUFBSTtnQkFDWixjQUFjLEVBQUUsV0FBVyxFQUFFLGNBQWM7Z0JBQzNDLE9BQU8sRUFBRSxNQUFNO2dCQUNmLEtBQUssRUFBRSxrQkFBa0IsQ0FBQyxLQUFLO2dCQUMvQixXQUFXLEVBQUUsa0JBQWtCLENBQUMsV0FBVztnQkFDM0MsVUFBVSxFQUFFLGtCQUFrQixDQUFDLFVBQVU7YUFDekM7U0FDRCxDQUFDLENBQUM7UUFDSCxrQkFBa0IsR0FBRyxDQUFDLEdBQUcsSUFBSSxHQUFHLENBQUMsSUFBSSxDQUFDLGtCQUFrQixDQUFDLENBQUMsQ0FBQztRQUMzRCxJQUFJLFNBQVMsR0FBRyxjQUFjLENBQUMsU0FBUyxJQUFJLElBQUksQ0FBQztRQUNqRCx3RkFBd0Y7UUFDeEYsSUFBSSxTQUFTLElBQUksU0FBUyxLQUFLLENBQUMsRUFBRSxDQUFDO1lBQ2xDLElBQUksQ0FBQyxXQUFXLENBQUMsR0FBRyxTQUFTLENBQUM7UUFDL0IsQ0FBQztRQUNELENBQUMsRUFBRSxhQUFhLEVBQUUsYUFBYSxFQUFFLE9BQU8sRUFBRSxHQUFHLE1BQU0sSUFBQSxvQ0FBNEIsRUFDOUUsa0JBQWtCLEVBQ2xCLE1BQU0sRUFDTixTQUFTLEVBQ1Qsa0JBQWtCLEVBQ2xCLE1BQU0sQ0FDTixDQUFDLENBQUM7UUFDSCxJQUFJLENBQUMsS0FBSyxHQUFHLFVBQVUsQ0FBQyxTQUFTLENBQUM7UUFFbEMsSUFBSSxtQkFBbUIsQ0FBQyxhQUFhLEtBQUssTUFBTSxFQUFFLENBQUM7WUFDbEQsSUFBSSxDQUFDLE9BQU8sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQ25DLENBQUM7YUFBTSxJQUFJLG1CQUFtQixDQUFDLGFBQWEsS0FBSyxPQUFPLEVBQUUsQ0FBQztZQUMxRCxJQUFJLENBQUMsT0FBTyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUM7UUFDbkMsQ0FBQzthQUFNLENBQUM7WUFDUCxJQUFJLE1BQU0sQ0FBQyxnQkFBZ0IsRUFBRSxnQkFBZ0I7Z0JBQzVDLElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsRUFBRSxLQUFLLENBQUMsNEZBQTRGLENBQUMsQ0FBQztZQUM5SCxNQUFNLElBQUksMEJBQVcsQ0FDcEIsNEZBQTRGLEVBQzVGLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7UUFDSCxDQUFDO1FBQ0QsT0FBTyxHQUFHLE1BQU0sQ0FBQztRQUNqQixxQkFBcUIsR0FBRyxjQUFjLENBQUM7UUFDdkMsaUJBQWlCLEdBQUc7WUFDbkIsR0FBRyxVQUFVO1NBQ2IsQ0FBQztRQUNGLElBQUksZUFBZSxDQUFDLE1BQU0sSUFBSSxXQUFXLEVBQUUsRUFBRSxFQUFFLENBQUM7WUFDL0MsSUFBSSxVQUFVLEdBQTJDLEVBQUUsQ0FBQztZQUM1RCxJQUFJLE9BQU8sRUFBRSxDQUFDO2dCQUNiLFVBQVUsQ0FBQyxJQUFJLENBQUM7b0JBQ2YsRUFBRSxFQUFFLE9BQU8sQ0FBQyxFQUFFO2lCQUNkLENBQUMsQ0FBQztZQUNKLENBQUM7WUFDRCxJQUFJLGFBQWEsRUFBRSxDQUFDO2dCQUNuQixVQUFVLENBQUMsSUFBSSxDQUFDO29CQUNmLEVBQUUsRUFBRSxhQUFhLENBQUMsRUFBRTtpQkFDcEIsQ0FBQyxDQUFDO1lBQ0osQ0FBQztZQUNELElBQUEsZ0NBQXFCLEVBQUM7Z0JBQ3JCLElBQUksRUFBRTtvQkFDTCxPQUFPLEVBQUUsSUFBSSxDQUFDLE9BQU87b0JBQ3JCLGNBQWMsRUFBRTt3QkFDZixPQUFPLEVBQUUsVUFBVTtxQkFDbkI7aUJBQ0Q7Z0JBQ0QsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxXQUFXLENBQUMsRUFBRTtpQkFDbEI7YUFDRCxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7Z0JBQ2hCLElBQUksWUFBWSxHQUFHLElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsQ0FBQztnQkFDM0MsSUFBQSwwQkFBVyxFQUFDLEVBQUUsR0FBRyxFQUFFLFNBQVMsRUFBRSxJQUFJLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQztZQUNyRCxDQUFDLENBQUMsQ0FBQztRQUNKLENBQUM7SUFDRixDQUFDO0lBRUQsSUFBSSxrQkFBa0IsQ0FBQyxpQkFBaUIsSUFBSSxtQkFBbUIsQ0FBQyxvQkFBb0IsS0FBSyxZQUFZLEVBQUUsQ0FBQztRQUN2RyxJQUFBLDhCQUFlLEVBQUMsTUFBTSxDQUFDLEVBQUUsT0FBTyxDQUFDLHlDQUF5QyxHQUFHLGtCQUFrQixDQUFDLEVBQUUsRUFBRTtZQUNuRyxTQUFTLEVBQUUsV0FBVztZQUN0QixHQUFHLEVBQUU7Z0JBQ0osTUFBTSxFQUFFLEtBQUs7Z0JBQ2IsY0FBYyxFQUFFLFdBQVcsRUFBRSxjQUFjO2dCQUMzQyxpQkFBaUIsRUFBRSxrQkFBa0IsQ0FBQyxpQkFBaUI7Z0JBQ3ZELEtBQUssRUFBRSxrQkFBa0IsQ0FBQyxLQUFLO2dCQUMvQixXQUFXLEVBQUUsa0JBQWtCLENBQUMsV0FBVztnQkFDM0MsVUFBVSxFQUFFLGtCQUFrQixDQUFDLFVBQVU7YUFDekM7U0FDRCxDQUFDLENBQUM7UUFDSCxJQUFJLEVBQUUsTUFBTSxFQUFFLGNBQWMsRUFBRSxHQUFHLElBQUEsaUNBQXlCLEVBQUMsa0JBQWtCLENBQUMsaUJBQWlCLEVBQUUsSUFBSSxFQUFFLFVBQVUsQ0FBQyxPQUFPLEVBQUU7WUFDMUgsZUFBZSxFQUFFLEtBQUs7U0FDdEIsQ0FBQyxDQUFDLENBQUMsNEJBQTRCO1FBQ2hDLElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsRUFBRSxPQUFPLENBQUMsb0JBQW9CLEdBQUcsTUFBTSxFQUFFO1lBQy9ELFNBQVMsRUFBRSxXQUFXO1lBQ3RCLEdBQUcsRUFBRTtnQkFDSixNQUFNLEVBQUUsSUFBSTtnQkFDWixjQUFjLEVBQUUsV0FBVyxFQUFFLGNBQWM7Z0JBQzNDLE9BQU8sRUFBRSxNQUFNO2dCQUNmLEtBQUssRUFBRSxrQkFBa0IsQ0FBQyxLQUFLO2dCQUMvQixXQUFXLEVBQUUsa0JBQWtCLENBQUMsV0FBVztnQkFDM0MsVUFBVSxFQUFFLGtCQUFrQixDQUFDLFVBQVU7YUFDekM7U0FDRCxDQUFDLENBQUM7UUFDSCxzQkFBc0IsR0FBRyxNQUFNLENBQUM7UUFDaEMsSUFBSSxzQkFBc0IsR0FBUSxDQUFDLEdBQUcsSUFBSSxHQUFHLENBQUMsSUFBSSxDQUFDLGtCQUFrQixDQUFDLENBQUMsQ0FBQztRQUN4RSxJQUFJLENBQUMsYUFBYSxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7WUFDaEMsSUFBSSxTQUFTLEdBQUcsY0FBYyxDQUFDLFNBQVMsSUFBSSxJQUFJLENBQUM7WUFDakQsd0ZBQXdGO1lBQ3hGLElBQUksU0FBUyxJQUFJLFNBQVMsS0FBSyxDQUFDLEVBQUUsQ0FBQztnQkFDbEMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxHQUFHLFNBQVMsQ0FBQztZQUMvQixDQUFDO1lBQ0QsQ0FBQyxFQUFFLGFBQWEsRUFBRSxhQUFhLEVBQUUsT0FBTyxFQUFFLEdBQUcsTUFBTSxJQUFBLG9DQUE0QixFQUM5RSxrQkFBa0IsRUFDbEIsTUFBTSxFQUNOLFNBQVMsRUFDVCxzQkFBc0IsRUFDdEIsTUFBTSxDQUNOLENBQUMsQ0FBQztRQUNKLENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTztRQUNOLE9BQU87UUFDUCxPQUFPO1FBQ1AsYUFBYTtRQUNiLFVBQVUsRUFBRSxrQkFBa0I7UUFDOUIsbUJBQW1CO1FBQ25CLFdBQVc7UUFDWCxXQUFXLEVBQUUsc0JBQXNCO1FBQ25DLGNBQWMsRUFBRSxxQkFBcUI7UUFDckMsVUFBVSxFQUFFLGlCQUFpQjtLQUM3QixDQUFDO0FBQ0gsQ0FBQyxDQUFDO0FBelRXLFFBQUEsb0JBQW9CLHdCQXlUL0I7QUFFSyxLQUFLLFVBQVUsa0JBQWtCLENBQ3ZDLEdBQWlDLEVBQ2pDLE1BTUMsRUFDRCxlQUdDO0lBRUQsSUFBSSxDQUFDO1FBQ0osSUFBSSxPQUE0QixFQUMvQixLQUFLLEdBQVcsRUFBRSxFQUNsQixPQUFPLEdBQXdCLEVBQUUsQ0FBQztRQUNuQyxJQUFJLGtCQU1RLENBQUM7UUFDYixJQUFJLE1BQVcsQ0FBQztRQUNoQixJQUFJLG1CQUFtQixHQUF3QixFQUFFLENBQUM7UUFDbEQsSUFBSSxnQ0FBZ0MsR0FBK0IsRUFBRSxDQUFDO1FBQ3RFLElBQUksa0JBQXNDLENBQUM7UUFDM0MsSUFBSSxVQUFVLEdBQXFDLEVBQUUsQ0FBQztRQUN0RCxJQUFJLFdBQW9DLENBQUM7UUFDekMsSUFBSSxlQUF3QyxDQUFDO1FBQzdDLElBQUksT0FBTyxHQUFxQyxTQUFTLENBQUM7UUFDMUQsSUFBSSxTQUFTLENBQUM7UUFFZCxJQUFJLENBQUMsTUFBTSxDQUFDLGdCQUFnQixFQUFFLENBQUM7WUFDOUIsTUFBTSxJQUFJLDBCQUFXLENBQUMsaURBQWlELEdBQUcsTUFBTSxDQUFDLEVBQUUsRUFBRSx5QkFBVSxDQUFDLHVCQUF1QixDQUFDLENBQUM7UUFDMUgsQ0FBQztRQUNELE1BQU0sZ0JBQWdCLEdBQUcsTUFBTSxJQUFBLHVDQUE0QixFQUFDLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUN4RixNQUFNLFdBQVcsR0FBRyxNQUFNLElBQUEsa0NBQXVCLEVBQUMsZ0JBQWdCLEVBQUUsV0FBVyxFQUFFLEVBQUcsQ0FBQyxDQUFDO1FBQ3RGLE1BQU0sbUJBQW1CLEdBQXdDLENBQUMsTUFBTSxJQUFBLDBDQUErQixFQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCLENBQUMsQ0FBRSxDQUFDO1FBQzdJLElBQUksQ0FBQyxtQkFBbUIsRUFBRSxDQUFDO1lBQzFCLE1BQU0sSUFBSSwwQkFBVyxDQUFDLGlDQUFpQyxFQUFFLHlCQUFVLENBQUMsdUJBQXVCLENBQUMsQ0FBQztRQUM5RixDQUFDO1FBQ0QsSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUUsQ0FBQztZQUM3QiwyQkFBWSxDQUFDLElBQUksQ0FBQywrQkFBK0IsR0FBRyxFQUFFLEVBQUU7Z0JBQ3ZELFNBQVMsRUFBRSxXQUFXO2dCQUN0QixHQUFHLEVBQUU7b0JBQ0osTUFBTSxFQUFFLEtBQUs7b0JBQ2IsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO29CQUNuQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO29CQUM3QyxpQkFBaUIsRUFBRSxrQkFBa0IsRUFBRSxFQUFFO29CQUN6QyxXQUFXLEVBQUUsa0JBQWtCLEVBQUUsV0FBVztvQkFDNUMsY0FBYyxFQUFFLGdCQUFnQixFQUFFLGNBQWM7aUJBQ2hEO2dCQUNELE9BQU8sRUFBRTtvQkFDUixNQUFNLEVBQUUsTUFBTSxDQUFDLE1BQU07b0JBQ3JCLFNBQVMsRUFBRSxNQUFNLENBQUMsU0FBUztpQkFDM0I7YUFDRCxDQUFDLENBQUM7WUFDSCxJQUFJLENBQUMsbUJBQW1CLENBQUMsYUFBYSxFQUFFLENBQUM7Z0JBQ3hDLE1BQU0sSUFBSSwwQkFBVyxDQUFDLCtDQUErQyxFQUFFLHlCQUFVLENBQUMsdUJBQXVCLENBQUMsQ0FBQztZQUM1RyxDQUFDO1lBQ0QsT0FBTyxHQUFHLGNBQWMsQ0FBQyxHQUFHLEVBQUUsbUJBQW1CLENBQUMsYUFBYSxDQUFDLENBQUM7UUFDbEUsQ0FBQzthQUFNLENBQUM7WUFDUCxPQUFPLEdBQUcsR0FBRyxDQUFDO1lBQ2QsMkJBQVksQ0FBQyxJQUFJLENBQUMsK0JBQStCLElBQUksQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLEVBQUUsRUFBRTtnQkFDdkUsU0FBUyxFQUFFLFdBQVc7Z0JBQ3RCLEdBQUcsRUFBRTtvQkFDSixNQUFNLEVBQUUsS0FBSztvQkFDYixRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7b0JBQ25CLHFCQUFxQixFQUFFLG1CQUFtQixDQUFDLEVBQUU7b0JBQzdDLGlCQUFpQixFQUFFLGtCQUFrQixFQUFFLEVBQUU7b0JBQ3pDLFdBQVcsRUFBRSxrQkFBa0IsRUFBRSxXQUFXO29CQUM1QyxjQUFjLEVBQUUsZ0JBQWdCLEVBQUUsY0FBYztpQkFDaEQ7Z0JBQ0QsT0FBTyxFQUFFO29CQUNSLE1BQU0sRUFBRSxNQUFNLENBQUMsTUFBTTtvQkFDckIsU0FBUyxFQUFFLE1BQU0sQ0FBQyxTQUFTO2lCQUMzQjthQUNELENBQUMsQ0FBQztRQUNKLENBQUM7UUFDRCxJQUFJLGdCQUFnQixHQUNuQixtQkFBbUIsQ0FBQyxnQkFBZ0I7WUFDbkMsQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssT0FBTyxJQUFJLENBQUMsbUJBQW1CLENBQUMsT0FBTyxLQUFLLFFBQVEsSUFBSSxlQUFlLEVBQUUsYUFBYSxDQUFDLENBQUM7WUFDekgsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLGdCQUFnQjtZQUN0QyxDQUFDLENBQUMsRUFBRSxDQUFDO1FBQ1AsZ0JBQWdCO1lBQ2YsbUJBQW1CLENBQUMsOEJBQThCO2dCQUNqRCxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxTQUFTLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxJQUFJLENBQUMsZUFBZSxFQUFFLGFBQWEsQ0FBQyxDQUFDO2dCQUM1SCxDQUFDLENBQUMsbUJBQW1CLENBQUMsOEJBQThCO2dCQUNwRCxDQUFDLENBQUMsZ0JBQWdCLENBQUM7UUFDckIsSUFBSSwyQkFBMkIsR0FBRyxnQkFBZ0IsQ0FBQyxPQUFPLENBQUMsa0JBQVUsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxtQkFBVyxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7UUFDOUksSUFBSSwyQkFBMkIsQ0FBQyxRQUFRLENBQUMsaUJBQWlCLENBQUMsRUFBRSxDQUFDO1lBQzdELGdDQUFnQyxHQUFHLHNCQUFzQixDQUN4RCwyQkFBMkIsRUFDM0IsT0FBTyxFQUNQLG1CQUFtQixDQUFDLGFBQWEsSUFBSSxNQUFNLENBQzNDLENBQUM7UUFDSCxDQUFDO2FBQU0sQ0FBQztZQUNQLGdDQUFnQyxHQUFHLDZCQUE2QixDQUMvRCxJQUFJLENBQUMsS0FBSyxDQUFDLDJCQUEyQixDQUFDLEVBQ3ZDLE9BQU8sRUFDUCxtQkFBVyxFQUNYLG1CQUFXLENBQ1gsQ0FBQztRQUNILENBQUM7UUFDRCxJQUFJLGFBQWEsR0FBcUMsTUFBTSxJQUFBLHFDQUEwQixFQUFDO1lBQ3RGLEtBQUssRUFBRTtnQkFDTixRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7Z0JBQ25CLFFBQVEsRUFBRSxJQUFJO2dCQUNkLFNBQVMsRUFBRTtvQkFDVixNQUFNLEVBQUU7d0JBQ1AsS0FBSyxFQUFFLElBQUk7cUJBQ1g7aUJBQ0Q7YUFDRDtTQUNELENBQUMsQ0FBQztRQUNILElBQ0MsZ0NBQWdDLENBQUMsZUFBZSxDQUFDO1lBQ2pELGdDQUFnQyxDQUFDLGVBQWUsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUNwRCxJQUFBLDZCQUFTLEVBQUMsZ0NBQWdDLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFDOUQsQ0FBQztZQUNGLGtCQUFrQixHQUFHLE1BQU0sSUFBQSxrQ0FBdUIsRUFBQyxnQ0FBZ0MsQ0FBQyxlQUFlLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3pHLElBQUksa0JBQWtCLEVBQUUsUUFBUSxFQUFFLENBQUM7Z0JBQ2xDLE1BQU0sR0FBRyxNQUFNLElBQUEsNkJBQWtCLEVBQUMsa0JBQWtCLENBQUMsUUFBUSxDQUFDLENBQUM7Z0JBQy9ELElBQUksTUFBTSxFQUFFLENBQUM7b0JBQ1osT0FBTyxHQUFHLE1BQU0sSUFBQSxxQ0FBMEIsRUFBQzt3QkFDMUMsS0FBSyxFQUFFOzRCQUNOLGNBQWMsRUFBRSxNQUFNLENBQUMsRUFBRTs0QkFDekIsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFOzRCQUNuQixRQUFRLEVBQUUsSUFBSTt5QkFDZDtxQkFDRCxDQUFDLENBQUM7Z0JBQ0osQ0FBQztZQUNGLENBQUM7WUFDRCxJQUFJLGtCQUFrQixFQUFFLFlBQVksRUFBRSxDQUFDO2dCQUN0QyxVQUFVLEdBQUcsTUFBTSxJQUFBLG9DQUF5QixFQUFDLGtCQUFrQixFQUFFLFlBQVksQ0FBQyxDQUFDO1lBQ2hGLENBQUM7UUFDRixDQUFDO1FBRUQsSUFBSSxDQUFDLGVBQWUsSUFBSSxPQUFPLGdDQUFnQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQzFGLEtBQUs7Z0JBQ0osTUFBTSxDQUFDLGdCQUFpQixDQUFDLGNBQWMsQ0FBQyxXQUFXLEVBQUU7b0JBQ3JELGlEQUFpRDtvQkFDakQsZ0NBQWdDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDOUMsT0FBTyxHQUFHLGdDQUFnQyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3pELElBQUksd0JBQXdCLEdBQUcsbUJBQW1CLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxDQUFDLGVBQWUsRUFBRSxFQUFFLENBQUMsZUFBZSxDQUFDLEtBQUssS0FBSyxLQUFLLENBQUMsQ0FBQyxDQUFDLHFEQUFxRDtZQUM3SyxrQkFBa0IsR0FBRyx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsTUFBTSxJQUFBLHNDQUEyQixFQUFDLHdCQUF3QixDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7UUFDdkgsQ0FBQzthQUFNLElBQUksZUFBZSxFQUFFLENBQUM7WUFDNUIsa0JBQWtCLEdBQUcsZUFBZ0IsQ0FBQztZQUN0QyxLQUFLLEdBQUcsZUFBZSxDQUFDLEtBQUssQ0FBQztZQUM5QixPQUFPLEdBQUcsT0FBTyxDQUFDO1FBQ25CLENBQUM7UUFDRCxJQUFBLDhCQUFlLEVBQUMsTUFBTSxDQUFDLEVBQUUsT0FBTyxDQUFDLHlDQUF5QyxJQUFJLENBQUMsU0FBUyxDQUFDLE9BQU8sQ0FBQyxFQUFFLEVBQUU7WUFDcEcsU0FBUyxFQUFFLFNBQVM7WUFDcEIsR0FBRyxFQUFFO2dCQUNKLE1BQU0sRUFBRSxLQUFLO2dCQUNiLE9BQU8sRUFBRSxPQUFPO2dCQUNoQixHQUFHLEVBQUUsSUFBSSxDQUFDLFNBQVMsQ0FBQyxHQUFHLENBQUM7Z0JBQ3hCLGNBQWMsRUFBRSxXQUFXLEVBQUUsY0FBYztnQkFDM0MsaUJBQWlCLEVBQUUsa0JBQWtCLEVBQUUsaUJBQWlCO2dCQUN4RCxLQUFLLEVBQUUsa0JBQWtCLEVBQUUsS0FBSztnQkFDaEMsV0FBVyxFQUFFLGtCQUFrQixFQUFFLFdBQVc7Z0JBQzVDLFVBQVUsRUFBRSxrQkFBa0IsRUFBRSxVQUFVO2FBQzFDO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsMkJBQVksQ0FBQyxJQUFJLENBQUMsa0NBQWtDLE1BQU0sQ0FBQyxFQUFFLEtBQUssSUFBSSxDQUFDLFNBQVMsQ0FBQyxPQUFPLENBQUMsRUFBRSxFQUFFO1lBQzVGLFNBQVMsRUFBRSxXQUFXO1lBQ3RCLEdBQUcsRUFBRSxFQUFFLE1BQU0sRUFBRSxLQUFLLEVBQUUsY0FBYyxFQUFFLFdBQVcsRUFBRSxjQUFjLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRSxPQUFPLEVBQUUsSUFBSSxFQUFFO1lBQ3BHLE9BQU8sRUFBRTtnQkFDUixPQUFPLEVBQUUsT0FBTztnQkFDaEIsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO2dCQUNuQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO2dCQUM3QyxpQkFBaUIsRUFBRSxrQkFBa0IsRUFBRSxFQUFFO2dCQUN6QyxXQUFXLEVBQUUsa0JBQWtCLEVBQUUsV0FBVztnQkFDNUMsY0FBYyxFQUFFLGdCQUFnQixFQUFFLGNBQWM7Z0JBQ2hELE1BQU0sRUFBRSxNQUFNLENBQUMsTUFBTTtnQkFDckIsZUFBZSxFQUFFLE1BQU0sQ0FBQyxTQUFTO2FBQ2pDO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxrQkFBa0IsRUFBRSxhQUFhLEVBQUUsQ0FBQztZQUN2QyxJQUFJLDhCQUE4QixHQUFHLElBQUksQ0FBQyxLQUFLLENBQzlDLGtCQUFrQixDQUFDLGFBQWEsQ0FBQyxPQUFPLENBQUMsa0JBQVUsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxtQkFBVyxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDLENBQzNILENBQUM7WUFDRixJQUFJLGdCQUFnQixHQUFRLFNBQVMsQ0FBQztZQUN0QyxJQUFJLDJCQUEyQixDQUFDLFFBQVEsQ0FBQyxpQkFBaUIsQ0FBQyxFQUFFLENBQUM7Z0JBQzdELGdCQUFnQixHQUFHLHNCQUFzQixDQUN4QywyQkFBMkIsRUFDM0IsOEJBQThCLEVBQzlCLG1CQUFtQixDQUFDLGFBQWEsSUFBSSxNQUFNLENBQzNDLENBQUM7WUFDSCxDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsZ0JBQWdCLEdBQUcsNkJBQTZCLENBQy9DLElBQUksQ0FBQyxLQUFLLENBQUMsMkJBQTJCLENBQUMsRUFDdkMsOEJBQThCLEVBQzlCLG1CQUFXLEVBQ1gsbUJBQVcsQ0FDWCxDQUFDO1lBQ0gsQ0FBQztZQUNELGtCQUFrQixDQUFDLGFBQWEsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLGdCQUFnQixDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxnQkFBZ0IsQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO2lCQUNySCxPQUFPLENBQUMsNEJBQW9CLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7aUJBQzVELE9BQU8sQ0FBQyw2QkFBcUIsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ2pFLENBQUM7UUFFRCwrQ0FBK0M7UUFDL0MsSUFBSSxLQUFLLElBQUksT0FBTyxJQUFJLGtCQUFrQixFQUFFLENBQUM7WUFDNUMsMkJBQVksQ0FBQyxJQUFJLENBQUMsc0NBQXNDLE1BQU0sQ0FBQyxFQUFFLFFBQVEsS0FBSyxFQUFFLEVBQUU7Z0JBQ2pGLFNBQVMsRUFBRSxXQUFXO2dCQUN0QixHQUFHLEVBQUUsRUFBRSxPQUFPLEVBQUUsTUFBTSxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUU7YUFDdEMsQ0FBQyxDQUFDO1lBQ0gsSUFBSSxxQkFBcUIsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUNyQyxrQkFBa0IsQ0FBQyxhQUFjLENBQUMsT0FBTyxDQUFDLGtCQUFVLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQyxPQUFPLENBQUMsbUJBQVcsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUM1SCxDQUFDO1lBQ0YsZ0VBQWdFO1lBQ2hFLElBQUksc0JBQXNCLEdBQStCLDZCQUE2QixDQUNyRixxQkFBcUIsRUFDckIsT0FBTyxFQUNQLGtCQUFVLEVBQ1YsbUJBQVcsQ0FDWCxDQUFDO1lBQ0Ysa0JBQWtCLENBQUMsVUFBVSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxLQUFLLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxTQUE0QixFQUFFLEVBQUU7Z0JBQ3RHLElBQUksc0JBQXNCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLElBQUEsb0JBQVksRUFBQyxTQUFTLEVBQUUsc0JBQXNCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDbEgsbUJBQW1CLENBQUMsc0JBQXNCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsc0JBQXNCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUM1RyxDQUFDO1lBQ0YsQ0FBQyxDQUFDLENBQUM7WUFDSCxJQUFJLElBQUksR0FBRyxNQUFNLElBQUEsMkJBQWdCLEVBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1lBQ2pELElBQUksVUFBZSxDQUFDO1lBQ3BCLElBQUksSUFBSSxJQUFJLElBQUksQ0FBQyxpQkFBaUIsRUFBRSxDQUFDO2dCQUNwQyxVQUFVLEdBQUcsTUFBTSxJQUFBLHdDQUE2QixFQUFDLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUM3RSxDQUFDO1lBQ0QsTUFBTSxJQUFJLEdBQXdCO2dCQUNqQywrREFBK0Q7Z0JBQy9ELE1BQU0sRUFBRSxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLFVBQVUsRUFBRSxNQUFNLENBQUMsVUFBVSxFQUFFLFFBQVEsRUFBRSxNQUFNLENBQUMsUUFBUSxFQUFFO2dCQUNuRixnQkFBZ0IsRUFBRSxnQkFBZ0I7Z0JBQ2xDLElBQUksRUFBRSxJQUFJO2dCQUNWLFVBQVUsRUFBRSxVQUFVO2dCQUN0QixvQkFBb0IsRUFBRSxVQUFVLEVBQUUsb0JBQW9CLElBQUksRUFBRTtnQkFDNUQsTUFBTSxFQUFFLE1BQU0sQ0FBQyxNQUFNO2dCQUNyQixRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7Z0JBQ25CLFlBQVksRUFBRSxNQUFNLENBQUMsVUFBVSxFQUFFLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztnQkFDakQsVUFBVSxFQUFFLE1BQU0sQ0FBQyxVQUFVO2dCQUM3QixLQUFLLEVBQ0osZ0NBQWdDLENBQUMsT0FBTyxDQUFDLElBQUksZ0NBQWdDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDO29CQUN4RixDQUFDLENBQUMsZ0NBQWdDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDO29CQUM5QyxDQUFDLENBQUMsS0FBSztnQkFDVCxTQUFTLEVBQUUsRUFBRTtnQkFDYixrQkFBa0IsRUFBRSxFQUFFO2dCQUN0QixNQUFNLEVBQUUsbUJBQW1CLEVBQUUsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQztnQkFDekQsS0FBSyxFQUFFLE1BQU0sQ0FBQyxXQUFXO2dCQUN6QixTQUFTLEVBQUU7b0JBQ1YsWUFBWSxFQUFFLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFO29CQUN0QyxTQUFTLEVBQUUsSUFBSSxDQUFDLEdBQUcsRUFBRTtpQkFDckI7Z0JBQ0QsU0FBUyxFQUFFO29CQUNWLFlBQVksRUFBRSxJQUFJLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRTtvQkFDdEMsU0FBUyxFQUFFLElBQUksQ0FBQyxHQUFHLEVBQUU7b0JBQ3JCLEdBQUcsRUFBRSxDQUFDLE1BQWMsRUFBRSxFQUFFO3dCQUN2QixJQUFJLE9BQU8sTUFBTSxLQUFLLFFBQVE7NEJBQUUsT0FBTyxJQUFJLENBQUM7OzRCQUN2QyxPQUFPLGdCQUFNLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUM7b0JBQzlFLENBQUM7b0JBQ0QsTUFBTSxFQUFFLENBQUMsTUFBYyxFQUFFLEVBQUU7d0JBQzFCLE9BQU8sTUFBTSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQyxRQUFRLENBQUMsUUFBUSxDQUFDLENBQUM7b0JBQy9DLENBQUM7b0JBQ0QsTUFBTSxFQUFFLENBQUMsTUFBYyxFQUFFLEVBQUU7d0JBQzFCLElBQUksT0FBTyxNQUFNLEtBQUssUUFBUTs0QkFBRSxPQUFPLElBQUksQ0FBQzs7NEJBQ3ZDLE9BQU8sZ0JBQU0sQ0FBQyxVQUFVLENBQUMsUUFBUSxDQUFDLENBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztvQkFDdEUsQ0FBQztvQkFDRCxVQUFVLEVBQUUsQ0FBQyxNQUFjLEVBQUUsTUFBYyxFQUFFLEVBQUU7d0JBQzlDLElBQUksT0FBTyxNQUFNLEtBQUssUUFBUSxJQUFJLE9BQU8sTUFBTSxLQUFLLFFBQVE7NEJBQUUsT0FBTyxJQUFJLENBQUM7OzRCQUNyRSxPQUFPLGdCQUFNLENBQUMsVUFBVSxDQUFDLFFBQVEsRUFBRSxNQUFNLENBQUMsQ0FBQyxNQUFNLENBQUMsTUFBTSxFQUFFLE1BQU0sQ0FBQyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztvQkFDdEYsQ0FBQztvQkFDRCxrQkFBa0IsRUFBRSxDQUFDLE1BQWMsRUFBRSxFQUFFO3dCQUN0QyxJQUFJLE9BQU8sTUFBTSxLQUFLLFFBQVE7NEJBQUUsT0FBTyxJQUFJLENBQUM7OzRCQUN2QyxPQUFPLGtCQUFrQixDQUFDLE1BQU0sQ0FBQyxDQUFDO29CQUN4QyxDQUFDO29CQUNELFVBQVUsRUFBRSx1QkFBUSxDQUFDLGdCQUFnQjtvQkFDckMsVUFBVSxFQUFFLHVCQUFRLENBQUMsaUJBQWlCO2lCQUN0QztnQkFDRCxTQUFTLEVBQUU7b0JBQ1YsR0FBRyxxQkFBTTtvQkFDVCxHQUFHLHVCQUFRLENBQUMsTUFBTTtvQkFDbEIsR0FBRyxzQkFBTztvQkFDVixPQUFPLEVBQUUsQ0FBQyxHQUFHLElBQVcsRUFBRSxFQUFFO3dCQUMzQixPQUFPLENBQUMsQ0FBQztvQkFDVixDQUFDO29CQUNELE1BQU0sRUFBRSxDQUFDLFNBQWtCLEVBQUUsR0FBRyxJQUFXLEVBQUUsRUFBRTt3QkFDOUMsT0FBTyxJQUFJOzZCQUNULEdBQUcsQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFOzRCQUNaLElBQUksT0FBTyxHQUFHLEtBQUssUUFBUSxFQUFFLENBQUM7Z0NBQzdCLE9BQU8sR0FBRyxDQUFDLFFBQVEsRUFBRSxDQUFDOzRCQUN2QixDQUFDO2lDQUFNLElBQUksT0FBTyxHQUFHLEtBQUssUUFBUSxFQUFFLENBQUM7Z0NBQ3BDLE9BQU8sR0FBRyxDQUFDOzRCQUNaLENBQUM7aUNBQU0sQ0FBQztnQ0FDUCxPQUFPLElBQUksQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLENBQUM7NEJBQzVCLENBQUM7d0JBQ0YsQ0FBQyxDQUFDOzZCQUNELElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztvQkFDbkIsQ0FBQztvQkFDRCxZQUFZLEVBQUUsQ0FBQyxNQUFXLEVBQUUsRUFBRTt3QkFDN0IsT0FBTyxNQUFNLENBQUM7b0JBQ2YsQ0FBQztvQkFDRCxTQUFTLEVBQUUsQ0FBQyxNQUFjLEVBQUUsRUFBRTt3QkFDN0IsT0FBTyxLQUFLLE1BQU0sSUFBSSxDQUFDO29CQUN4QixDQUFDO29CQUNELGNBQWMsRUFBRSxDQUFDLGVBQXVELEVBQUUsUUFBMkIsRUFBRSxFQUFFO3dCQUN4RyxJQUFJLGVBQWUsS0FBSyxJQUFJLEVBQUUsQ0FBQzs0QkFDOUIsSUFBSSxRQUFRLEtBQUssUUFBUTtnQ0FBRSxPQUFPLE9BQU8sQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDO2lDQUNoRCxJQUFJLFFBQVEsS0FBSyxNQUFNO2dDQUFFLE9BQU8sR0FBRyxNQUFNLENBQUMsRUFBRSxJQUFJLFFBQVEsb0JBQW9CLENBQUM7d0JBQ25GLENBQUM7d0JBQ0QsSUFBSSxlQUFlLEtBQUssUUFBUSxFQUFFLENBQUM7NEJBQ2xDLElBQUksUUFBUSxLQUFLLFFBQVE7Z0NBQUUsT0FBTyxXQUFXLEVBQUUsY0FBYyxDQUFDO2lDQUN6RCxJQUFJLFFBQVEsS0FBSyxNQUFNO2dDQUFFLE9BQU8sR0FBRyxNQUFNLENBQUMsRUFBRSxJQUFJLFFBQVEsNEJBQTRCLENBQUM7d0JBQzNGLENBQUM7d0JBQ0QsSUFBSSxlQUFlLEtBQUssU0FBUyxFQUFFLENBQUM7NEJBQ25DLElBQUksUUFBUSxLQUFLLFFBQVE7Z0NBQUUsT0FBTyxXQUFXLEVBQUUsVUFBVSxDQUFDO2lDQUNyRCxJQUFJLFFBQVEsS0FBSyxNQUFNO2dDQUFFLE9BQU8sR0FBRyxNQUFNLENBQUMsRUFBRSxJQUFJLFFBQVEscUJBQXFCLENBQUM7d0JBQ3BGLENBQUM7d0JBQ0QsSUFBSSxlQUFlLEtBQUssUUFBUSxFQUFFLENBQUM7NEJBQ2xDLElBQUksUUFBUSxLQUFLLFFBQVE7Z0NBQUUsT0FBTyxXQUFXLEVBQUUsU0FBUyxDQUFDO2lDQUNwRCxJQUFJLFFBQVEsS0FBSyxNQUFNO2dDQUFFLE9BQU8sR0FBRyxNQUFNLENBQUMsRUFBRSxJQUFJLFFBQVEsb0JBQW9CLENBQUM7d0JBQ25GLENBQUM7b0JBQ0YsQ0FBQztvQkFDRCxVQUFVLEVBQUUsQ0FBQyxLQUFhLEVBQUUsRUFBRTt3QkFDN0IsT0FBTyxFQUFFLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO29CQUN4QixDQUFDO29CQUNELGNBQWMsRUFBRSxDQUFDLEtBQThCLEVBQUUsRUFBRTt3QkFDbEQsT0FBTyxFQUFFLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDO29CQUM1QixDQUFDO29CQUNELGFBQWEsRUFBRSxDQUFDLE1BQTJCLEVBQUUsRUFBRTt3QkFDOUMsT0FBTyxJQUFJLENBQUMsU0FBUyxDQUFDLE1BQU0sQ0FBQyxDQUFDO29CQUMvQixDQUFDO29CQUNELFNBQVMsRUFBRSxDQUFDLE1BQWMsRUFBRSxFQUFFO3dCQUM3QixPQUFPLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUM7b0JBQzNCLENBQUM7aUJBQ0Q7YUFDRCxDQUFDO1lBQ0YsSUFBSSx1QkFBdUIsR0FBK0IsNkJBQTZCLENBQ3RGLHFCQUFxQixFQUNyQixPQUFPLEVBQ1AsbUJBQVcsRUFDWCxtQkFBVyxDQUNYLENBQUM7WUFDRixJQUFJLGFBQWEsR0FBRyxNQUFNLElBQUEsNkJBQXFCLEVBQUMsdUJBQXVCLEVBQUUsTUFBTSxDQUFDLENBQUM7WUFDakYsU0FBUyxHQUFHLGFBQWEsQ0FBQyxTQUFTLENBQUM7WUFDcEMsSUFBSSxhQUFhLENBQUMsU0FBUyxJQUFJLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLEtBQUssYUFBYSxDQUFDLFNBQVMsRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO2dCQUMvRixVQUFVLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxTQUFTLENBQUMsQ0FBQztZQUMxQyxDQUFDO1lBQ0Qsd0ZBQXdGO1lBQ3hGLElBQUksQ0FBQyxTQUFTLElBQUksa0JBQWtCLENBQUMsaUJBQWlCLEVBQUUsQ0FBQztnQkFDeEQsSUFBSSxFQUFFLFlBQVksRUFBRSxNQUFNLEVBQUUsR0FBRyxpQkFBaUIsQ0FBQyxrQkFBa0IsQ0FBQyxpQkFBaUIsRUFBRSxJQUFJLEVBQUUsMEJBQTBCLENBQUMsQ0FBQztnQkFDekgsU0FBUyxHQUFHLFlBQVksQ0FBQztnQkFDekIsa0JBQWtCLENBQUMsaUJBQWlCLEdBQUcsTUFBTSxDQUFDO1lBQy9DLENBQUM7WUFDRCxJQUFJLENBQUMsT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUM7Z0JBQ3pCLElBQUksSUFBSSxHQUFHLE1BQU0sSUFBQSxvQ0FBNEIsRUFBQyxrQkFBa0IsRUFBRSxNQUFNLEVBQUUsU0FBUyxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsQ0FBQyxDQUFDLEdBQUc7Z0JBQ3JHLE1BQU0sR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDO2dCQUN4QixPQUFPLEdBQUcsSUFBSSxDQUFDLE9BQU8sQ0FBQztZQUN4QixDQUFDO1lBQ0QsSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDO2dCQUNiLDJCQUFZLENBQUMsSUFBSSxDQUFDLGtGQUFrRixNQUFNLENBQUMsRUFBRSxFQUFFLEVBQUU7b0JBQ2hILFNBQVMsRUFBRSxRQUFRO29CQUNuQixZQUFZLEVBQUUsUUFBUTtvQkFDdEIsT0FBTyxFQUFFLEVBQUUsT0FBTyxFQUFFO2lCQUNwQixDQUFDLENBQUM7Z0JBQ0gsTUFBTSxHQUFHLE1BQU0sSUFBQSwyQkFBZ0IsRUFBQztvQkFDL0IsSUFBSSxFQUFFO3dCQUNMLFlBQVksRUFBRSxVQUFVLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUUsQ0FBQyxFQUFFLENBQUM7d0JBQzNELFNBQVMsRUFBRSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUM7d0JBQ3RCLE9BQU8sRUFBRSxLQUFLO3dCQUNkLFdBQVcsRUFBRSxJQUFJO3dCQUNqQixNQUFNLEVBQUUsS0FBSzt3QkFDYixlQUFlLEVBQUUsS0FBSzt3QkFDdEIsUUFBUSxFQUFFOzRCQUNULFVBQVUsRUFBRSxVQUFVLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQXFCOzRCQUMzRCxPQUFPLEVBQUUsQ0FBQyxNQUFNLENBQUM7eUJBQ2pCO3FCQUNEO2lCQUNELENBQUMsQ0FBQztZQUNKLENBQUM7WUFDRCxJQUFJLENBQUMsUUFBUSxHQUFHLE1BQU0sQ0FBQyxFQUFFLENBQUM7WUFDMUIsSUFBSSxDQUFDLE1BQU0sR0FBRyxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLFVBQVUsRUFBRSxNQUFNLENBQUMsVUFBVSxFQUFFLE1BQU0sRUFBRSxNQUFNLENBQUMsTUFBTSxFQUFFLENBQUM7WUFDdEYsSUFBSSxZQUFZLEdBQUcsSUFBQSxpQ0FBeUIsRUFBQyxrQkFBa0IsQ0FBQyxLQUFLLEVBQUUsSUFBSSxDQUFDLENBQUMsTUFBTSxDQUFDO1lBQ3BGLElBQUksa0JBQWtCLENBQUMsTUFBTSxFQUFFLENBQUM7Z0JBQy9CLFdBQVcsR0FBRyxNQUFNLElBQUEseUJBQWlCLEVBQ3BDLE1BQU0sQ0FBQyxFQUFFLEVBQ1QsWUFBWSxFQUNaLE9BQU8sRUFDUCxrQkFBa0IsQ0FBQyxFQUFFLEVBQ3JCLFVBQVUsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBRSxDQUFDLEVBQUUsQ0FBQyxFQUM3QyxNQUFNLENBQUMsRUFBRSxFQUNULGtCQUFrQixDQUFDLEdBQUcsSUFBSSxDQUFDLEVBQzNCLE9BQU8sRUFDUCxhQUFhLENBQ2IsQ0FBQztZQUNILENBQUM7WUFDRCwyQkFBWSxDQUFDLElBQUksQ0FBQyxxQkFBcUIsSUFBSSxDQUFDLFNBQVMsQ0FBQyxPQUFPLENBQUMsRUFBRSxFQUFFO2dCQUNqRSxTQUFTLEVBQUUsV0FBVztnQkFDdEIsR0FBRyxFQUFFLEVBQUUsTUFBTSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxPQUFPLEVBQUU7Z0JBQ3RELE9BQU8sRUFBRTtvQkFDUixPQUFPLEVBQUUsT0FBTztvQkFDaEIsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO29CQUNuQixLQUFLLEVBQUUsWUFBWTtvQkFDbkIsV0FBVyxFQUFFLGtCQUFrQixFQUFFLFdBQVc7b0JBQzVDLGNBQWMsRUFBRSxnQkFBZ0IsRUFBRSxjQUFjO2lCQUNoRDthQUNELENBQUMsQ0FBQztZQUNILElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsRUFBRSxPQUFPLENBQUMscUJBQXFCLElBQUksQ0FBQyxTQUFTLENBQUMsT0FBTyxDQUFDLEVBQUUsRUFBRTtnQkFDaEYsU0FBUyxFQUFFLFNBQVM7Z0JBQ3BCLEdBQUcsRUFBRSxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsT0FBTyxFQUFFO2dCQUN0RCxPQUFPLEVBQUU7b0JBQ1IsT0FBTyxFQUFFLE9BQU87b0JBQ2hCLEdBQUcsRUFBRSxHQUFHO29CQUNSLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtvQkFDbkIsS0FBSyxFQUFFLFlBQVk7b0JBQ25CLFdBQVcsRUFBRSxrQkFBa0IsRUFBRSxXQUFXO29CQUM1QyxjQUFjLEVBQUUsZ0JBQWdCLEVBQUUsY0FBYztpQkFDaEQ7YUFDRCxDQUFDLENBQUM7WUFDSCxJQUFJLENBQUMsZ0NBQWdDLENBQUMsZUFBZSxDQUFDLEVBQUUsQ0FBQztnQkFDeEQsZ0NBQWdDLENBQUMsZUFBZSxDQUFDLEdBQUcsQ0FBQyxlQUFlLEVBQUUsV0FBVyxFQUFFLEVBQUUsSUFBSSxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQztZQUN0RyxDQUFDO1lBQ0QsZUFBZSxHQUFHLE1BQU0sMEJBQTBCLENBQ2pELGtCQUFrQixFQUNsQixtQkFBbUIsRUFDbkIsSUFBSSxFQUNKLG1CQUFtQixFQUNuQixnQ0FBZ0MsRUFDaEMsTUFBTSxFQUNOLE1BQU0sRUFDTixVQUFVLEVBQ1YsT0FBTyxFQUNQLGFBQWEsQ0FDYixDQUFDO1lBQ0YsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO2dCQUNqRCxJQUFJLFdBQVcsR0FBd0I7b0JBQ3RDLEdBQUksTUFBTSxDQUFDLFdBQW1DO29CQUM5QyxHQUFHLG1CQUFtQjtpQkFDdEIsQ0FBQztnQkFDRixNQUFNLENBQUMsV0FBVyxHQUFHLFdBQVcsQ0FBQztnQkFDakMsVUFBVTtxQkFDUixNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztxQkFDaEIsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUU7b0JBQ2QsV0FBVyxDQUFDLENBQUUsQ0FBQyxFQUFFLENBQUMsR0FBRzt3QkFDcEIsR0FBRyxXQUFXLENBQUMsQ0FBRSxDQUFDLEVBQUUsQ0FBQzt3QkFDckIsR0FBRyxtQkFBbUI7cUJBQ3RCLENBQUM7Z0JBQ0gsQ0FBQyxDQUFDLENBQUM7Z0JBQ0osSUFBQSwyQkFBZ0IsRUFBQztvQkFDaEIsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxNQUFNLENBQUMsRUFBRTtxQkFDYjtvQkFDRCxJQUFJLEVBQUU7d0JBQ0wsV0FBVyxFQUFFLFdBQVc7cUJBQ3hCO2lCQUNELENBQUMsQ0FBQyxJQUFJLENBQUMsR0FBRyxFQUFFO29CQUNaLElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsRUFBRSxLQUFLLENBQzdCLCtCQUErQixNQUFNLEVBQUUsV0FBVyxZQUFZLE1BQU0sQ0FBQyxFQUFFLGlEQUFpRCxFQUN4SDt3QkFDQyxTQUFTLEVBQUUsY0FBYzt3QkFDekIsR0FBRyxFQUFFOzRCQUNKLGFBQWEsRUFBRSxlQUFlLEVBQUUsRUFBRTs0QkFDbEMsT0FBTyxFQUFFLGVBQWUsRUFBRSxPQUFPOzRCQUNqQyxHQUFHLEVBQUUsZUFBZSxFQUFFLEdBQUc7NEJBQ3pCLFFBQVEsRUFBRSxlQUFlLEVBQUUsUUFBUTs0QkFDbkMsY0FBYyxFQUFFLGVBQWUsRUFBRSxjQUFjO3lCQUMvQzt3QkFDRCxPQUFPLEVBQUU7NEJBQ1IsS0FBSyxFQUFFLFdBQVc7NEJBQ2xCLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTs0QkFDbkIsS0FBSyxFQUFFLFlBQVk7NEJBQ25CLFdBQVcsRUFBRSxNQUFNLEVBQUUsV0FBVzs0QkFDaEMsY0FBYyxFQUFFLE1BQU0sRUFBRSxjQUFjO3lCQUN0QztxQkFDRCxDQUNELENBQUM7Z0JBQ0gsQ0FBQyxDQUFDLENBQUM7WUFDSixDQUFDO1FBQ0YsQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLElBQUksR0FBd0I7Z0JBQ2pDLCtEQUErRDtnQkFDL0QsTUFBTSxFQUFFLE1BQU07Z0JBQ2QsZ0JBQWdCLEVBQUUsZ0JBQWdCO2dCQUNsQyxRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7Z0JBQ25CLFNBQVMsRUFBRTtvQkFDVixZQUFZLEVBQUUsQ0FBQyxNQUFXLEVBQUUsRUFBRTt3QkFDN0IsT0FBTyxNQUFNLENBQUM7b0JBQ2YsQ0FBQztpQkFDRDthQUNELENBQUM7WUFDRixJQUFJLFlBQVksR0FBRyxJQUFBLGlDQUF5QixFQUFDLEtBQUssSUFBSSxnQkFBZ0IsRUFBRSxJQUFJLENBQUMsQ0FBQyxNQUFNLENBQUM7WUFDckYsV0FBVyxHQUFHLE1BQU0sSUFBQSx5QkFBaUIsRUFDcEMsTUFBTSxFQUFFLEVBQUUsRUFDVixZQUFZLEVBQ1osT0FBTyxFQUNQLGtCQUFrQixFQUFFLEVBQUUsRUFDdEIsVUFBVSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFFLENBQUMsRUFBRSxDQUFDLEVBQzdDLE1BQU0sQ0FBQyxFQUFFLEVBQ1Qsa0JBQWtCLEVBQUUsR0FBRyxJQUFJLENBQUMsRUFDNUIsT0FBTyxFQUNQLGFBQWEsQ0FDYixDQUFDO1lBQ0YsSUFBQSw4QkFBZSxFQUFDLE1BQU0sQ0FBQyxFQUFFLE9BQU8sQ0FDL0IsK0VBQStFLElBQUksQ0FBQyxTQUFTLENBQUMsT0FBTyxDQUFDLEVBQUUsRUFDeEc7Z0JBQ0MsU0FBUyxFQUFFLFNBQVM7Z0JBQ3BCLEdBQUcsRUFBRSxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsT0FBTyxFQUFFO2dCQUN2RCxPQUFPLEVBQUU7b0JBQ1IsR0FBRyxFQUFFLElBQUksQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDO29CQUN4QixRQUFRLEVBQUUsTUFBTSxFQUFFLEVBQUU7b0JBQ3BCLEtBQUssRUFBRSxZQUFZO29CQUNuQixXQUFXLEVBQUUsa0JBQWtCLEVBQUUsV0FBVztvQkFDNUMsY0FBYyxFQUFFLGdCQUFnQixFQUFFLGNBQWM7aUJBQ2hEO2FBQ0QsQ0FDRCxDQUFDO1FBQ0gsQ0FBQztRQUNELE9BQU8sRUFBRSxNQUFNLEVBQUUsTUFBTSxFQUFFLFdBQVcsRUFBRSxlQUFlLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxDQUFDO0lBQ2pGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsSUFBSSxZQUFZLEdBQUcsSUFBQSw4QkFBZSxFQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQzNDLElBQUEsMEJBQVcsRUFBQyxFQUFFLEdBQUcsRUFBRSxXQUFXLEVBQUUsS0FBSyxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUM7UUFDdkQsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQTNnQkQsZ0RBMmdCQztBQUVELEtBQUssVUFBVSxrQkFBa0IsQ0FDaEMsTUFBaUMsRUFDakMsVUFBd0UsRUFDeEUsTUFBYyxFQUNkLGFBQWtDLEVBQ2xDLFNBQWMsRUFDZCxlQUFnQztJQUVoQyxJQUFJLE9BQU8sR0FBcUMsSUFBSSxDQUFDO0lBQ3JELElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQztRQUNiLE1BQU0sR0FBRyxNQUFNLElBQUEsMkJBQWdCLEVBQUM7WUFDL0IsSUFBSSxFQUFFO2dCQUNMLFlBQVksRUFBRSxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsU0FBUztnQkFDbkUsU0FBUyxFQUFFLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQztnQkFDdEIsT0FBTyxFQUFFLEtBQUs7Z0JBQ2QsV0FBVyxFQUFFLElBQUk7Z0JBQ2pCLE1BQU0sRUFBRSxLQUFLO2dCQUNiLGVBQWUsRUFBRSxLQUFLO2dCQUN0QixRQUFRLEVBQUU7b0JBQ1QsVUFBVSxFQUFFLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxTQUFTO29CQUMvQyxPQUFPLEVBQUUsQ0FBQyxNQUFNLENBQUM7aUJBQ2pCO2FBQ0Q7U0FDRCxDQUFDLENBQUM7UUFDSCwyQkFBWSxDQUFDLElBQUksQ0FBQyxrQ0FBa0MsTUFBTSxDQUFDLEVBQUUsRUFBRSxFQUFFO1lBQ2hFLFVBQVUsRUFBRSxNQUFNLENBQUMsRUFBRTtZQUNyQixTQUFTLEVBQUUsUUFBUTtZQUNuQixZQUFZLEVBQUUsUUFBUTtZQUN0QixHQUFHLEVBQUU7Z0JBQ0osRUFBRSxFQUFFLE1BQU0sQ0FBQyxFQUFFO2dCQUNiLFdBQVcsRUFBRSxNQUFNLENBQUMsV0FBVztnQkFDL0IsZUFBZSxFQUFFLE1BQU0sQ0FBQyxlQUFlO2dCQUN2QyxVQUFVLEVBQUUsTUFBTSxDQUFDLFVBQVU7Z0JBQzdCLFNBQVMsRUFBRSxNQUFNLENBQUMsU0FBUztnQkFDM0IsU0FBUyxFQUFFLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQzthQUN0QjtTQUNELENBQUMsQ0FBQztJQUNKLENBQUM7SUFDRCxNQUFNLElBQUEsc0NBQTJCLEVBQUM7UUFDakMsSUFBSSxFQUFFO1lBQ0wsUUFBUSxFQUFFLEtBQUs7U0FDZjtRQUNELEtBQUssRUFBRTtZQUNOLFFBQVEsRUFBRSxJQUFJO1lBQ2QscUJBQXFCLEVBQUUsYUFBYSxDQUFDLEVBQUU7WUFDdkMsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO1lBQ25CLFNBQVMsRUFBRTtnQkFDVixNQUFNLEVBQUU7b0JBQ1AsS0FBSyxFQUFFLENBQUMsU0FBUyxJQUFJLFNBQVMsS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsU0FBUztpQkFDdkQ7YUFDRDtTQUNEO0tBQ0QsQ0FBQyxDQUFDO0lBQ0gsMkJBQVksQ0FBQyxJQUFJLENBQUMseURBQXlELE1BQU0sRUFBRSxFQUFFLEVBQUUsRUFBRTtRQUN4RixTQUFTLEVBQUUsUUFBUTtRQUNuQixZQUFZLEVBQUUsZ0JBQWdCO1FBQzlCLEdBQUcsRUFBRSxFQUFFLFFBQVEsRUFBRSxNQUFNLEVBQUUsRUFBRSxFQUFFLFNBQVMsRUFBRSxTQUFTLEVBQUUsZUFBZSxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUU7S0FDdEYsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxHQUFHLE1BQU0sSUFBQSxrQ0FBdUIsRUFBQztRQUN2QyxJQUFJLEVBQUU7WUFDTCxxQkFBcUIsRUFBRSxhQUFhLENBQUMsRUFBRTtZQUN2QyxRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7WUFDbkIsY0FBYyxFQUFFLE1BQU0sQ0FBQyxFQUFFO1lBQ3pCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsU0FBUyxFQUFFO2dCQUNWLEtBQUssRUFBRSxTQUFTO2FBQ2hCO1lBQ0QsV0FBVyxFQUFFLGVBQWUsQ0FBQyxVQUFVO1NBQ3ZDO0tBQ0QsQ0FBQyxDQUFDO0lBQ0gsMkJBQVksQ0FBQyxJQUFJLENBQUMscUNBQXFDLE1BQU0sRUFBRSxFQUFFLEVBQUUsRUFBRTtRQUNwRSxTQUFTLEVBQUUsUUFBUTtRQUNuQixZQUFZLEVBQUUsZ0JBQWdCO1FBQzlCLFVBQVUsRUFBRSxPQUFPLENBQUMsRUFBRTtRQUN0QixHQUFHLEVBQUUsRUFBRSxRQUFRLEVBQUUsTUFBTSxFQUFFLEVBQUUsRUFBRSxTQUFTLEVBQUUsU0FBUyxFQUFFLGVBQWUsRUFBRSxhQUFhLENBQUMsRUFBRSxFQUFFO0tBQ3RGLENBQUMsQ0FBQztJQUNILE9BQU8sRUFBRSxNQUFNLEVBQUUsT0FBTyxFQUFFLENBQUM7QUFDNUIsQ0FBQztBQUVELEtBQUssVUFBVSxpQkFBaUIsQ0FBQyxNQUFpQyxFQUFFLE1BQWMsRUFBRSxhQUFrQyxFQUFFLFNBQWM7SUFDckksSUFBSSxPQUFPLEdBQXFDLElBQUksQ0FBQztJQUNyRCxPQUFPLEdBQUcsTUFBTSxJQUFBLHFDQUEwQixFQUFDO1FBQzFDLEtBQUssRUFBRTtZQUNOLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtZQUNuQixxQkFBcUIsRUFBRSxhQUFhLENBQUMsRUFBRTtZQUN2QyxTQUFTLEVBQUU7Z0JBQ1YsTUFBTSxFQUFFO29CQUNQLEtBQUssRUFBRSxDQUFDLFNBQVMsSUFBSSxTQUFTLEtBQUssQ0FBQyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLFNBQVM7aUJBQ3ZEO2FBQ0Q7WUFDRCxRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0QsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxPQUFPLEVBQUUsQ0FBQztRQUNiLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUNiLE1BQU0sR0FBRyxNQUFNLElBQUEsNkJBQWtCLEVBQUMsT0FBTyxDQUFDLGNBQWMsQ0FBQyxDQUFDO1FBQzNELENBQUM7UUFDRCxJQUFJLE1BQU0sRUFBRSxDQUFDO1lBQ1osTUFBTSxJQUFBLGtDQUF1QixFQUFDO2dCQUM3QixvR0FBb0c7Z0JBQ3BHLElBQUksRUFBRTtvQkFDTCxRQUFRLEVBQUUsS0FBSztpQkFDZjtnQkFDRCxLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLE9BQU8sQ0FBQyxFQUFFO2lCQUNkO2FBQ0QsQ0FBQyxDQUFDO1lBQ0gsMkJBQVksQ0FBQyxJQUFJLENBQUMseURBQXlELE1BQU0sRUFBRSxFQUFFLEVBQUUsRUFBRTtnQkFDeEYsU0FBUyxFQUFFLFFBQVE7Z0JBQ25CLFlBQVksRUFBRSxnQkFBZ0I7Z0JBQzlCLFVBQVUsRUFBRSxPQUFPLENBQUMsRUFBRTtnQkFDdEIsR0FBRyxFQUFFLEVBQUUsUUFBUSxFQUFFLE1BQU0sRUFBRSxFQUFFLEVBQUUsU0FBUyxFQUFFLFNBQVMsRUFBRSxlQUFlLEVBQUUsYUFBYSxDQUFDLEVBQUUsRUFBRTthQUN0RixDQUFDLENBQUM7WUFDSCxJQUFJLFFBQVEsR0FBRyxNQUFNLElBQUEsb0NBQXlCLEVBQUM7Z0JBQzlDLEtBQUssRUFBRTtvQkFDTixRQUFRLEVBQUUsSUFBSTtvQkFDZCxjQUFjLEVBQUUsTUFBTSxDQUFDLEVBQUU7aUJBQ3pCO2FBQ0QsQ0FBQyxDQUFDO1lBQ0gsSUFBSSxRQUFRLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDO2dCQUMzQixNQUFNLElBQUEsMkJBQWdCLEVBQUM7b0JBQ3RCLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsTUFBTSxDQUFDLEVBQUU7cUJBQ2I7b0JBQ0QsSUFBSSxFQUFFO3dCQUNMLE1BQU0sRUFBRSxLQUFLO3dCQUNiLE9BQU8sRUFBRSxLQUFLO3FCQUNkO2lCQUNELENBQUMsQ0FBQztnQkFDSCwyQkFBWSxDQUFDLElBQUksQ0FBQyw0QkFBNEIsTUFBTSxFQUFFLEVBQUUsRUFBRSxFQUFFO29CQUMzRCxTQUFTLEVBQUUsUUFBUTtvQkFDbkIsWUFBWSxFQUFFLFFBQVE7b0JBQ3RCLEdBQUcsRUFBRSxFQUFFLFFBQVEsRUFBRSxNQUFNLEVBQUUsRUFBRSxFQUFFLFNBQVMsRUFBRSxTQUFTLEVBQUUsZUFBZSxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUU7aUJBQ3RGLENBQUMsQ0FBQztZQUNKLENBQUM7UUFDRixDQUFDO0lBQ0YsQ0FBQztJQUVELE9BQU8sRUFBRSxNQUFNLEVBQUUsT0FBTyxFQUFFLENBQUM7QUFDNUIsQ0FBQztBQUVELEtBQUssVUFBVSxtQkFBbUIsQ0FBQyxNQUFpQyxFQUFFLE1BQWMsRUFBRSxhQUFrQyxFQUFFLFNBQWM7SUFDdkksSUFBSSxPQUFPLEdBQXFDLElBQUksQ0FBQztJQUNyRCxPQUFPLEdBQUcsTUFBTSxJQUFBLHFDQUEwQixFQUFDO1FBQzFDLEtBQUssRUFBRTtZQUNOLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtZQUNuQixxQkFBcUIsRUFBRSxhQUFhLENBQUMsRUFBRTtZQUN2QyxTQUFTLEVBQUU7Z0JBQ1YsTUFBTSxFQUFFO29CQUNQLEtBQUssRUFBRSxTQUFTO2lCQUNoQjthQUNEO1lBQ0QsUUFBUSxFQUFFLElBQUk7U0FDZDtLQUNELENBQUMsQ0FBQztJQUNILElBQUksT0FBTyxFQUFFLENBQUM7UUFDYixNQUFNLEdBQUcsQ0FBQyxNQUFNLElBQUEsNkJBQWtCLEVBQUMsT0FBTyxDQUFDLGNBQWMsQ0FBQyxDQUFFLENBQUM7SUFDOUQsQ0FBQztJQUNELDJCQUFZLENBQUMsSUFBSSxDQUFDLDJDQUEyQyxNQUFNLEVBQUUsRUFBRSxFQUFFLEVBQUU7UUFDMUUsU0FBUyxFQUFFLE1BQU07UUFDakIsWUFBWSxFQUFFLGdCQUFnQjtRQUM5QixHQUFHLEVBQUUsRUFBRSxRQUFRLEVBQUUsTUFBTSxFQUFFLEVBQUUsRUFBRSxTQUFTLEVBQUUsU0FBUyxFQUFFLGVBQWUsRUFBRSxhQUFhLENBQUMsRUFBRSxFQUFFO0tBQ3RGLENBQUMsQ0FBQztJQUNILE9BQU8sRUFBRSxNQUFNLEVBQUUsT0FBTyxFQUFFLENBQUM7QUFDNUIsQ0FBQztBQUVNLE1BQU0sNEJBQTRCLEdBQUcsS0FBSyxFQUNoRCxlQUFnQyxFQUNoQyxNQUFjLEVBQ2QsWUFBaUIsSUFBSSxFQUNyQixVQUE2RCxFQUM3RCxNQUFzQixFQUNyQixFQUFFO0lBQ0gsSUFBSSxPQUF5QyxDQUFDO0lBQzlDLElBQUksYUFBeUcsQ0FBQztJQUM5RyxJQUFJLGFBQXFELENBQUM7SUFDMUQsSUFBSSxlQUFlLENBQUMsZUFBZSxFQUFFLENBQUM7UUFDckMseUZBQXlGO1FBQ3pGLDBHQUEwRztRQUMxRyxhQUFhLEdBQUcsTUFBTSxJQUFBLDJDQUFnQyxFQUFDO1lBQ3RELEtBQUssRUFBRTtnQkFDTixFQUFFLEVBQUUsZUFBZSxDQUFDLGVBQWUsRUFBRSw4TEFBOEw7YUFDbk87U0FDRCxDQUFDLENBQUM7UUFFSCxhQUFhLEdBQUcsTUFBTSxJQUFBLHFDQUEwQixFQUFDO1lBQ2hELEtBQUssRUFBRTtnQkFDTixRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7Z0JBQ25CLFFBQVEsRUFBRSxJQUFJO2dCQUNkLFNBQVMsRUFBRTtvQkFDVixNQUFNLEVBQUU7d0JBQ1AsS0FBSyxFQUFFLElBQUk7cUJBQ1g7aUJBQ0Q7YUFDRDtZQUNELE9BQU8sRUFBRTtnQkFDUixtQkFBbUIsRUFBRSxJQUFJO2FBQ3pCO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsTUFBTSxtQkFBbUIsR0FBRyxhQUFhLEVBQUUsbUJBQW1CLEVBQUUsRUFBRTtZQUNqRSxDQUFDLENBQUMsTUFBTSxJQUFBLDBDQUErQixFQUFDLGFBQWEsRUFBRSxtQkFBbUIsRUFBRSxFQUFFLENBQUM7WUFDL0UsQ0FBQyxDQUFDLElBQUksQ0FBQztRQUNSLElBQUksYUFBYSxJQUFJLElBQUksQ0FBQyxHQUFHLEVBQUUsR0FBRyxDQUFDLGFBQWEsQ0FBQyxTQUFTLENBQUMsT0FBTyxFQUFFLElBQUksQ0FBQyxDQUFDLEdBQUcsQ0FBQyxtQkFBbUIsRUFBRSxPQUFPLElBQUksQ0FBQyxDQUFDLEdBQUcsSUFBSSxFQUFFLENBQUM7WUFDekgsSUFBQSxrQ0FBdUIsRUFBQztnQkFDdkIsSUFBSSxFQUFFO29CQUNMLFFBQVEsRUFBRSxLQUFLO2lCQUNmO2dCQUNELEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsYUFBYSxDQUFDLEVBQUU7aUJBQ3BCO2FBQ0QsQ0FBQyxDQUFDO1FBQ0osQ0FBQztRQUVELElBQUksQ0FBQyxhQUFhLEVBQUUsQ0FBQztZQUNwQixPQUFPLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxhQUFhLEVBQUUsU0FBUyxFQUFFLE1BQU0sRUFBRSxDQUFDO1FBQ3JFLENBQUM7UUFFRCxJQUFJLGVBQWUsQ0FBQyxFQUFFLEtBQUssYUFBYSxDQUFDLEtBQUssRUFBRSxDQUFDO1lBQ2hELENBQUMsRUFBRSxNQUFNLEVBQUUsTUFBTSxFQUFFLE9BQU8sRUFBRSxPQUFPLEVBQUUsR0FBRyxNQUFNLGtCQUFrQixDQUFDLE1BQU0sRUFBRSxVQUFVLEVBQUUsTUFBTSxFQUFFLGFBQWEsRUFBRSxTQUFTLEVBQUUsZUFBZSxDQUFDLENBQUMsQ0FBQztRQUMxSSxDQUFDO2FBQU0sSUFBSSxlQUFlLENBQUMsRUFBRSxLQUFLLGFBQWEsQ0FBQyxJQUFJLEVBQUUsQ0FBQztZQUN0RCxDQUFDLEVBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsT0FBTyxFQUFFLEdBQUcsTUFBTSxpQkFBaUIsQ0FBQyxNQUFNLEVBQUUsTUFBTSxFQUFFLGFBQWEsRUFBRSxTQUFTLENBQUMsQ0FBQyxDQUFDO1FBQzVHLENBQUM7YUFBTSxJQUFJLGFBQWEsQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDLGVBQWUsQ0FBQyxFQUFFLENBQUMsSUFBSSxDQUFDLFNBQVMsSUFBSSxTQUFTLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUNqRyxDQUFDLEVBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsT0FBTyxFQUFFLEdBQUcsTUFBTSxtQkFBbUIsQ0FBQyxNQUFNLEVBQUUsTUFBTSxFQUFFLGFBQWEsRUFBRSxTQUFTLENBQUMsQ0FBQyxDQUFDO1FBQzlHLENBQUM7UUFDRCxJQUFJLE9BQU8sSUFBSSxhQUFhLElBQUksSUFBSSxDQUFDLEdBQUcsRUFBRSxHQUFHLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxPQUFPLEVBQUUsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLGFBQWEsQ0FBQyxPQUFPLElBQUksQ0FBQyxDQUFDLEdBQUcsSUFBSSxFQUFFLENBQUM7WUFDdkgsSUFBQSxrQ0FBdUIsRUFBQztnQkFDdkIsSUFBSSxFQUFFO29CQUNMLFFBQVEsRUFBRSxLQUFLO2lCQUNmO2dCQUNELEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsT0FBTyxDQUFDLEVBQUU7aUJBQ2Q7YUFDRCxDQUFDLENBQUM7UUFDSixDQUFDO0lBQ0YsQ0FBQztJQUVELE9BQU8sRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFLGFBQWEsRUFBRSxTQUFTLEVBQUUsTUFBTSxFQUFFLENBQUM7QUFDckUsQ0FBQyxDQUFDO0FBdkVXLFFBQUEsNEJBQTRCLGdDQXVFdkM7QUFFRixTQUFTLGdCQUFnQixDQUFDLFVBQWtCO0lBQzNDLElBQUksV0FBVyxHQUFhLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO0lBQ3BFLE1BQU0sV0FBVyxHQUFXLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLGlDQUFpQztJQUM3RSxJQUFJLENBQUMsV0FBVztRQUFFLE9BQU8sRUFBRSxDQUFDO0lBRTVCLE1BQU0sT0FBTyxHQUFHLG1CQUFtQixDQUFDO0lBQ3BDLE1BQU0sS0FBSyxHQUF3QixFQUFFLENBQUM7SUFDdEMsV0FBVyxDQUFDLE9BQU8sQ0FBQyxPQUFPLEVBQUUsQ0FBQyxLQUFhLEVBQUUsR0FBVyxFQUFFLEtBQWEsRUFBRSxFQUFFO1FBQzFFLEtBQUssQ0FBQyxHQUFHLENBQUMsR0FBRyxrQkFBa0IsQ0FBQyxLQUFLLElBQUksRUFBRSxDQUFDLENBQUM7UUFDN0MsT0FBTyxLQUFLLENBQUM7SUFDZCxDQUFDLENBQUMsQ0FBQztJQUNILE9BQU8sRUFBRSxLQUFLLEVBQUUsVUFBVSxFQUFFLFdBQVcsRUFBRSxDQUFDO0FBQzNDLENBQUM7QUFFTSxNQUFNLGdCQUFnQixHQUFHLENBQUMsRUFBVSxFQUFFLE1BQTJCLEVBQUUsRUFBRTtJQUMzRSxJQUFJLEVBQUUsQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUN0QixJQUFJLEVBQUUsS0FBSyxFQUFFLFVBQVUsRUFBRSxHQUEyRCxnQkFBZ0IsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUN6RyxJQUFJLFVBQVUsSUFBSSxVQUFVLENBQUMsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUM7WUFDekQsSUFBSSxTQUFTLEdBQUcsTUFBTSxDQUFDLFVBQVUsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFzQixFQUFFLEVBQUU7Z0JBQ2pFLEtBQUssSUFBSSxDQUFDLElBQUksS0FBSyxFQUFFLENBQUM7b0JBQ3JCLElBQUksQ0FBQyxLQUFLLEtBQUssRUFBRSxDQUFDO3dCQUNqQixJQUFJLG1CQUFtQixHQUFHLE1BQU0sQ0FBQyxVQUFVLENBQUMsb0JBQW9CLENBQUMsSUFBSSxDQUFDLENBQUMsbUJBQXdDLEVBQUUsRUFBRSxDQUNsSCxtQkFBbUIsQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLEtBQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUNoRCxDQUFDO3dCQUNGLElBQUksQ0FBQyxDQUFDLGVBQWUsS0FBSyxtQkFBbUIsRUFBRSxlQUFlLEVBQUUsQ0FBQzs0QkFDaEUsT0FBTyxLQUFLLENBQUM7d0JBQ2QsQ0FBQztvQkFDRixDQUFDO3lCQUFNLElBQUksS0FBSyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO3dCQUM3QixPQUFPLEtBQUssQ0FBQztvQkFDZCxDQUFDO2dCQUNGLENBQUM7Z0JBQ0QsT0FBTyxJQUFJLENBQUM7WUFDYixDQUFDLENBQUMsQ0FBQztZQUNILElBQUksU0FBUyxFQUFFLENBQUM7Z0JBQ2YsNklBQTZJO2dCQUM3SSxNQUFNLENBQUMsU0FBUyxHQUFHLFNBQVMsQ0FBQztnQkFDN0IsRUFBRSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUNwQixDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHdHQUF3RyxFQUN4Ryx5QkFBVSxDQUFDLHVCQUF1QixDQUNsQyxDQUFDO1lBQ0gsQ0FBQztRQUNGLENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxFQUFFLENBQUM7QUFDWCxDQUFDLENBQUM7QUFoQ1csUUFBQSxnQkFBZ0Isb0JBZ0MzQjtBQUVGLFNBQWdCLG9CQUFvQixDQUFDLEdBQVc7SUFDL0MsSUFBSSxZQUFZLEdBQWEsRUFBRSxDQUFDO0lBQ2hDLElBQUksV0FBVyxHQUFhLEVBQUUsQ0FBQztJQUMvQixJQUFJLE9BQU8sR0FBYSxFQUFFLENBQUM7SUFFM0IsR0FBRyxHQUFHLEdBQUcsQ0FBQyxJQUFJLEVBQUUsQ0FBQztJQUNqQixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsR0FBRyxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRSxDQUFDO1FBQ3JDLElBQUksSUFBSSxHQUFHLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNsQixJQUFJLENBQUMsSUFBSSxLQUFLLEdBQUcsSUFBSSxJQUFJLEtBQUssR0FBRyxDQUFDLElBQUksR0FBRyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztZQUMxRCxZQUFZLENBQUMsSUFBSSxDQUFDLElBQUksR0FBRyxHQUFHLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDckMsV0FBVyxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUNyQixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsV0FBVyxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRSxDQUFDO2dCQUM3QyxXQUFXLENBQUMsQ0FBQyxDQUFDLElBQUksSUFBSSxHQUFHLEdBQUcsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7WUFDckMsQ0FBQztZQUNELENBQUMsSUFBSSxDQUFDLENBQUM7UUFDUixDQUFDO2FBQU0sSUFBSSxJQUFJLEtBQUssR0FBRyxFQUFFLENBQUM7WUFDekIsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLFdBQVcsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQztnQkFDN0MsV0FBVyxDQUFDLENBQUMsQ0FBQyxJQUFJLElBQUksQ0FBQztZQUN4QixDQUFDO1lBQ0QsWUFBWSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztRQUN6QixDQUFDO2FBQU0sSUFBSSxJQUFJLEtBQUssR0FBRyxFQUFFLENBQUM7WUFDekIsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLFdBQVcsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQztnQkFDN0MsV0FBVyxDQUFDLENBQUMsQ0FBQyxJQUFJLElBQUksQ0FBQztZQUN4QixDQUFDO1lBQ0QsSUFBSSxZQUFZLENBQUMsWUFBWSxDQUFDLE1BQU0sR0FBRyxDQUFDLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztnQkFDbkQsWUFBWSxDQUFDLEdBQUcsRUFBRSxDQUFDO1lBQ3BCLENBQUM7aUJBQU0sSUFBSSxZQUFZLENBQUMsWUFBWSxDQUFDLE1BQU0sR0FBRyxDQUFDLENBQUMsS0FBSyxJQUFJLElBQUksWUFBWSxDQUFDLFlBQVksQ0FBQyxNQUFNLEdBQUcsQ0FBQyxDQUFDLEtBQUssSUFBSSxFQUFFLENBQUM7Z0JBQzdHLFlBQVksQ0FBQyxHQUFHLEVBQUUsQ0FBQztnQkFDbkIsSUFBSSxTQUFTLEdBQUcsV0FBVyxDQUFDLEdBQUcsRUFBRSxDQUFDO2dCQUNsQyxJQUFJLFNBQVM7b0JBQUUsT0FBTyxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztZQUN4QyxDQUFDO1FBQ0YsQ0FBQzthQUFNLENBQUM7WUFDUCxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsV0FBVyxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRSxDQUFDO2dCQUM3QyxXQUFXLENBQUMsQ0FBQyxDQUFDLElBQUksSUFBSSxDQUFDO1lBQ3hCLENBQUM7UUFDRixDQUFDO0lBQ0YsQ0FBQztJQUVELE9BQU8sV0FBVyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUMvQixJQUFJLFNBQVMsR0FBRyxXQUFXLENBQUMsR0FBRyxFQUFFLENBQUM7UUFDbEMsSUFBSSxTQUFTO1lBQUUsT0FBTyxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztJQUN4QyxDQUFDO0lBRUQsT0FBTyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztJQUV6QixPQUFPLE9BQU8sQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLENBQUM7QUFDaEMsQ0FBQztBQTlDRCxvREE4Q0M7QUFFRCxTQUFTLFdBQVcsQ0FBQyxRQUFnQjtJQUNwQyxNQUFNLE1BQU0sR0FBVSxFQUFFLENBQUM7SUFDekIsSUFBSSxPQUFPLEdBQVcsRUFBRSxDQUFDO0lBQ3pCLElBQUksZ0JBQWdCLEdBQVcsQ0FBQyxDQUFDO0lBRWpDLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxRQUFRLENBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxFQUFFLENBQUM7UUFDMUMsTUFBTSxJQUFJLEdBQUcsUUFBUSxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBRXpCLElBQUksSUFBSSxLQUFLLEdBQUcsSUFBSSxnQkFBZ0IsS0FBSyxDQUFDLEVBQUUsQ0FBQztZQUM1QyxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1lBQ3JCLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxDQUFDO2FBQU0sQ0FBQztZQUNQLE9BQU8sSUFBSSxJQUFJLENBQUM7WUFDaEIsSUFBSSxJQUFJLEtBQUssR0FBRyxFQUFFLENBQUM7Z0JBQ2xCLGdCQUFnQixFQUFFLENBQUM7WUFDcEIsQ0FBQztpQkFBTSxJQUFJLElBQUksS0FBSyxHQUFHLEVBQUUsQ0FBQztnQkFDekIsZ0JBQWdCLEVBQUUsQ0FBQztZQUNwQixDQUFDO1FBQ0YsQ0FBQztJQUNGLENBQUM7SUFFRCxJQUFJLE9BQU8sRUFBRSxDQUFDO1FBQ2IsTUFBTSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQztJQUN0QixDQUFDO0lBRUQsT0FBTyxNQUFNLENBQUM7QUFDZixDQUFDO0FBRUQsU0FBUyx3QkFBd0IsQ0FBQyxHQUFXO0lBQzVDLDJEQUEyRDtJQUMzRCxNQUFNLEtBQUssR0FBRyw2Q0FBNkMsQ0FBQztJQUU1RCx5Q0FBeUM7SUFDekMsTUFBTSxPQUFPLEdBQUcsR0FBRyxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUVqQyxJQUFJLE9BQU8sRUFBRSxDQUFDO1FBQ2IsTUFBTSxZQUFZLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ2hDLE1BQU0sYUFBYSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUVqQyxrRkFBa0Y7UUFDbEYsTUFBTSxVQUFVLEdBQVUsRUFBRSxDQUFDO1FBQzdCLElBQUksU0FBUyxHQUFXLEVBQUUsQ0FBQztRQUMzQixJQUFJLFFBQVEsR0FBWSxLQUFLLENBQUM7UUFDOUIsSUFBSSxjQUFjLEdBQVksS0FBSyxDQUFDO1FBQ3BDLElBQUksTUFBTSxHQUFXLENBQUMsQ0FBQztRQUN2QixJQUFJLE9BQU8sR0FBVyxDQUFDLENBQUM7UUFFeEIsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLGFBQWEsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQztZQUMvQyxNQUFNLElBQUksR0FBRyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFFOUIsSUFBSSxJQUFJLEtBQUssR0FBRyxJQUFJLENBQUMsUUFBUSxJQUFJLENBQUMsY0FBYyxJQUFJLE1BQU0sS0FBSyxDQUFDLElBQUksT0FBTyxLQUFLLENBQUMsRUFBRSxDQUFDO2dCQUNuRixVQUFVLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDO2dCQUNsQyxTQUFTLEdBQUcsRUFBRSxDQUFDO1lBQ2hCLENBQUM7aUJBQU0sQ0FBQztnQkFDUCxTQUFTLElBQUksSUFBSSxDQUFDO2dCQUVsQixJQUFJLElBQUksS0FBSyxHQUFHLElBQUksQ0FBQyxjQUFjLEVBQUUsQ0FBQztvQkFDckMsUUFBUSxHQUFHLENBQUMsUUFBUSxDQUFDO2dCQUN0QixDQUFDO3FCQUFNLElBQUksSUFBSSxLQUFLLEdBQUcsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDO29CQUN0QyxjQUFjLEdBQUcsQ0FBQyxjQUFjLENBQUM7Z0JBQ2xDLENBQUM7cUJBQU0sSUFBSSxJQUFJLEtBQUssR0FBRyxJQUFJLENBQUMsUUFBUSxJQUFJLENBQUMsY0FBYyxFQUFFLENBQUM7b0JBQ3pELElBQUksT0FBTyxLQUFLLENBQUMsRUFBRSxDQUFDO3dCQUNuQixNQUFNLEVBQUUsQ0FBQztvQkFDVixDQUFDO2dCQUNGLENBQUM7cUJBQU0sSUFBSSxJQUFJLEtBQUssR0FBRyxJQUFJLENBQUMsUUFBUSxJQUFJLENBQUMsY0FBYyxFQUFFLENBQUM7b0JBQ3pELElBQUksT0FBTyxLQUFLLENBQUMsRUFBRSxDQUFDO3dCQUNuQixNQUFNLEVBQUUsQ0FBQztvQkFDVixDQUFDO2dCQUNGLENBQUM7cUJBQU0sSUFBSSxJQUFJLEtBQUssR0FBRyxJQUFJLENBQUMsUUFBUSxJQUFJLENBQUMsY0FBYyxFQUFFLENBQUM7b0JBQ3pELElBQUksTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDO3dCQUNsQixPQUFPLEVBQUUsQ0FBQztvQkFDWCxDQUFDO2dCQUNGLENBQUM7cUJBQU0sSUFBSSxJQUFJLEtBQUssR0FBRyxJQUFJLENBQUMsUUFBUSxJQUFJLENBQUMsY0FBYyxFQUFFLENBQUM7b0JBQ3pELElBQUksTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDO3dCQUNsQixPQUFPLEVBQUUsQ0FBQztvQkFDWCxDQUFDO2dCQUNGLENBQUM7WUFDRixDQUFDO1FBQ0YsQ0FBQztRQUVELElBQUksU0FBUyxLQUFLLEVBQUUsRUFBRSxDQUFDO1lBQ3RCLFVBQVUsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLElBQUksRUFBRSxDQUFDLENBQUM7UUFDbkMsQ0FBQztRQUVELDBEQUEwRDtRQUMxRCxNQUFNLGdCQUFnQixHQUFHLFVBQVUsQ0FBQyxHQUFHLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRTtZQUNqRCxLQUFLLEdBQUcsS0FBSyxDQUFDLElBQUksRUFBRSxDQUFDO1lBQ3JCLGlDQUFpQztZQUNqQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUM7Z0JBQ25CLE9BQU8sVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQzFCLENBQUM7WUFDRCw2QkFBNkI7aUJBQ3hCLElBQUksS0FBSyxDQUFDLFdBQVcsRUFBRSxLQUFLLE1BQU0sRUFBRSxDQUFDO2dCQUN6QyxPQUFPLElBQUksQ0FBQztZQUNiLENBQUM7WUFDRCxzREFBc0Q7aUJBQ2pELElBQUksQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLEdBQUcsQ0FBQyxJQUFJLEtBQUssQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsR0FBRyxDQUFDLElBQUksS0FBSyxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxFQUFFLENBQUM7Z0JBQzNHLE9BQU8sS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLGdCQUFnQjtZQUM1QyxDQUFDO1lBQ0QscUNBQXFDO2lCQUNoQyxDQUFDO2dCQUNMLElBQUksQ0FBQztvQkFDSiw2QkFBNkI7b0JBQzdCLE9BQU8sSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztnQkFDMUIsQ0FBQztnQkFBQyxPQUFPLENBQUMsRUFBRSxDQUFDO29CQUNaLG1EQUFtRDtvQkFDbkQsT0FBTyxLQUFLLENBQUM7Z0JBQ2QsQ0FBQztZQUNGLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztRQUVILE9BQU87WUFDTixZQUFZLEVBQUUsWUFBWTtZQUMxQixVQUFVLEVBQUUsZ0JBQWdCO1NBQzVCLENBQUM7SUFDSCxDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU87WUFDTixZQUFZLEVBQUUsSUFBSTtZQUNsQixVQUFVLEVBQUUsSUFBSTtTQUNoQixDQUFDLENBQUMsaUJBQWlCO0lBQ3JCLENBQUM7QUFDRixDQUFDO0FBRU0sTUFBTSx3QkFBd0IsR0FBRyxDQUFDLE1BQWMsRUFBRSxFQUFFO0lBQzFELE9BQU8sTUFBTSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDO1FBQy9CLElBQUksS0FBSyxHQUFHLE1BQU0sQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUM7UUFDbEMsSUFBSSxVQUFVLEdBQUcsS0FBSyxHQUFHLENBQUMsQ0FBQztRQUMzQixJQUFJLFFBQVEsR0FBRyxLQUFLLEdBQUcsQ0FBQyxDQUFDO1FBQ3pCLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQztRQUNkLElBQUksTUFBTSxHQUFHLENBQUMsQ0FBQztRQUNmLElBQUksTUFBTSxDQUFDLFVBQVUsQ0FBQyxLQUFLLEdBQUcsRUFBRSxDQUFDO1lBQ2hDLEtBQUssRUFBRSxDQUFDO1FBQ1QsQ0FBQzthQUFNLElBQUksTUFBTSxDQUFDLFVBQVUsQ0FBQyxLQUFLLEdBQUcsRUFBRSxDQUFDO1lBQ3ZDLE1BQU0sRUFBRSxDQUFDO1FBQ1YsQ0FBQztRQUNELE9BQU8sUUFBUSxHQUFHLE1BQU0sQ0FBQyxNQUFNLElBQUksQ0FBQyxDQUFDLEtBQUssS0FBSyxDQUFDLElBQUksTUFBTSxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDbkUsUUFBUSxFQUFFLENBQUM7WUFDWCxJQUFJLE1BQU0sQ0FBQyxRQUFRLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztnQkFDOUIsS0FBSyxFQUFFLENBQUM7WUFDVCxDQUFDO2lCQUFNLElBQUksTUFBTSxDQUFDLFFBQVEsQ0FBQyxLQUFLLEdBQUcsRUFBRSxDQUFDO2dCQUNyQyxNQUFNLEVBQUUsQ0FBQztZQUNWLENBQUM7aUJBQU0sSUFBSSxNQUFNLENBQUMsUUFBUSxDQUFDLEtBQUssR0FBRyxFQUFFLENBQUM7Z0JBQ3JDLEtBQUssRUFBRSxDQUFDO1lBQ1QsQ0FBQztpQkFBTSxJQUFJLE1BQU0sQ0FBQyxRQUFRLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztnQkFDckMsTUFBTSxFQUFFLENBQUM7WUFDVixDQUFDO1FBQ0YsQ0FBQztRQUNELElBQUksS0FBSyxLQUFLLENBQUMsSUFBSSxNQUFNLEtBQUssQ0FBQyxFQUFFLENBQUM7WUFDakMsSUFBSSxZQUFZLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxVQUFVLEVBQUUsUUFBUSxHQUFHLENBQUMsQ0FBQyxDQUFDO1lBQzFELE1BQU0sR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLEtBQUssR0FBRyxZQUFZLEVBQUUsWUFBWSxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQzFFLENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxNQUFNLENBQUM7QUFDZixDQUFDLENBQUM7QUE5QlcsUUFBQSx3QkFBd0IsNEJBOEJuQztBQUVGOzs7Ozs7Ozs7Ozs7R0FZRyxDQUFDLGVBQWU7QUFDWixNQUFNLHlCQUF5QixHQUFHLENBQ3hDLFdBQW1CLEVBQ25CLGVBQW9DLEVBQUUsRUFDdEMsY0FBbUMsRUFBRSxFQUNyQyxVQUdJLEVBQUUsRUFDcUYsRUFBRTtJQUM3RixJQUFJLGNBQWMsR0FBd0IsRUFBRSxDQUFDO0lBQzdDLElBQUksVUFBVSxHQUF3QixFQUFFLENBQUM7SUFFekMsU0FBUyxRQUFRLENBQUMsS0FBYSxFQUFFLEVBQVU7UUFDMUMsSUFBSSxjQUFjLEdBQVEsRUFBRSxDQUFDO1FBQzdCLElBQUksTUFBTSxHQUFHLEtBQUssQ0FBQyxVQUFVLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO1FBQ2hFLElBQUksRUFBRSxDQUFDLFFBQVEsQ0FBQyxhQUFhLENBQUMsRUFBRSxDQUFDO1lBQ2hDLEVBQUUsR0FBRyxFQUFFLENBQUMsT0FBTyxDQUFDLGFBQWEsRUFBRSxFQUFFLENBQUMsQ0FBQztRQUNwQyxDQUFDO1FBQ0QsRUFBRSxHQUFHLElBQUEsd0JBQWdCLEVBQUMsRUFBRSxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBQ2xDLElBQUksTUFBTSxHQUFhLFdBQVcsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUN2QyxJQUFJLFdBQVcsR0FBYSxFQUFFLENBQUM7UUFDL0IsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLE1BQU0sQ0FBQyxNQUFNLEVBQUUsRUFBRSxDQUFDLEVBQUUsQ0FBQztZQUN4QyxXQUFXLEdBQUcsRUFBRSxDQUFDO1lBQ2pCLE1BQU0sQ0FBQyxDQUFDLENBQUMsR0FBRyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLFlBQVksRUFBRSxDQUFDLEtBQWEsRUFBRSxFQUFVLEVBQUUsRUFBRTtnQkFDekUsV0FBVyxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUMsQ0FBQztnQkFDckIsT0FBTyxFQUFFLENBQUM7WUFDWCxDQUFDLENBQUMsQ0FBQztZQUNILElBQUksQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDO2dCQUNiLElBQUksTUFBTSxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyw0QkFBNEIsQ0FBQyxFQUFFLENBQUM7b0JBQ25ELE1BQU0sRUFBRSxZQUFZLEVBQUUsWUFBWSxFQUFFLFVBQVUsRUFBRSxNQUFNLEVBQUUsR0FBRyx3QkFBd0IsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUM7b0JBQ3JHLElBQUksWUFBWSxJQUFJLE9BQU8sTUFBTSxDQUFDLFlBQVksQ0FBQyxLQUFLLFVBQVUsRUFBRSxDQUFDO3dCQUNoRSxjQUFjLEdBQUcsTUFBTSxDQUFDLFlBQVksQ0FBQyxDQUFDLEdBQUcsTUFBTSxDQUFDLENBQUM7b0JBQ2xELENBQUM7eUJBQU0sQ0FBQzt3QkFDUCxNQUFNLElBQUksMEJBQVcsQ0FBQyxZQUFZLFlBQVksNEJBQTRCLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO29CQUNuSCxDQUFDO2dCQUNGLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxjQUFjLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUNwQyxDQUFDO1lBQ0YsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLElBQUksTUFBTSxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyw0QkFBNEIsQ0FBQyxFQUFFLENBQUM7b0JBQ25ELE1BQU0sRUFBRSxZQUFZLEVBQUUsWUFBWSxFQUFFLFVBQVUsRUFBRSxNQUFNLEVBQUUsR0FBRyx3QkFBd0IsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUM7b0JBQ3JHLElBQUksWUFBWSxJQUFJLE9BQU8sY0FBYyxDQUFDLFlBQVksQ0FBQyxLQUFLLFVBQVUsRUFBRSxDQUFDO3dCQUN4RSxjQUFjLEdBQUcsY0FBYyxDQUFDLFlBQVksQ0FBQyxDQUFDLEdBQUcsTUFBTSxDQUFDLENBQUM7b0JBQzFELENBQUM7eUJBQU0sQ0FBQzt3QkFDUCxNQUFNLElBQUksMEJBQVcsQ0FBQyxZQUFZLFlBQVksNEJBQTRCLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO29CQUNuSCxDQUFDO2dCQUNGLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxjQUFjLEdBQUcsY0FBYyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUM1QyxDQUFDO1lBQ0YsQ0FBQztZQUNELElBQUksQ0FBQyxjQUFjLElBQUksY0FBYyxLQUFLLENBQUMsSUFBSSxjQUFjLEtBQUssS0FBSyxFQUFFLENBQUM7Z0JBQ3pFLElBQUksQ0FBQyxPQUFPLENBQUMsZUFBZSxJQUFJLEtBQUssQ0FBQyxRQUFRLENBQUMsY0FBYyxDQUFDLEVBQUUsQ0FBQztvQkFDaEUsT0FBTyxNQUFNLENBQUM7Z0JBQ2YsQ0FBQztnQkFDRCxNQUFNLElBQUksMEJBQVcsQ0FDcEIsNkJBQTZCLEtBQUssQ0FBQyxDQUFDLENBQUMsS0FBSyxHQUFHLENBQUMsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsTUFBTSxZQUFZLEtBQUssa0JBQWtCLEtBQUssZ0JBQWdCLEtBQUssQ0FBQyxDQUFDLENBQUMsS0FBSyxHQUFHLENBQUMsQ0FBQyxDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsa0JBQ2hLLEVBQUUsRUFDRix5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1lBQ0gsQ0FBQztZQUNELElBQUksV0FBVyxJQUFJLFdBQVcsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQzNDLEtBQUssSUFBSSxHQUFHLElBQUksV0FBVyxFQUFFLENBQUM7b0JBQzdCLElBQUksY0FBYyxDQUFDLEdBQUcsQ0FBQyxJQUFJLGNBQWMsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLElBQUksY0FBYyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEtBQUssRUFBRSxDQUFDO3dCQUN2RixJQUFJLEdBQUcsQ0FBQyxLQUFLLENBQUMsNEJBQTRCLENBQUMsRUFBRSxDQUFDOzRCQUM3QyxNQUFNLEVBQUUsWUFBWSxFQUFFLFlBQVksRUFBRSxVQUFVLEVBQUUsTUFBTSxFQUFFLEdBQUcsd0JBQXdCLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDOzRCQUNyRyxJQUFJLFlBQVksSUFBSSxPQUFPLGNBQWMsQ0FBQyxZQUFZLENBQUMsS0FBSyxVQUFVLEVBQUUsQ0FBQztnQ0FDeEUsY0FBYyxHQUFHLGNBQWMsQ0FBQyxZQUFZLENBQUMsQ0FBQyxHQUFHLE1BQU0sQ0FBQyxDQUFDOzRCQUMxRCxDQUFDO2lDQUFNLENBQUM7Z0NBQ1AsTUFBTSxJQUFJLDBCQUFXLENBQUMsWUFBWSxZQUFZLDRCQUE0QixFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQzs0QkFDbkgsQ0FBQzt3QkFDRixDQUFDOzZCQUFNLENBQUM7NEJBQ1AsY0FBYyxHQUFHLGNBQWMsQ0FBQyxHQUFHLENBQUMsQ0FBQzt3QkFDdEMsQ0FBQztvQkFDRixDQUFDO3lCQUFNLENBQUM7d0JBQ1AsSUFBSSxDQUFDLE9BQU8sQ0FBQyxlQUFlLElBQUksS0FBSyxDQUFDLFFBQVEsQ0FBQyxjQUFjLENBQUMsRUFBRSxDQUFDOzRCQUNoRSxPQUFPLE1BQU0sQ0FBQzt3QkFDZixDQUFDO3dCQUNELE1BQU0sSUFBSSwwQkFBVyxDQUNwQiw2QkFBNkIsS0FBSyxDQUFDLENBQUMsQ0FBQyxLQUFLLEdBQUcsQ0FBQyxDQUFDLENBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQyxNQUM5RCxZQUFZLEtBQUssa0JBQWtCLEtBQUssZ0JBQWdCLEtBQUssQ0FBQyxDQUFDLENBQUMsS0FBSyxHQUFHLENBQUMsQ0FBQyxDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsa0JBQWtCLEVBQUUsRUFDaEgseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztvQkFDSCxDQUFDO2dCQUNGLENBQUM7WUFDRixDQUFDO1lBQ0QsSUFBSSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsS0FBSyxXQUFXLElBQUksTUFBTSxDQUFDLENBQUMsQ0FBQyxLQUFLLFlBQVksQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLElBQUksY0FBYyxFQUFFLENBQUM7Z0JBQzVGLElBQUksQ0FBQyxNQUFNLENBQUMsa0JBQWtCLEVBQUUsQ0FBQztvQkFDaEMsTUFBTSxDQUFDLGtCQUFrQixHQUFHLENBQUMsY0FBYyxDQUFDLENBQUM7Z0JBQzlDLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxNQUFNLENBQUMsa0JBQWtCLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxDQUFDO2dCQUNoRCxDQUFDO1lBQ0YsQ0FBQztRQUNGLENBQUM7UUFDRCxjQUFjLENBQUMsRUFBRSxDQUFDLEdBQUcsY0FBYyxDQUFDO1FBQ3BDLElBQ0MsT0FBTyxjQUFjLEtBQUssUUFBUTtZQUNsQyxDQUFDLE9BQU8sY0FBYyxLQUFLLFFBQVE7Z0JBQ2xDLENBQUMsT0FBTyxDQUFDLGFBQWE7Z0JBQ3RCLENBQUMsS0FBSyxDQUFDLFFBQVEsQ0FBQywyQkFBMkIsQ0FBQztnQkFDNUMsQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLHdCQUF3QixDQUFDLENBQUMsRUFDMUMsQ0FBQztZQUNGLGNBQWMsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLGNBQWMsQ0FBQyxDQUFDO1FBQ2pELENBQUM7UUFDRCxPQUFPLGNBQWMsQ0FBQztJQUN2QixDQUFDO0lBQ0QsSUFBSSxPQUFPLEdBQUcsb0JBQW9CLENBQUMsV0FBVyxDQUFDLENBQUM7SUFDaEQsT0FBTyxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQztJQUMxQixJQUFJLE9BQU8sQ0FBQyxhQUFhLEVBQUUsQ0FBQztRQUMzQixPQUFPLEdBQUcsQ0FBQyxZQUFZLENBQUMsQ0FBQztJQUMxQixDQUFDO0lBQ0QsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxNQUFNLEVBQUUsRUFBRSxDQUFDLEVBQUUsQ0FBQztRQUN6QyxJQUFJLG1CQUFtQixHQUFHLElBQUEsZ0NBQXdCLEVBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDL0QsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLENBQUMsTUFBTSxLQUFLLENBQUMsSUFBSSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDLE1BQU0sS0FBSyxDQUFDLENBQUMsSUFBSSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLE1BQU0sSUFBSSxDQUFDLEVBQUUsQ0FBQztZQUN2SCxJQUFJLE1BQU0sR0FBRyxRQUFRLENBQUMsbUJBQW1CLEVBQUUsbUJBQW1CLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDN0UsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQzdDLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUN4QyxPQUFPLENBQUMsQ0FBQyxDQUFDLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsTUFBTSxDQUFDLENBQUM7Z0JBQ3JELENBQUM7WUFDRixDQUFDO1lBQ0QsT0FBTyxXQUFXLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7Z0JBQ3pDLFdBQVcsR0FBRyxXQUFXLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBRSxNQUFNLENBQUMsQ0FBQztZQUN2RCxDQUFDO1lBQ0QsSUFBSSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQ2hDLFVBQVUsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsTUFBTSxDQUFDO1lBQzlDLENBQUM7WUFDRCxPQUFPLENBQUMsQ0FBQyxDQUFDLEdBQUcsTUFBTSxDQUFDO1FBQ3JCLENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxFQUFFLE1BQU0sRUFBRSxXQUFXLEVBQUUsY0FBYyxFQUFFLFVBQVUsRUFBRSxDQUFDO0FBQzVELENBQUMsQ0FBQztBQWpJVyxRQUFBLHlCQUF5Qiw2QkFpSXBDO0FBRUY7Ozs7Ozs7Ozs7Ozs7R0FhRztBQUNILFNBQWdCLDZCQUE2QixDQUM1QyxJQUF5QixFQUN6QixJQUF5QixFQUN6QixLQUFhLEVBQ2IsU0FBbUI7SUFFbkIsTUFBTSxNQUFNLEdBQUcsRUFBRSxDQUFDO0lBQ2xCLE1BQU0sS0FBSyxHQUFRLENBQUMsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztJQUNwQyxNQUFNLE9BQU8sR0FBRyxJQUFJLEdBQUcsRUFBRSxDQUFDO0lBRTFCLE9BQU8sS0FBSyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUN6QixNQUFNLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxHQUFHLEtBQUssQ0FBQyxHQUFHLEVBQUUsQ0FBQztRQUVuQyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUM7WUFDeEMsNkJBQTZCO1lBQzdCLE9BQU8sQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7WUFFbEIsTUFBTSxLQUFLLEdBQUcsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUVoQyxLQUFLLE1BQU0sR0FBRyxJQUFJLEtBQUssRUFBRSxDQUFDO2dCQUN6QixNQUFNLFNBQVMsR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7Z0JBQzVCLE1BQU0sU0FBUyxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztnQkFFNUIsaURBQWlEO2dCQUNqRCxJQUFJLE9BQU8sU0FBUyxLQUFLLFFBQVEsRUFBRSxDQUFDO29CQUNuQyxJQUFJLEtBQUssSUFBSSxTQUFTLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUM7d0JBQ3JDLFNBQVMsQ0FBQyxTQUFTLEVBQUUsU0FBUyxFQUFFLEdBQUcsRUFBRSxLQUFLLEVBQUUsTUFBTSxDQUFDLENBQUM7b0JBQ3JELENBQUM7Z0JBQ0YsQ0FBQztxQkFBTSxDQUFDO29CQUNQLEtBQUssQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsU0FBUyxFQUFFLElBQUksRUFBRSxTQUFTLEVBQUUsQ0FBQyxDQUFDO2dCQUNsRCxDQUFDO1lBQ0YsQ0FBQztRQUNGLENBQUM7SUFDRixDQUFDO0lBRUQsT0FBTyxNQUFNLENBQUM7QUFDZixDQUFDO0FBcENELHNFQW9DQztBQUVEOzs7Ozs7Ozs7Ozs7OztHQWNHO0FBQ0ksTUFBTSxXQUFXLEdBQUcsQ0FBQyxlQUF1QixFQUFFLGFBQWtCLEVBQUUsVUFBZSxFQUFFLEtBQWEsRUFBRSxNQUEyQixFQUFRLEVBQUU7SUFDN0ksTUFBTSxDQUFDLGVBQWUsQ0FBQyxPQUFPLENBQUMsS0FBSyxFQUFFLElBQUksQ0FBQyxDQUFDLEdBQUcsQ0FBQyxVQUFVLEVBQUUsYUFBYSxDQUFDLENBQUM7QUFDNUUsQ0FBQyxDQUFDO0FBRlcsUUFBQSxXQUFXLGVBRXRCO0FBRUssTUFBTSxxQkFBcUIsR0FBRyxLQUFLLEVBQ3pDLHVCQUE0QyxFQUM1QyxNQUFjLEVBQ3lELEVBQUU7SUFDekUsSUFBSSxTQUFTLENBQUM7SUFDZCxJQUFJLHVCQUF1QixDQUFDLGFBQWEsQ0FBQyxJQUFJLHVCQUF1QixDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7UUFDekYsU0FBUyxHQUFHLE1BQU0sSUFBQSxnQ0FBcUIsRUFBQyx1QkFBdUIsQ0FBQyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO0lBQ3BGLENBQUM7U0FBTSxJQUFJLHVCQUF1QixDQUFDLGlCQUFpQixDQUFDLElBQUksdUJBQXVCLENBQUMsaUJBQWlCLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO1FBQ3hHLFNBQVMsR0FBRyxNQUFNLElBQUEsNEJBQWlCLEVBQUM7WUFDbkMsS0FBSyxFQUFFO2dCQUNOLHdCQUF3QixFQUFFO29CQUN6QixlQUFlLEVBQUUsdUJBQXVCLENBQUMsaUJBQWlCLENBQUMsQ0FBQyxDQUFDLENBQUM7b0JBQzlELFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtpQkFDbkI7YUFDRDtTQUNELENBQUMsQ0FBQztJQUNKLENBQUM7U0FBTSxJQUFJLHVCQUF1QixDQUFDLGNBQWMsQ0FBQyxJQUFJLHVCQUF1QixDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7UUFDbEcsSUFBSSxJQUFJLEdBQUcsTUFBTSxJQUFBLDJCQUFnQixFQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQztRQUNqRCxJQUFJLElBQUksSUFBSSxJQUFJLENBQUMsaUJBQWlCLEVBQUUsQ0FBQztZQUNwQyxJQUFJLFVBQVUsR0FBRyxNQUFNLElBQUEsd0NBQTZCLEVBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLEVBQUUsQ0FBQyxDQUFDO1lBQ2hGLElBQUksVUFBVSxFQUFFLENBQUM7Z0JBQ2hCLElBQUksbUJBQW1CLEdBQUcsVUFBVSxDQUFDLG9CQUFvQixDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsdUJBQXVCLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUNuSSxJQUFJLG1CQUFtQixFQUFFLGVBQWUsRUFBRSxDQUFDO29CQUMxQyxTQUFTLEdBQUcsTUFBTSxJQUFBLDRCQUFpQixFQUFDO3dCQUNuQyxLQUFLLEVBQUU7NEJBQ04sd0JBQXdCLEVBQUU7Z0NBQ3pCLGVBQWUsRUFBRSxtQkFBbUIsQ0FBQyxlQUFlO2dDQUNwRCxRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7NkJBQ25CO3lCQUNEO3FCQUNELENBQUMsQ0FBQztnQkFDSixDQUFDO1lBQ0YsQ0FBQztRQUNGLENBQUM7SUFDRixDQUFDO0lBRUQsSUFBSSxTQUFTLEdBQUcsdUJBQXVCLENBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLHVCQUF1QixDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7SUFFdEcsT0FBTyxFQUFFLFNBQVMsRUFBRSxTQUFTLEVBQUUsQ0FBQztBQUNqQyxDQUFDLENBQUM7QUF2Q1csUUFBQSxxQkFBcUIseUJBdUNoQztBQUVGLEtBQUssVUFBVSwwQkFBMEIsQ0FDeEMsZUFBZ0MsRUFDaEMsbUJBQXdDLEVBQ3hDLElBQXlCLEVBQ3pCLG1CQUF3QyxFQUN4QyxnQ0FBcUQsRUFDckQsTUFBYyxFQUNkLE1BTUMsRUFDRCxVQUE0QyxFQUM1QyxPQUF5QyxFQUN6QyxhQUErQztJQUUvQyxJQUFJLGVBQXdDLENBQUM7SUFDN0MsSUFBSSxjQUFjLEdBQVcsRUFBRSxDQUFDO0lBQ2hDLElBQUksZUFBZSxDQUFDLGlCQUFpQixFQUFFLENBQUM7UUFDdkMsSUFBSSxtQkFBbUIsQ0FBQyxvQkFBb0IsSUFBSSxtQkFBbUIsQ0FBQyxvQkFBb0IsS0FBSyxZQUFZLEVBQUUsQ0FBQztZQUMzRyxJQUFJLHVCQUF1QixHQUF3QixFQUFFLENBQUM7WUFDdEQsSUFBSSw4QkFBOEIsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUM5QyxlQUFlLENBQUMsaUJBQWlCLENBQUMsT0FBTyxDQUFDLGtCQUFVLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQyxPQUFPLENBQUMsbUJBQVcsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUM1SCxDQUFDO1lBQ0YsSUFBSSwyQkFBMkIsR0FBRyxtQkFBbUIsQ0FBQyxvQkFBb0I7aUJBQ3hFLE9BQU8sQ0FBQyxrQkFBVSxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDO2lCQUM1QyxPQUFPLENBQUMsbUJBQVcsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDO1lBQ2hELElBQUksZ0JBQWdCLEdBQVEsU0FBUyxDQUFDO1lBQ3RDLElBQUksMkJBQTJCLENBQUMsUUFBUSxDQUFDLGlCQUFpQixDQUFDLEVBQUUsQ0FBQztnQkFDN0QsZ0JBQWdCLEdBQUcsc0JBQXNCLENBQ3hDLDJCQUEyQixFQUMzQiw4QkFBOEIsRUFDOUIsbUJBQW1CLENBQUMsYUFBYSxJQUFJLE1BQU0sQ0FDM0MsQ0FBQztZQUNILENBQUM7aUJBQU0sQ0FBQztnQkFDUCxnQkFBZ0IsR0FBRyw2QkFBNkIsQ0FDL0MsSUFBSSxDQUFDLEtBQUssQ0FBQywyQkFBMkIsQ0FBQyxFQUN2Qyw4QkFBOEIsRUFDOUIsbUJBQVcsRUFDWCxtQkFBVyxDQUNYLENBQUM7WUFDSCxDQUFDO1lBQ0QsSUFBSSxXQUFXLEdBQUcsSUFBSSxDQUFDLFNBQVMsQ0FBQyxnQkFBZ0IsQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztpQkFDOUQsT0FBTyxDQUFDLDRCQUFvQixFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO2lCQUM1RCxPQUFPLENBQUMsNkJBQXFCLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUVoRSxjQUFjLEdBQUcsSUFBQSxpQ0FBeUIsRUFBQyxXQUFXLEVBQUUsSUFBSSxFQUFFLG1CQUFtQixFQUFFLEVBQUUsZUFBZSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsUUFBUSxFQUFFLENBQUMsQ0FBQyxNQUFNLENBQUM7WUFFckksSUFBSSxtQkFBbUIsQ0FBQyxhQUFhLEtBQUssTUFBTSxJQUFJLG1CQUFtQixDQUFDLGFBQWEsS0FBSyxPQUFPLEVBQUUsQ0FBQztnQkFDbkcsOEJBQThCLENBQUMsZ0JBQWdCLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLGNBQWMsQ0FBQyxDQUFDO1lBQzdGLENBQUM7WUFFRCxNQUFNLENBQUMsSUFBSSxDQUFDLGdDQUFnQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUU7Z0JBQzNELHVCQUF1QixDQUFDLENBQUMsQ0FBQyxHQUFHLGdDQUFnQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3JFLENBQUMsQ0FBQyxDQUFDO1lBRUgsY0FBYyxHQUFHLElBQUEsaUNBQXlCLEVBQ3pDLElBQUksQ0FBQyxTQUFTLENBQUMsOEJBQThCLENBQUM7aUJBQzVDLE9BQU8sQ0FBQyw0QkFBb0IsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztpQkFDNUQsT0FBTyxDQUFDLDZCQUFxQixFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQy9ELHVCQUF1QixFQUN2QixtQkFBbUIsRUFDbkIsRUFBRSxlQUFlLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRLEVBQUUsQ0FDekMsQ0FBQyxNQUFNLENBQUM7UUFDVixDQUFDO2FBQU0sQ0FBQztZQUNQLG1DQUFtQztZQUNuQyxjQUFjLEdBQUcsZUFBZSxDQUFDLGlCQUFpQixDQUFDO1FBQ3BELENBQUM7UUFDRCxJQUFJLE1BQU0sQ0FBQyxnQkFBaUIsQ0FBQyxjQUFjLEtBQUssV0FBVyxJQUFJLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLGdCQUFpQixDQUFDLGdCQUFnQixDQUFDLEVBQUUsQ0FBQztZQUMxSCxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQyxnQkFBaUIsQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQyxFQUFPLEVBQUUsRUFBRTtnQkFDckYsSUFBSSxFQUFFLENBQUMsVUFBVSxLQUFLLE1BQU0sQ0FBQyxnQkFBaUIsQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDO29CQUNqRSx5RkFBeUY7b0JBQ3pGLDJCQUFZLENBQUMsSUFBSSxDQUFDLCtCQUErQixNQUFNLENBQUMsRUFBRSxLQUFLLGNBQWMsRUFBRSxFQUFFLEVBQUUsU0FBUyxFQUFFLFNBQVMsRUFBRSxDQUFDLENBQUM7b0JBQzNHLElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsRUFBRSxPQUFPLENBQUMsK0JBQStCLE1BQU0sQ0FBQyxFQUFFLEtBQUssY0FBYyxFQUFFLENBQUMsQ0FBQztvQkFDaEcsRUFBRSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsQ0FBQyxDQUFDLGtGQUFrRjtnQkFDNUcsQ0FBQztZQUNGLENBQUMsQ0FBQyxDQUFDO1FBQ0osQ0FBQztRQUNELElBQUksZUFBZSxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQzVCLGVBQWUsR0FBRyxNQUFNLElBQUEseUJBQWlCLEVBQ3hDLE1BQU0sQ0FBQyxFQUFFLEVBQ1QsSUFBQSxpQ0FBeUIsRUFBQyxlQUFlLENBQUMsS0FBSyxFQUFFLElBQUksQ0FBQyxDQUFDLE1BQU0sRUFDN0QsY0FBYyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQ2hELGVBQWUsQ0FBQyxFQUFFLEVBQ2xCLFVBQVUsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBRSxDQUFDLEVBQUUsQ0FBQyxFQUM3QyxNQUFNLENBQUMsRUFBRSxFQUNULGVBQWUsQ0FBQyxHQUFHLElBQUksQ0FBQyxFQUN4QixPQUFPLEVBQ1AsYUFBYSxFQUNiLElBQUksQ0FDSixDQUFDO1FBQ0gsQ0FBQztJQUNGLENBQUM7U0FBTSxJQUFJLG1CQUFtQixDQUFDLGtCQUFrQixFQUFFLENBQUM7UUFDbkQsa0RBQWtEO1FBQ2xELGNBQWMsR0FBRyxJQUFBLGlDQUF5QixFQUFDLG1CQUFtQixDQUFDLGtCQUFrQixFQUFFLElBQUksRUFBRSxtQkFBbUIsRUFBRTtZQUM3RyxlQUFlLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRO1NBQ3JDLENBQUMsQ0FBQyxNQUFNLENBQUM7UUFFVixJQUFJLE1BQU0sQ0FBQyxnQkFBaUIsQ0FBQyxjQUFjLEtBQUssV0FBVyxJQUFJLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLGdCQUFpQixDQUFDLGdCQUFnQixDQUFDLEVBQUUsQ0FBQztZQUMxSCxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQyxnQkFBaUIsQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQyxFQUFPLEVBQUUsRUFBRTtnQkFDckYsSUFBSSxFQUFFLENBQUMsVUFBVSxLQUFLLE1BQU0sQ0FBQyxnQkFBaUIsQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDO29CQUNqRSx5RkFBeUY7b0JBQ3pGLDJCQUFZLENBQUMsSUFBSSxDQUFDLCtCQUErQixNQUFNLENBQUMsRUFBRSxLQUFLLGNBQWMsRUFBRSxDQUFDLENBQUM7b0JBRWpGLElBQUEsOEJBQWUsRUFBQyxNQUFNLENBQUMsRUFBRSxJQUFJLENBQUMsK0JBQStCLE1BQU0sQ0FBQyxFQUFFLEtBQUssY0FBYyxFQUFFLENBQUMsQ0FBQztvQkFDN0YsRUFBRSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsQ0FBQztnQkFDekIsQ0FBQztZQUNGLENBQUMsQ0FBQyxDQUFDO1FBQ0osQ0FBQztRQUNELElBQUksZUFBZSxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQzVCLGVBQWUsR0FBRyxNQUFNLElBQUEseUJBQWlCLEVBQ3hDLE1BQU0sQ0FBQyxFQUFFLEVBQ1QsSUFBQSxpQ0FBeUIsRUFBQyxlQUFlLENBQUMsS0FBSyxFQUFFLElBQUksQ0FBQyxDQUFDLE1BQU0sRUFDN0QsY0FBYyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQ2hELGVBQWUsQ0FBQyxFQUFFLEVBQ2xCLFVBQVUsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBRSxDQUFDLEVBQUUsQ0FBQyxFQUM3QyxNQUFNLENBQUMsRUFBRSxFQUNULGVBQWUsQ0FBQyxHQUFHLElBQUksQ0FBQyxFQUN4QixPQUFPLEVBQ1AsYUFBYSxFQUNiLElBQUksQ0FDSixDQUFDO1FBQ0gsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLGVBQWUsQ0FBQztBQUN4QixDQUFDO0FBRUQsU0FBUyxpQkFBaUIsQ0FBQyxNQUFjLEVBQUUsSUFBeUIsRUFBRSxLQUFhO0lBQ2xGLElBQUksWUFBWSxHQUFHLElBQUksQ0FBQztJQUN4QixNQUFNLEdBQUcsTUFBTSxDQUFDLE9BQU8sQ0FBQyxLQUFLLEVBQUUsQ0FBQyxPQUFlLEVBQUUsRUFBRTtRQUNsRCxJQUFJLGNBQWMsR0FBUSxTQUFTLENBQUM7UUFDcEMsT0FBTzthQUNMLElBQUksRUFBRTthQUNOLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7YUFDWixLQUFLLENBQUMsR0FBRyxDQUFDO2FBQ1YsT0FBTyxDQUFDLENBQUMsQ0FBUyxFQUFFLENBQVMsRUFBRSxFQUFFO1lBQ2pDLElBQUksQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDO2dCQUNiLGNBQWMsR0FBRyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDMUIsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLGNBQWMsR0FBRyxjQUFjLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDcEMsQ0FBQztZQUNELElBQUksQ0FBQyxjQUFjLElBQUksY0FBYyxLQUFLLENBQUMsRUFBRSxDQUFDO2dCQUM3QyxjQUFjLEdBQUcsTUFBTSxDQUFDO2dCQUN4QixPQUFPLEtBQUssQ0FBQztZQUNkLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztRQUNKLFlBQVksR0FBRyxjQUFjLENBQUM7UUFDOUIsSUFBSSxPQUFPLGNBQWMsS0FBSyxRQUFRO1lBQUUsY0FBYyxHQUFHLElBQUksY0FBYyxHQUFHLENBQUM7UUFDL0UsT0FBTyxjQUFjLENBQUM7SUFDdkIsQ0FBQyxDQUFDLENBQUM7SUFDSCxPQUFPLEVBQUUsWUFBWSxFQUFFLE1BQU0sRUFBRSxDQUFDO0FBQ2pDLENBQUM7QUFFRCxTQUFTLGNBQWMsQ0FBQyxHQUFXLEVBQUUsYUFBcUI7SUFDekQsSUFBSSxhQUFhLEtBQUssTUFBTSxFQUFFLENBQUM7UUFDOUIsT0FBTyxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ3hCLENBQUM7U0FBTSxJQUFJLGFBQWEsS0FBSyxPQUFPLEVBQUUsQ0FBQztRQUN0QyxPQUFPLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDeEIsQ0FBQztTQUFNLENBQUM7UUFDUCxNQUFNLElBQUksMEJBQVcsQ0FDcEIsNEZBQTRGLEVBQzVGLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7SUFDSCxDQUFDO0FBQ0YsQ0FBQztBQUVELFNBQWdCLHNCQUFzQixDQUFDLGdCQUF3QixFQUFFLE9BQTRCLEVBQUUsYUFBYSxHQUFHLE1BQU07SUFDcEgsSUFBSSxDQUFDO1FBQ0osNkNBQTZDO1FBQzdDLE1BQU0sU0FBUyxHQUFHLGlCQUFpQixDQUFDO1FBQ3BDLE1BQU0sS0FBSyxHQUFHLGdCQUFnQixDQUFDLEtBQUssQ0FBQyxTQUFTLENBQUMsQ0FBQztRQUNoRCxJQUFJLGFBQXFCLENBQUM7UUFDMUIsSUFBSSxjQUFzQixDQUFDO1FBQzNCLElBQUksTUFBMkIsQ0FBQztRQUNoQyxJQUFJLGFBQWEsR0FBd0IsRUFBRSxDQUFDO1FBQzVDLElBQUksYUFBYSxLQUFLLE1BQU0sRUFBRSxDQUFDO1lBQzlCLGFBQWEsR0FBRyxHQUFHLENBQUM7WUFDcEIsY0FBYyxHQUFHLEdBQUcsQ0FBQztRQUN0QixDQUFDO2FBQU0sSUFBSSxhQUFhLEtBQUssT0FBTyxFQUFFLENBQUM7WUFDdEMsYUFBYSxHQUFHLEdBQUcsQ0FBQztZQUNwQixjQUFjLEdBQUcsR0FBRyxDQUFDO1FBQ3RCLENBQUM7YUFBTSxDQUFDO1lBQ1AsTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDakIsQ0FBQztRQUNELHlCQUF5QjtRQUN6QixJQUFJLFNBQVMsR0FBK0MsS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO1FBQzVFLDBCQUEwQjtRQUMxQixJQUFJLFFBQVEsR0FBK0MsS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO1FBQzNFLElBQUksS0FBSyxHQUFXLGdCQUFnQixDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsQ0FBQztRQUV4RCxJQUFJLEtBQUssS0FBSyxDQUFDLEVBQUUsQ0FBQztZQUNqQixRQUFRLEdBQUcsYUFBYSxHQUFHLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDN0MsU0FBUyxHQUFHLEVBQUUsQ0FBQztRQUNoQixDQUFDO2FBQU0sSUFBSSxLQUFLLEtBQUssZ0JBQWdCLENBQUMsTUFBTSxHQUFHLFNBQVMsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7WUFDckUsU0FBUyxHQUFHLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLEdBQUcsY0FBYyxDQUFDO1lBQ3BELFFBQVEsR0FBRyxFQUFFLENBQUM7UUFDZixDQUFDO2FBQU0sQ0FBQztZQUNQLFNBQVMsR0FBRyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxHQUFHLGNBQWMsQ0FBQztZQUNwRCxRQUFRLEdBQUcsYUFBYSxHQUFHLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDOUMsQ0FBQztRQUVELElBQUksR0FBb0IsQ0FBQztRQUN6QixJQUFJLGFBQWEsS0FBSyxNQUFNLEVBQUUsQ0FBQztZQUM5QixNQUFNLEdBQUcsRUFBRSxDQUFDO1lBQ1osU0FBUyxHQUFHLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQTJCLENBQUM7WUFDL0UsUUFBUSxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQTJCLENBQUM7WUFDNUUsS0FBSyxJQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsQ0FBQztnQkFDdkIsR0FBRyxHQUFHLElBQUksQ0FBQztnQkFDWCxJQUFJLFNBQVMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUNsQixJQUFJLE9BQU8sU0FBUyxDQUFDLENBQUMsQ0FBQyxLQUFLLFFBQVEsRUFBRSxDQUFDO3dCQUN0QyxHQUFHLEdBQUcsU0FBUyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDO3dCQUMzQyxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQzs0QkFDbkIsYUFBYSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsRUFBRSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQzt3QkFDdEQsQ0FBQztvQkFDRixDQUFDO2dCQUNGLENBQUM7cUJBQU0sSUFBSSxRQUFRLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDeEIsSUFBSSxPQUFPLFFBQVEsQ0FBQyxDQUFDLENBQUMsS0FBSyxRQUFRLEVBQUUsQ0FBQzt3QkFDckMsR0FBRyxHQUFHLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsZ0JBQWdCLENBQUMsQ0FBQzt3QkFDMUMsSUFBSSxHQUFHLElBQUksR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7NEJBQ25CLGFBQWEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEVBQUUsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7d0JBQ3RELENBQUM7b0JBQ0YsQ0FBQztnQkFDRixDQUFDO3FCQUFNLENBQUM7b0JBQ1AsTUFBTSxDQUFDLENBQUMsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDeEIsQ0FBQztZQUNGLENBQUM7UUFDRixDQUFDO2FBQU0sSUFBSSxhQUFhLEtBQUssT0FBTyxFQUFFLENBQUM7WUFDdEMsTUFBTSxHQUFHLEVBQUUsQ0FBQztZQUNaLFNBQVMsR0FBRyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFhLENBQUM7WUFDakUsUUFBUSxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQWEsQ0FBQztZQUM5RCxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsU0FBUyxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO2dCQUMzQyxJQUFJLE9BQU8sU0FBUyxDQUFDLENBQUMsQ0FBQyxLQUFLLFFBQVEsRUFBRSxDQUFDO29CQUN0QyxHQUFHLEdBQUcsU0FBUyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDO29CQUMzQyxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQzt3QkFDbkIsYUFBYSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsRUFBRSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztvQkFDdEQsQ0FBQztnQkFDRixDQUFDO1lBQ0YsQ0FBQztZQUNELEtBQUssSUFBSSxDQUFDLEdBQUcsU0FBUyxDQUFDLE1BQU0sRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sR0FBRyxRQUFRLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQzFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDekIsQ0FBQztZQUNELEtBQUssSUFBSSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sR0FBRyxRQUFRLENBQUMsTUFBTSxFQUFFLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQ3hFLElBQUksT0FBTyxRQUFRLENBQUMsQ0FBQyxDQUFDLEtBQUssUUFBUSxFQUFFLENBQUM7b0JBQ3JDLEdBQUcsR0FBRyxRQUFRLENBQUMsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxNQUFNLEdBQUcsUUFBUSxDQUFDLE1BQU0sQ0FBQyxDQUFDLEtBQUssQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDO29CQUM3RSxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQzt3QkFDbkIsYUFBYSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsRUFBRSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztvQkFDdEQsQ0FBQztnQkFDRixDQUFDO1lBQ0YsQ0FBQztRQUNGLENBQUM7YUFBTSxDQUFDO1lBQ1AsTUFBTSxLQUFLLEVBQUUsQ0FBQztRQUNmLENBQUM7UUFFRCxhQUFhLENBQUMsU0FBUyxDQUFDLEdBQUcsQ0FBQyxTQUFTLEVBQUUsTUFBTSxDQUFDLENBQUM7UUFFL0MsT0FBTyxhQUFhLENBQUM7SUFDdEIsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLElBQUksMEJBQVcsQ0FDcEIsdUdBQXVHLEVBQ3ZHLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7SUFDSCxDQUFDO0FBQ0YsQ0FBQztBQWhHRCx3REFnR0MifQ==