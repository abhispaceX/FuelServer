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
const path_1 = __importDefault(require("path"));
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
                if (!isAllowed)
                    throw new Error("Authentication Failed, you are not authorized to create an Action for this topic. You do not have permissions to control some of these devices.");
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
                                if (device.ConnectionPolicy?.connectionString) {
                                    const deviceLogger = (0, serverLogger_1.getDeviceLogger)(device.ConnectionPolicy?.connectionString);
                                    deviceLogger.info("Message Sent to " +
                                        device.id +
                                        " with the following Payload: " +
                                        (e?.payload ? JSON.stringify(e.payload) : e?.payload));
                                }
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
                        throw new Error(`Invalid Parameter Value sent! Parameter Name:${parameter.name}. Expected parameter rules:\nParameter Type: ${parameter.type}.\nParameter Value: ${JSON.stringify(parameter.value, null, 2)}.`);
                    }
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
            const options = e.options;
            if (e.options && e.options?.isForwardPayload !== true && e.options?.isForwardPayload !== false)
                e.options.isForwardPayload = true;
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
        throw err;
    }
};
exports.createTransaction = createTransaction;
function sha256(...args) {
    const sha256_K = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be,
        0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa,
        0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85,
        0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3,
        0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f,
        0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    const utf8Encode = function (str) {
        str = str.replace(/\r\n/g, "\n");
        let utfText = "";
        for (let n = 0; n < str.length; n++) {
            const char = str.charCodeAt(n);
            if (char < 128) {
                utfText += String.fromCharCode(char);
            }
            else if (char > 127 && char < 2048) {
                utfText += String.fromCharCode((char >> 6) | 192);
                utfText += String.fromCharCode((char & 63) | 128);
            }
            else {
                utfText += String.fromCharCode((char >> 12) | 224);
                utfText += String.fromCharCode(((char >> 6) & 63) | 128);
                utfText += String.fromCharCode((char & 63) | 128);
            }
        }
        return utfText;
    };
    const rotateRight = function (n, x) {
        return (x >>> n) | (x << (32 - n));
    };
    const initialHashValues = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const bytesToHex = function (bytes) {
        const hex = [];
        for (let i = 0; i < bytes.length; i++) {
            hex.push((bytes[i] >>> 4).toString(16));
            hex.push((bytes[i] & 0xf).toString(16));
        }
        return hex.join("");
    };
    // Convert all arguments to a single string
    const message = args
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
    const bytes = utf8Encode(message);
    let binaryMessage = bytes.split("").map((ch) => ch.charCodeAt(0));
    // Append '1' bit to the message
    binaryMessage.push(0x80);
    let messageLength = bytes.length * 8;
    // Append the message length in bits as 64-bit big-endian integer
    binaryMessage.push(0x00);
    binaryMessage.push(0x00);
    binaryMessage.push(0x00);
    binaryMessage.push(0x00);
    binaryMessage.push((messageLength >>> 24) & 0xff);
    binaryMessage.push((messageLength >>> 16) & 0xff);
    binaryMessage.push((messageLength >>> 8) & 0xff);
    binaryMessage.push(messageLength & 0xff);
    let a, b, c, d, e, f, g, h;
    // Process each chunk
    for (let chunkStart = 0; chunkStart < binaryMessage.length; chunkStart += 64) {
        const words = [];
        // Break chunk into 512-bit (64-byte) blocks of 32-bit words
        for (let i = 0; i < 16; i++) {
            words[i] =
                (binaryMessage[chunkStart + i * 4] << 24) |
                    (binaryMessage[chunkStart + i * 4 + 1] << 16) |
                    (binaryMessage[chunkStart + i * 4 + 2] << 8) |
                    binaryMessage[chunkStart + i * 4 + 3];
        }
        // Extend the first 16 words into the remaining 48 words w[16..63] of the message schedule array
        for (let i = 16; i < 64; i++) {
            const s0 = rotateRight(7, words[i - 15]) ^ rotateRight(18, words[i - 15]) ^ (words[i - 15] >>> 3);
            const s1 = rotateRight(17, words[i - 2]) ^ rotateRight(19, words[i - 2]) ^ (words[i - 2] >>> 10);
            words[i] = words[i - 16] + s0 + words[i - 7] + s1;
        }
        // Initialize hash value for this chunk
        [a, b, c, d, e, f, g, h] = initialHashValues;
        // Main loop
        for (let i = 0; i < 64; i++) {
            const S1 = rotateRight(6, a) ^ rotateRight(11, a) ^ rotateRight(25, a);
            const ch = (e & f) ^ (~e & g);
            const temp1 = h + S1 + ch + sha256_K[i] + words[i];
            const S0 = rotateRight(2, a) ^ rotateRight(13, a) ^ rotateRight(22, a);
            const maj = (a & b) ^ (a & c) ^ (b & c);
            const temp2 = S0 + maj;
            h = g;
            g = f;
            f = e;
            e = d + temp1;
            d = c;
            c = b;
            b = a;
            a = temp1 + temp2;
        }
        // Add this chunk's hash to the result so far
        a += initialHashValues[0];
        b += initialHashValues[1];
        c += initialHashValues[2];
        d += initialHashValues[3];
        e += initialHashValues[4];
        f += initialHashValues[5];
        g += initialHashValues[6];
        h += initialHashValues[7];
    }
    // Concatenate hash values
    const hashBytes = [].concat((a >> 24) & 0xff, (a >> 16) & 0xff, (a >> 8) & 0xff, a & 0xff, (b >> 24) & 0xff, (b >> 16) & 0xff, (b >> 8) & 0xff, b & 0xff, (c >> 24) & 0xff, (c >> 16) & 0xff, (c >> 8) & 0xff, c & 0xff, (d >> 24) & 0xff, (d >> 16) & 0xff, (d >> 8) & 0xff, d & 0xff, (e >> 24) & 0xff, (e >> 16) & 0xff, (e >> 8) & 0xff, e & 0xff, (f >> 24) & 0xff, (f >> 16) & 0xff, (f >> 8) & 0xff, f & 0xff, (g >> 24) & 0xff, (g >> 16) & 0xff, (g >> 8) & 0xff, g & 0xff, (h >> 24) & 0xff, (h >> 16) & 0xff, (h >> 8) & 0xff, h & 0xff);
    // Convert hash bytes to hex
    return bytesToHex(hashBytes);
}
function rsaEncrypt(publicKeyPEM, plaintext) {
    // Load RSA public key
    let temp = publicKeyPEM.split("");
    const publicKey = crypto_1.default.createPublicKey(publicKeyPEM);
    // Encrypt the plaintext
    const encryptedBuffer = crypto_1.default.publicEncrypt({
        key: publicKey,
        padding: crypto_1.default.constants.RSA_PKCS1_OAEP_PADDING,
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
    }, Buffer.from(encryptedData, "base64"));
    return decryptedData.toString("utf-8");
}
const processSubscribeData = async (device, action, actionSpec, messagingPolicy) => {
    if (!messagingPolicy)
        throw new Error("Invalid Messaging Policy, Could not process Payload appropriately.");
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
            sha256: sha256,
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
        // let messagingPolicyPayloadTemplate = JSON.parse(
        // 	modMessagingPolicy.payloadFormat!.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
        // );
        // let communicationPolicyTemplate = communicationPolicy.messageStructure
        // 	.replace(paramRegex, (match) => `"${match}"`)
        // 	.replace(deviceRegex, (match) => `"${match}"`);
        // let extractedPayload: any = undefined;
        // if (communicationPolicyTemplate.includes('..."@{payload}"')) {
        // 	extractedPayload = processSpreadOfPayload(
        // 		communicationPolicyTemplate,
        // 		messagingPolicyPayloadTemplate,
        // 		communicationPolicy.messageFormat || "JSON"
        // 	);
        // } else {
        // 	extractedPayload = extractDataFromObjectTemplate(
        // 		JSON.parse(communicationPolicyTemplate),
        // 		messagingPolicyPayloadTemplate,
        // 		deviceRegex,
        // 		extractData
        // 	);
        // }
        // modMessagingPolicy.payloadFormat =
        // 	communicationPolicy.messageStructure === "@{payload}"
        // 		? modMessagingPolicy.payloadFormat!
        // 		: JSON.stringify(extractedPayload["payload"][1])
        // 				.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
        // 				.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1));
        if (messagingPolicy.retain) {
            transaction = await (0, exports.createTransaction)(action.id, actionSpec.topic.replace("@{deviceId}", device.id), data.payload, modMessagingPolicy.id, searchedComponents.map((e) => e.id), device.id, actionSpec.options?.qos || 1, session, globalSession);
        }
        data.transactionId = transaction?.id || Date.now();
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
            });
        }
        // if (communicationPolicy.messageStructure === "@{payload}") {
        // 	message = JSON.stringify(data.payload);
        // } else {
        // 	messagingPolicyPayloadTemplate[extractedPayload["payload"][0]] = data.payload;
        // 	let payloadTemplate = fillPayloadTemplateValues(
        // 		JSON.stringify(messagingPolicyPayloadTemplate)
        // 			.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
        // 			.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1)),
        // 		data,
        // 		actionSpec.payload,
        // 		{ isSecureMessage: device.Item.isSecure }
        // 	);
        // 	message = payloadTemplate.result;
        // 	modifiedValues = {
        // 		...modifiedValues,
        // 		...payloadTemplate.modifiedValues,
        // 	};
        // 	modifiedPayloadValues = modifiedValues;
        // 	payloadParameters = {
        // 		...parameters,
        // 		...payloadTemplate.parameters,
        // 	};
        // }
    }
    if (modMessagingPolicy.confPayloadFormat && communicationPolicy.confMessageStructure !== "@{payload}") {
        // let messagingPolicyConfPayloadTemplate = JSON.parse(
        // 	modMessagingPolicy.confPayloadFormat.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
        // );
        // let communicationPolicyTemplate = communicationPolicy.confMessageStructure
        // 	.replace(paramRegex, (match) => `"${match}"`)
        // 	.replace(deviceRegex, (match) => `"${match}"`);
        // let extractedConfPayload: any = undefined;
        // if (communicationPolicyTemplate.includes('..."@{payload}"')) {
        // 	extractedConfPayload = processSpreadOfPayload(
        // 		communicationPolicyTemplate,
        // 		messagingPolicyConfPayloadTemplate,
        // 		communicationPolicy.messageFormat || "JSON"
        // 	);
        // } else {
        // 	extractedConfPayload = extractDataFromObjectTemplate(
        // 		JSON.parse(communicationPolicyTemplate),
        // 		messagingPolicyConfPayloadTemplate,
        // 		deviceRegex,
        // 		extractData
        // 	);
        // }
        // modMessagingPolicy.confPayloadFormat =
        // 	communicationPolicy.confMessageStructure === "@{payload}"
        // 		? modMessagingPolicy.confPayloadFormat
        // 		: JSON.stringify(extractedConfPayload["payload"][1])
        // 				.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
        // 				.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1));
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
        // if (communicationPolicy.messageFormat === "JSON") {
        // 	data.payload = JSON.parse(result);
        // } else if (communicationPolicy.messageFormat === "ARRAY") {
        // 	data.payload = JSON.parse(result);
        // } else {
        // 	throw new Error("Invalid Message Structure! Change message structure of this device's communication policy.");
        // }
        // if (communicationPolicy.confMessageStructure === "@{payload}") {
        // 	confMessagingStructure = JSON.stringify(data.payload);
        // } else {
        // 	messagingPolicyConfPayloadTemplate[extractedConfPayload["payload"][0]] = data.payload;
        // 	let payloadTemplate = fillPayloadTemplateValues(
        // 		JSON.stringify(messagingPolicyConfPayloadTemplate)
        // 			.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
        // 			.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1)),
        // 		data,
        // 		actionSpec.payload,
        // 		{ isSecureMessage: device.Item.isSecure }
        // 	);
        // 	confMessagingStructure = payloadTemplate.result;
        // }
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
        const deviceRoot = path_1.default.join(__dirname, "../../../logs/" + device.ConnectionPolicy.connectionString); //! Make sure connection policy is not null for whatever device is sent
        const deviceLogger = wavefuel_utils_1.logger.initiateLogger(deviceRoot, true);
        deviceLogger.info("Message Received to Server by " + device.id + ": " + msg);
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
            //!
            throw new Error("Connection Policy is not available for device: " + device.id);
        }
        let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(device.ConnectionPolicy.communicationPolicyId));
        if (!communicationPolicy) {
            throw new Error("Communication Policy not found!");
        }
        if (typeof msg === "string") {
            if (!communicationPolicy.messageFormat) {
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
            topic = device.ConnectionPolicy.connectionType.toLowerCase() + "/device/@{deviceId}/" + extractedCommunicationPolicyData["topic"][1];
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
                    sha256: sha256,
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
                transaction = await (0, exports.createTransaction)(action.id, modMessagingPolicy.topic.replace("@{deviceId}", device.id), message, modMessagingPolicy.id, components.filter((e) => e).map((e) => e.id), device.id, modMessagingPolicy.QOS || 1, session, globalSession);
            }
            if (!extractedCommunicationPolicyData["transactionId"]) {
                extractedCommunicationPolicyData["transactionId"] = ["transactionId", transaction?.id || Date.now()];
            }
            confTransaction = await processPublishConfirmation(modMessagingPolicy, communicationPolicy, data, extractedCommunicationPolicyData, action, device, components, session, globalSession, deviceLogger);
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
            transaction = await (0, exports.createTransaction)(action?.id, topic ? topic.replace("@{deviceId}", device.id) : "", message, modMessagingPolicy?.id, components.filter((e) => e).map((e) => e.id), device.id, modMessagingPolicy?.QOS || 1, session, globalSession);
        }
        return { action, device, transaction, confTransaction, session, globalSession };
    }
    catch (err) {
        serverLogger_1.serverLogger.error(err);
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
    let matches = [];
    let stack = [];
    let current = "";
    for (let i = 0; i < str.length; i++) {
        let char = str[i];
        if ((char === "@" || char === "$") && str[i + 1] === "{") {
            // Start of a new segment
            stack.push(current);
            current = char;
        }
        else if (char === "}" && i !== str.length - 1) {
            let last = stack.pop();
            let segment = current + char;
            matches.push(segment.trim());
            current = (last || "") + segment;
        }
        else {
            current += char;
        }
    }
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
        return null; // No match found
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
                    const { functionName: functionName, parameters: params } = parseStringifiedFunction(values[i]);
                    if (typeof source[functionName] === "function") {
                        // Invoke the function with parameters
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
                    const { functionName: functionName, parameters: params } = parseStringifiedFunction(values[i]);
                    if (typeof requestedValue[functionName] === "function") {
                        // Invoke the function with parameters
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
                            const { functionName: functionName, parameters: params } = parseStringifiedFunction(values[i]);
                            if (typeof requestedValue[functionName] === "function") {
                                // Invoke the function with parameters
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
        if (typeof requestedValue === "object") {
            requestedValue = JSON.stringify(requestedValue);
        }
        else if (typeof requestedValue === "string" && !options.isOnlyPayload) {
            modifiedValues[p1] = `${requestedValue}`;
            requestedValue = `"${requestedValue}"`;
        }
        if (!modifiedValues[p1]) {
            modifiedValues[p1] = requestedValue;
        }
        return requestedValue;
    }
    let matches = extractNestedStrings(inputString);
    matches.push(inputString);
    if (options.isOnlyPayload) {
        matches = ["@{payload}"];
    }
    for (let i = 0; i < matches.length; ++i) {
        if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length >= 2) {
            let result = replacer(matches[i], matches[i].slice(2, -1));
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
    let result = bracketMatchingAlgorithm(inputString);
    return { result: result, modifiedValues, parameters };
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
async function processPublishConfirmation(messagingPolicy, communicationPolicy, data, extractedCommunicationPolicyData, action, device, components, session, globalSession, deviceLogger) {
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
                    deviceLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
                    ws.send(payloadMessage); //! Change this to the websocket function being used in the handleWebsocket later.
                }
            });
        }
        if (messagingPolicy.retain) {
            confTransaction = await (0, exports.createTransaction)(action.id, messagingPolicy.topic.replace("@{deviceId}", device.id), payloadMessage ? JSON.parse(payloadMessage) : {}, messagingPolicy.id, components.filter((e) => e).map((e) => e.id), device.id, messagingPolicy.QOS || 1, session, globalSession, true);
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
                    deviceLogger.info(`Message sent from server to ${device.id}: ${payloadMessage}`);
                    ws.send(payloadMessage);
                }
            });
        }
        if (messagingPolicy.retain) {
            confTransaction = await (0, exports.createTransaction)(action.id, messagingPolicy.topic.replace("@{deviceId}", device.id), payloadMessage ? JSON.parse(payloadMessage) : {}, messagingPolicy.id, components.filter((e) => e).map((e) => e.id), device.id, messagingPolicy.QOS || 1, session, globalSession, true);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2FjdGlvbi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFtQkEsMEVBQXdGO0FBQ3hGLG1EQUE4RjtBQUM5RixxREF3QmdDO0FBQ2hDLDBFQU0rQztBQUUvQyxvREFBNEI7QUFFNUIsMkNBQStDO0FBQy9DLDJDQUErQztBQUMvQyxxREFBeUQ7QUFDekQsd0VBQXNGO0FBQ3RGLDZFQUFrRTtBQUNsRSw4REFBbUU7QUFDbkUsaURBQTZDO0FBQzdDLGdEQUF3QjtBQUN4QixrRkFBdUY7QUF1RDFFLFFBQUEsVUFBVSxHQUFHLGdCQUFnQixDQUFDO0FBQzlCLFFBQUEsV0FBVyxHQUFHLGdCQUFnQixDQUFDO0FBQy9CLFFBQUEsb0JBQW9CLEdBQUcsbUJBQW1CLENBQUM7QUFDM0MsUUFBQSxxQkFBcUIsR0FBRyxrQkFBa0IsQ0FBQztBQUV4RDs7Ozs7Ozs7Ozs7OztHQWFHO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxJQUF5QixFQUN6QixJQUdDO0lBRUQsSUFBSSxDQUFDO1FBQ0osSUFBSSxJQUFJLENBQUMsTUFBTSxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsTUFBTSxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxlQUFlLElBQUksSUFBSSxDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUM7WUFDekYsTUFBTSxFQUFFLGtCQUFrQixFQUFFLE9BQU8sRUFBRSxhQUFhLEVBQUUsU0FBUyxFQUFFLEdBQUcsTUFBTSx5QkFBeUIsQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUN4RyxJQUFJLElBQUksRUFBRSxDQUFDO2dCQUNWLElBQUksU0FBUyxHQUFHLE1BQU0sSUFBQSxrQ0FBd0IsRUFBQyxPQUFPLEVBQUUsSUFBSSxDQUFDLENBQUM7Z0JBQzlELElBQUksQ0FBQyxTQUFTO29CQUNiLE1BQU0sSUFBSSxLQUFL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