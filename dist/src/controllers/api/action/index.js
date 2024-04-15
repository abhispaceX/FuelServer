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