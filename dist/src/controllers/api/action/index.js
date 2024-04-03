"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processSpreadOfPayload = exports.processSearchableData = exports.extractData = exports.extractDataFromObjectTemplate = exports.fillPayloadTemplateValues = exports.extractNestedStrings = exports.handleQueryValue = exports.findActiveSessionsAndActions = exports.processPublishData = exports.processSubscribeData = exports.createTransaction = exports.retrieveActionContextData = exports.isValidParam = exports.isValidMessage = exports.handleMultipleActionRouting = exports.handleActionRouting = exports.deviceWithQuotesRegex = exports.paramWithQuotesRegex = exports.deviceRegex = exports.paramRegex = void 0;
const serverLogger_1 = require("../../../middleware/logger/serverLogger");
const services_1 = require("../../../data/services");
const srvc_mgSession_1 = require("../../../data/services/srvc-mgSession");
const ctrl_http_1 = require("./ctrl-http");
const ctrl_mqtt_1 = require("./ctrl-mqtt");
const ctrl_websocket_1 = require("./ctrl-websocket");
const mw_auth_1 = require("../../../middleware/authentication/mw-auth");
const route_validations_1 = require("../../../middleware/route-validations");
const ctrl_iot_thing_1 = require("../../mqtt/ctrl-iot-thing");
const wavefuel_utils_1 = require("wavefuel-utils");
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
            //! Add req.auth in if condition after testing.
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
                                    deviceLogger.info("Message Sent to " + device.id + " with the following Payload: " + (e?.payload ? JSON.stringify(e.payload) : e?.payload));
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
const processSubscribeData = async (device, action, actionSpec, messagingPolicy) => {
    if (!messagingPolicy)
        throw new Error("Invalid Messaging Policy, Could not process Payload appropriately.");
    let otaUrl = `${process.env.FUELSERVERURL}/api/${device.organizationId}/firmware/download/recent/bin/${device.id}`;
    const modMessagingPolicy = messagingPolicy;
    let confMessagingStructure = modMessagingPolicy.confPayloadFormat || "";
    let item = await (0, services_1.srvcItemReadById)(device.itemId);
    let itemConfig;
    if (item && item.ItemConfiguration) {
        itemConfig = await (0, services_1.srvcItemConfigurationReadById)(item.ItemConfiguration.id);
    }
    let communicationPolicy = (await (0, services_1.srvcCommunicationPolicyReadById)(device.ConnectionPolicy.communicationPolicyId));
    let ConnectionPolicy = await (0, services_1.srvcConnectionPolicyReadById)(device.ConnectionPolicy?.id);
    const data = {
        // Data to be used for replacing values in the payload template
        device: { id: device.id, deviceName: device.deviceName, metadata: device.metadata },
        action: { id: action.id, actionType: action.actionType, status: action.status },
        actionSpec: { topic: actionSpec.topic },
        item: item,
        itemConfig: itemConfig,
        itemConfigParameters: itemConfig?.ItemConfigParameters || [],
        itemId: device.itemId,
        actionId: action.id,
        deviceId: device.id,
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
        },
        publicKey: ConnectionPolicy?.Certificate?.publicKey,
        url: otaUrl,
    };
    let messagingPolicyPayloadTemplate = JSON.parse(modMessagingPolicy.payloadFormat.replace(exports.paramRegex, (match) => `"${match}"`).replace(exports.deviceRegex, (match) => `"${match}"`));
    let communicationPolicyTemplate = communicationPolicy.messageStructure
        .replace(exports.paramRegex, (match) => `"${match}"`)
        .replace(exports.deviceRegex, (match) => `"${match}"`);
    let extractedPayload = undefined;
    if (communicationPolicyTemplate.includes('..."@{payload}"')) {
        extractedPayload = processSpreadOfPayload(communicationPolicyTemplate, messagingPolicyPayloadTemplate, communicationPolicy.messageFormat || "JSON");
    }
    else {
        extractedPayload = extractDataFromObjectTemplate(JSON.parse(communicationPolicyTemplate), messagingPolicyPayloadTemplate, exports.deviceRegex, exports.extractData);
    }
    modMessagingPolicy.payloadFormat =
        communicationPolicy.messageStructure === "@{payload}"
            ? modMessagingPolicy.payloadFormat
            : JSON.stringify(extractedPayload["payload"][1])
                .replace(exports.paramWithQuotesRegex, (match) => match.slice(1, -1))
                .replace(exports.deviceWithQuotesRegex, (match) => match.slice(1, -1));
    if (modMessagingPolicy.confPayloadFormat && communicationPolicy.confMessageStructure !== "@{payload}") {
        let messagingPolicyConfPayloadTemplate = JSON.parse(modMessagingPolicy.confPayloadFormat.replace(exports.paramRegex, (match) => `"${match}"`).replace(exports.deviceRegex, (match) => `"${match}"`));
        let communicationPolicyTemplate = communicationPolicy.confMessageStructure
            .replace(exports.paramRegex, (match) => `"${match}"`)
            .replace(exports.deviceRegex, (match) => `"${match}"`);
        let extractedConfPayload = undefined;
        if (communicationPolicyTemplate.includes('..."@{payload}"')) {
            extractedConfPayload = processSpreadOfPayload(communicationPolicyTemplate, messagingPolicyConfPayloadTemplate, communicationPolicy.messageFormat || "JSON");
        }
        else {
            extractedConfPayload = extractDataFromObjectTemplate(JSON.parse(communicationPolicyTemplate), messagingPolicyConfPayloadTemplate, exports.deviceRegex, exports.extractData);
        }
        let confPayloadMessage = JSON.stringify(extractedConfPayload["payload"][1])
            .replace(exports.paramWithQuotesRegex, (match) => match.slice(1, -1))
            .replace(exports.deviceWithQuotesRegex, (match) => match.slice(1, -1));
        confMessagingStructure = (0, exports.fillPayloadTemplateValues)(confPayloadMessage, data, actionSpec.payload, {
            isSecureMessage: device.Item.isSecure,
        }).result; // Filling the payload data.
    }
    let { result, modifiedValues, parameters } = (0, exports.fillPayloadTemplateValues)(modMessagingPolicy.payloadFormat, data, actionSpec.payload, {
        isSecureMessage: device.Item.isSecure,
    }); // Filling the payload data.
    let searchedComponents = [...new Set(data.modifiedComponents)];
    let uniqueKey = modifiedValues.sessionId || null;
    // Processes the message being sent. Add the messageId to the message being sent change.
    if (uniqueKey || uniqueKey === 0) {
        data["sessionId"] = uniqueKey;
    }
    const { globalSession, session, sessionConfig, modAction } = await (0, exports.findActiveSessionsAndActions)(modMessagingPolicy, device, uniqueKey, searchedComponents, action);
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
    let transaction;
    if (messagingPolicy.retain) {
        transaction = await (0, exports.createTransaction)(action.id, actionSpec.topic.replace("@{deviceId}", device.id), data.payload, modMessagingPolicy.id, searchedComponents.map((e) => e.id), device.id, actionSpec.options?.qos || 1, session, globalSession);
    }
    data.transactionId = transaction?.id || Date.now();
    let message = "";
    if (communicationPolicy.messageStructure === "@{payload}") {
        message = JSON.stringify(data.payload);
    }
    else {
        messagingPolicyPayloadTemplate[extractedPayload["payload"][0]] = data.payload;
        let payloadTemplate = (0, exports.fillPayloadTemplateValues)(JSON.stringify(messagingPolicyPayloadTemplate)
            .replace(exports.paramWithQuotesRegex, (match) => match.slice(1, -1))
            .replace(exports.deviceWithQuotesRegex, (match) => match.slice(1, -1)), data, actionSpec.payload, { isSecureMessage: device.Item.isSecure });
        message = payloadTemplate.result;
        modifiedValues = {
            ...modifiedValues,
            ...payloadTemplate.modifiedValues,
        };
        parameters = {
            ...parameters,
            ...payloadTemplate.parameters,
        };
    }
    if (messagingPolicy.retain && transaction?.id) {
        (0, services_1.srvcTransactionUpdate)({
            data: {
                payload: JSON.parse(message),
            },
            where: {
                id: transaction.id,
            },
        }).catch(err => {
            serverLogger_1.serverLogger.error(err);
        });
    }
    return {
        message,
        session,
        globalSession,
        components: searchedComponents,
        communicationPolicy,
        transaction,
        confMessagingStructure,
        modifiedValues: modifiedValues,
        parameters,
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
        let values = p1.split(".");
        let arrayValues = [];
        for (let i = 0; i < values.length; ++i) {
            arrayValues = [];
            values[i] = values[i].replace(/\[(.*?)\]/g, (match, p1) => {
                arrayValues.push(p1);
                return "";
            });
            if (i === 0) {
                requestedValue = source[values[0]];
            }
            else {
                requestedValue = requestedValue[values[i]];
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
                        requestedValue = requestedValue[key];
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
    if (options.isOnlyPayload) {
        matches = ["@{payload}"];
    }
    for (let i = 0; i < matches.length; ++i) {
        if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length === 2) {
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
        throw new Error("Invalid Message Structure! Change message structure of this device's communiaction policy.");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvY29udHJvbGxlcnMvYXBpL2FjdGlvbi9pbmRleC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFtQkEsMEVBQXdGO0FBQ3hGLHFEQXdCZ0M7QUFDaEMsMEVBTStDO0FBRy9DLDJDQUErQztBQUMvQywyQ0FBK0M7QUFDL0MscURBQXlEO0FBQ3pELHdFQUFzRjtBQUN0Riw2RUFBa0U7QUFDbEUsOERBQW1FO0FBQ25FLG1EQUF3QztBQUN4QyxpREFBNkM7QUFDN0MsZ0RBQXdCO0FBQ3hCLGtGQUF1RjtBQXFEMUUsUUFBQSxVQUFVLEdBQUcsZ0JBQWdCLENBQUM7QUFDOUIsUUFBQSxXQUFXLEdBQUcsZ0JBQWdCLENBQUM7QUFDL0IsUUFBQSxvQkFBb0IsR0FBRyxtQkFBbUIsQ0FBQztBQUMzQyxRQUFBLHFCQUFxQixHQUFHLGtCQUFrQixDQUFDO0FBRXhEOzs7Ozs7Ozs7Ozs7O0dBYUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3hDLElBQXlCLEVBQ3pCLElBR0M7SUFFRCxJQUFJLENBQUM7UUFDSixJQUFJLElBQUksQ0FBQyxNQUFNLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxNQUFNLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLGVBQWUsSUFBSSxJQUFJLENBQUMsV0FBVyxDQUFDLEVBQUUsQ0FBQztZQUN6RiwrQ0FBK0M7WUFDL0MsTUFBTSxFQUFFLGtCQUFrQixFQUFFLE9BQU8sRUFBRSxhQUFhLEVBQUUsU0FBUyxFQUFFLEdBQUcsTUFBTSx5QkFBeUIsQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUN4RyxJQUFJLElBQUksRUFBRSxDQUFDO2dCQUNWLElBQUksU0FBUyxHQUFHLE1BQU0sSUFBQSxrQ0FBd0IsRUFBQyxPQUFPLEVBQUUsSUFBSSxDQUFDLENBQUM7Z0JBQzlELElBQUksQ0FBQyxTQUFTO29CQUNiLE1BQU0sSUFBSSxLQUFLLENBQ2QsaUpBQWlKLENBQ2pKLENBQUM7WUFDSixDQUFDO1lBQ0QsSUFBSSxPQUFPLElBQUksT0FBTyxDQUFDLE1BQU0sR0FBRyxDQUFDLElBQUksa0JBQWtCLElBQUksa0JBQWtCLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO2dCQUMxRixNQUFNLE1BQU0sR0FBRyxNQUFNLElBQUEsMkJBQWdCLEVBQUM7b0JBQ3JDLElBQUksRUFBRTt3QkFDTCxTQUFTLEVBQUUsU0FBUzt3QkFDcEIsTUFBTSxFQUFFLElBQUk7d0JBQ1osVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVLElBQUksU0FBUzt3QkFDeEMsV0FBVyxFQUFHLElBQUksQ0FBQyxXQUF1QixJQUFJLEtBQUs7d0JBQ25ELGVBQWUsRUFBRyxJQUFJLENBQUMsZUFBMkIsSUFBSSxLQUFLO3dCQUMzRCxTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVMsSUFBSSxJQUFJO3dCQUNqQyxPQUFPLEVBQUUsS0FBSzt3QkFDZCxRQUFRLEVBQUU7NEJBQ1QsT0FBTyxFQUFFLE9BQU87NEJBQ2hCLGFBQWEsRUFBRSxhQUFhOzRCQUM1QixrQkFBa0IsRUFBRSxrQkFBc0M7NEJBQzFELEdBQUcsSUFBSSxDQUFDLFFBQVE7eUJBQ2hCO3FCQUNEO2lCQUNELENBQUMsQ0FBQztnQkFDSCxNQUFNLGdCQUFnQixHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLE1BQU0sRUFBRSxFQUFFO29CQUNyRCxJQUFJLE1BQU0sRUFBRSxDQUFDO3dCQUNaLE1BQU0saUJBQWlCLEdBQUcsTUFBTSxDQUFDLGdCQUFnQixFQUFFLGlCQUFpQixDQUFDO3dCQUNyRSxNQUFNLFdBQVcsR0FBNkIsYUFBYSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLFNBQVMsQ0FBQyxRQUFRLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7d0JBQzNHLElBQUksV0FBVyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQzs0QkFDNUIsTUFBTSxlQUFlLEdBQUcsV0FBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsQ0FBQyxFQUFFLENBQUMsRUFBRSxFQUFFO2dDQUN0RCxJQUFJLGVBQWUsQ0FBQztnQ0FDcEIsSUFBSSxpQkFBaUIsS0FBSyxNQUFNLElBQUksQ0FBQyxFQUFFLENBQUM7b0NBQ3ZDLGVBQWUsR0FBRyxNQUFNLElBQUEsNEJBQWdCLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxNQUFNLENBQUMsQ0FBQztnQ0FDN0QsQ0FBQztnQ0FDRCxJQUFJLGlCQUFpQixLQUFLLFdBQVcsSUFBSSxDQUFDLEVBQUUsQ0FBQztvQ0FDNUMsZUFBZSxHQUFHLE1BQU0sSUFBQSxzQ0FBcUIsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLE1BQU0sQ0FBQyxDQUFDO2dDQUNsRSxDQUFDO2dDQUNELElBQUksaUJBQWlCLEtBQUssTUFBTSxJQUFJLENBQUMsRUFBRSxDQUFDO29DQUN2QyxlQUFlLEdBQUcsTUFBTSxJQUFBLDRCQUFnQixFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsTUFBTSxDQUFDLENBQUM7Z0NBQzdELENBQUM7Z0NBQ0QsTUFBTSxhQUFhLEdBQUcsTUFBTSxJQUFBLDJCQUFnQixFQUFDLEVBQUUsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxPQUFPLEVBQUUsSUFBSSxFQUFFLEVBQUUsQ0FBQyxDQUFDO2dDQUNwRyxJQUFJLE1BQU0sQ0FBQyxnQkFBZ0IsRUFBRSxnQkFBZ0IsRUFBRSxDQUFDO29DQUMvQyxNQUFNLFlBQVksR0FBRyxJQUFBLDhCQUFlLEVBQUMsTUFBTSxDQUFDLGdCQUFnQixFQUFFLGdCQUFnQixDQUFDLENBQUM7b0NBQ2hGLFlBQVksQ0FBQyxJQUFJLENBQUMsa0JBQWtCLEdBQUcsTUFBTSxDQUFDLEVBQUUsR0FBRywrQkFBK0IsR0FBRyxDQUFDLENBQUMsRUFBRSxPQUFPLENBQUEsQ0FBQyxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFBLENBQUMsQ0FBQSxDQUFDLEVBQUUsT0FBTyxDQUFDLENBQUMsQ0FBQztnQ0FDMUksQ0FBQztnQ0FDRCxPQUFPLGVBQWUsQ0FBQzs0QkFDeEIsQ0FBQyxDQUFDLENBQUM7NEJBQ0gsT0FBTyxDQUFDLE1BQU0sT0FBTyxDQUFDLFVBQVUsQ0FBQyxlQUFlLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLGVBQWUsRUFBRSxFQUFFO2dDQUMxRSxJQUFJLGVBQWUsQ0FBQyxNQUFNLEtBQUssVUFBVSxJQUFJLGVBQWUsQ0FBQyxNQUFNLEVBQUUsQ0FBQztvQ0FDckUsZUFBZSxDQUFDLE1BQU0sR0FBRyxFQUFFLE9BQU8sRUFBRSxlQUFlLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxLQUFLLEVBQUUsZUFBZSxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUUsQ0FBQztnQ0FDM0csQ0FBQztnQ0FDRCxPQUFPLGVBQWUsQ0FBQzs0QkFDeEIsQ0FBQyxDQUFDLENBQUM7d0JBQ0osQ0FBQztvQkFDRixDQUFDO2dCQUNGLENBQUMsQ0FBQyxDQUFDO2dCQUNILE9BQU8sQ0FBQyxNQUFNLE9BQU8sQ0FBQyxVQUFVLENBQUMsZ0JBQWdCLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLGVBQWUsRUFBRSxFQUFFO29CQUMzRSxJQUFJLGVBQWUsQ0FBQyxNQUFNLEtBQUssVUFBVSxJQUFJLGVBQWUsQ0FBQyxNQUFNLEVBQUUsQ0FBQzt3QkFDckUsZUFBZSxDQUFDLE1BQU0sR0FBRyxFQUFFLE9BQU8sRUFBRSxlQUFlLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxLQUFLLEVBQUUsZUFBZSxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUUsQ0FBQztvQkFDM0csQ0FBQztvQkFDRCxPQUFPLGVBQWUsQ0FBQztnQkFDeEIsQ0FBQyxDQUFDLENBQUM7WUFDSixDQUFDO1FBQ0YsQ0FBQztJQUNGLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsMkJBQVksQ0FBQyxLQUFLLENBQUMsNEVBQTRFLEdBQUcsRUFBRSxDQUFDLENBQUM7UUFDdEcsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQWhGRCxrREFnRkM7QUFFTSxLQUFLLFVBQVUsMkJBQTJCLENBQ2hELE9BQThCLEVBQzlCLElBR0M7SUFFRCxNQUFNLElBQUksR0FBRyxNQUFNLE9BQU8sQ0FBQyxVQUFVLENBQ3BDLE9BQU8sQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLENBQU0sRUFBRSxFQUFFO1FBQzVCLE1BQU0sTUFBTSxHQUFHLE1BQU0sbUJBQW1CLENBQUMsQ0FBQyxFQUFFLElBQUksQ0FBQyxDQUFDO1FBQ2xELE9BQU8sTUFBTSxDQUFDO0lBQ2YsQ0FBQyxDQUFDLENBQ0YsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLE1BQU0sRUFBRSxFQUFFO1FBQzFCLElBQUksTUFBTSxDQUFDLE1BQU0sS0FBSyxVQUFVLElBQUksTUFBTSxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQ25ELE1BQU0sQ0FBQyxNQUFNLEdBQUcsRUFBRSxPQUFPLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUM7UUFDaEYsQ0FBQztRQUNELE9BQU8sTUFBTSxDQUFDO0lBQ2YsQ0FBQyxDQUFDLENBQUM7QUFDSixDQUFDO0FBbkJELGtFQW1CQztBQUVEOzs7Ozs7Ozs7Ozs7Ozs7OztHQWlCRztBQUVJLEtBQUssVUFBVSxjQUFjLENBQ25DLE1BQXFHLEVBQ3JHLE9BQXdEO0lBRXhELElBQUksQ0FBQztRQUNKLE1BQU0sZUFBZSxHQUFxQyxNQUFNLElBQUEsdUNBQTRCLEVBQUM7WUFDNUYsS0FBSyxFQUFFO2dCQUNOLHFCQUFxQixFQUFFLE1BQU0sRUFBRSxnQkFBZ0IsRUFBRSxxQkFBcUI7Z0JBQ3RFLEtBQUssRUFBRSxPQUFPLENBQUMsS0FBSzthQUNwQjtZQUNELE9BQU8sRUFBRTtnQkFDUixVQUFVLEVBQUUsSUFBSTthQUNoQjtTQUNELENBQUMsQ0FBQztRQUNILElBQUksZUFBZSxJQUFJLGVBQWUsRUFBRSxVQUFVLEVBQUUsQ0FBQztZQUNwRCxNQUFNLFVBQVUsR0FBRyxlQUFlLEVBQUUsVUFBVSxDQUFDO1lBQy9DLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRLEVBQUUsQ0FBQztnQkFDMUIsTUFBTSxjQUFjLEdBQWEsTUFBTSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUM7Z0JBQzlELEtBQUssTUFBTSxTQUFTLElBQUksVUFBVSxJQUFJLEVBQUUsRUFBRSxDQUFDO29CQUMxQyxJQUNDLGNBQWMsQ0FBQyxRQUFRLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQzt3QkFDdkMsQ0FBQyxDQUNBLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxRQUFRLElBQUksT0FBTyxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsS0FBSyxRQUFRLENBQUM7NEJBQ3BGLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxTQUFTLElBQUksT0FBTyxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsS0FBSyxTQUFTLENBQUM7NEJBQ3RGLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxPQUFPLElBQUksT0FBTyxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsS0FBSyxRQUFRLENBQUM7NEJBQ25GLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxTQUFTO2dDQUM1QixPQUFPLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxLQUFLLFFBQVE7Z0NBQ25ELE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7NEJBQzNDLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxNQUFNLElBQUksT0FBTyxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsS0FBSyxRQUFRLENBQUM7NEJBQ2xGLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxNQUFNO2dDQUN4QixTQUFTLENBQUMsS0FBK0IsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEVBQUUsUUFBUSxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUM7NEJBQ3ZHLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxhQUFhO2dDQUNoQyxPQUFPLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxLQUFLLFFBQVE7Z0NBQ2xELFNBQVMsQ0FBQyxLQUE2QixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsRUFBRSxZQUFZLElBQUksT0FBTyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDO2dDQUN4RyxTQUFTLENBQUMsS0FBNkIsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEVBQUUsWUFBWSxJQUFJLE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDOzRCQUMzRyxDQUFDLFNBQVMsQ0FBQyxJQUFJLEtBQUssZUFBZTtnQ0FDbEMsT0FBTyxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsS0FBSyxRQUFRO2dDQUNuRCxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQztnQ0FDeEMsU0FBUyxDQUFDLEtBQTZCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLFlBQVksSUFBSSxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUM7Z0NBQ3hHLFNBQVMsQ0FBQyxLQUE2QixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsRUFBRSxZQUFZLElBQUksT0FBTyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLENBQUM7NEJBQzNHLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxPQUFPLElBQUksS0FBSyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQzlFLEVBQ0EsQ0FBQzt3QkFDRixNQUFNLElBQUksS0FBSyxDQUNkLGdEQUFnRCxTQUFTLENBQUMsSUFBSSxnREFDN0QsU0FBUyxDQUFDLElBQ1gsdUJBQXVCLElBQUksQ0FBQyxTQUFTLENBQUMsU0FBUyxDQUFDLEtBQUssRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLEdBQUcsQ0FDbEUsQ0FBQztvQkFDSCxDQUFDO2dCQUNGLENBQUM7WUFDRixDQUFDO1lBQ0QsT0FBTyxFQUFFLGVBQWUsRUFBRSxlQUFlLEVBQUUsT0FBTyxFQUFFLE9BQU8sQ0FBQyxPQUFPLEVBQUUsVUFBVSxFQUFFLFVBQVUsRUFBRSxNQUFNLEVBQUUsSUFBSSxFQUFFLENBQUM7UUFDN0csQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLElBQUksS0FBSyxDQUNkLGlEQUFpRCxPQUFPLENBQUMsS0FBSyxnQkFBZ0IsTUFBTSxDQUFDLEVBQUUsd0ZBQXdGLENBQy9LLENBQUM7UUFDSCxDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCwyQkFBWSxDQUFDLEtBQUssQ0FBQyxxRUFBcUUsR0FBRyxFQUFFLENBQUMsQ0FBQztRQUMvRixNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBN0RELHdDQTZEQztBQUVEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBeUJHO0FBRUksTUFBTSxZQUFZLEdBQUcsQ0FBQyxTQUFvQixFQUFFLEtBQVUsRUFBRSxFQUFFO0lBQ2hFLElBQ0MsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFFBQVEsSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLENBQUM7UUFDMUQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFNBQVMsSUFBSSxPQUFPLEtBQUssS0FBSyxTQUFTLENBQUM7UUFDNUQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE9BQU8sSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLENBQUM7UUFDekQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFNBQVMsSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLElBQUksS0FBSyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7UUFDOUUsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE1BQU0sSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLENBQUM7UUFDeEQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE1BQU0sSUFBSyxTQUFTLENBQUMsS0FBK0IsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEVBQUUsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQzFHLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxhQUFhO1lBQ2hDLE9BQU8sS0FBSyxLQUFLLFFBQVE7WUFDeEIsU0FBUyxDQUFDLEtBQTZCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLFlBQVksSUFBSSxLQUFLO1lBQzlFLFNBQVMsQ0FBQyxLQUE2QixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsRUFBRSxZQUFZLElBQUksS0FBSyxDQUFDO1FBQ2pGLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxlQUFlO1lBQ2xDLE9BQU8sS0FBSyxLQUFLLFFBQVE7WUFDekIsS0FBSyxHQUFHLENBQUMsS0FBSyxDQUFDO1lBQ2QsU0FBUyxDQUFDLEtBQTZCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLFlBQVksSUFBSSxLQUFLO1lBQzlFLFNBQVMsQ0FBQyxLQUE2QixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsRUFBRSxZQUFZLElBQUksS0FBSyxDQUFDO1FBQ2pGLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxPQUFPLElBQUksS0FBSyxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUNuRCxDQUFDO1FBQ0YsT0FBTyxJQUFJLENBQUM7SUFDYixDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU8sS0FBSyxDQUFDO0lBQ2QsQ0FBQztBQUNGLENBQUMsQ0FBQztBQXZCVyxRQUFBLFlBQVksZ0JBdUJ2QjtBQUVGOzs7Ozs7Ozs7Ozs7R0FZRztBQUNJLEtBQUssVUFBVSx5QkFBeUIsQ0FBQyxJQUF5QjtJQUN4RSxJQUFJLENBQUM7UUFDSixTQUFTLCtCQUErQixDQUFDLEdBQWE7WUFDckQsT0FBTyxDQUFDLEdBQUcsSUFBSSxHQUFHLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQztRQUMxQixDQUFDO1FBQ0QsU0FBUywrQkFBK0IsQ0FBQyxHQUFlLEVBQUUsR0FBVztZQUNwRSxNQUFNLElBQUksR0FBRyxJQUFJLEdBQUcsRUFBRSxDQUFDO1lBQ3ZCLE9BQU8sR0FBRyxDQUFDLE1BQU0sQ0FBQyxDQUFDLEdBQXdCLEVBQUUsRUFBRTtnQkFDOUMsTUFBTSxLQUFLLEdBQUcsR0FBRyxDQUFDLEdBQUcsQ0FBQyxDQUFDO2dCQUN2QixJQUFJLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDO29CQUN0QixJQUFJLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDO29CQUNoQixPQUFPLElBQUksQ0FBQztnQkFDYixDQUFDO2dCQUNELE9BQU8sS0FBSyxDQUFDO1lBQ2QsQ0FBQyxDQUFDLENBQUM7UUFDSixDQUFDO1FBQ0QsSUFBSSxPQUFPLEdBQStCLEVBQUUsRUFDM0Msa0JBQWtCLEdBQTRDLEVBQUUsQ0FBQztRQUNsRSxNQUFNLGFBQWEsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLEVBQUUsRUFBRTtZQUM5QyxNQUFNLEVBQUUsR0FBRyxDQUFDLENBQUM7WUFDYixNQUFNLE9BQU8sR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDO1lBQzFCLE1BQU0sT0FBTyxHQUFHLENBQUMsQ0FBQyxPQUFPLENBQUM7WUFDMUIsTUFBTSxVQUFVLEdBQUcsSUFBSSxDQUFDLFVBQVUsQ0FBQztZQUNuQyxNQUFNLFNBQVMsR0FBYSxFQUFFLENBQUM7WUFDL0IsSUFBSSxVQUFVLEdBQUcsQ0FBQyxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7WUFDcEMsVUFBVSxDQUFDLENBQUMsQ0FBQyxHQUFHLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUMsT0FBTyxDQUFDLElBQUksRUFBRSxHQUFHLENBQUMsQ0FBQztZQUM5RCxNQUFNLENBQUMsUUFBUSxFQUFFLFNBQVMsRUFBRSxPQUFPLEVBQUUsU0FBUyxDQUFDLEdBQUcsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDekUsTUFBTSxhQUFhLEdBQUcsU0FBUyxLQUFLLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsT0FBTyxFQUFFLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxPQUFPLEVBQUUsWUFBWSxDQUFDLENBQUM7WUFDaEksT0FBTztnQkFDTixFQUFFO2dCQUNGLGFBQWE7Z0JBQ2IsS0FBSyxFQUFFLENBQUMsQ0FBQyxLQUFLO2dCQUNkLFFBQVE7Z0JBQ1IsU0FBUztnQkFDVCxPQUFPO2dCQUNQLFNBQVM7Z0JBQ1QsT0FBTztnQkFDUCxVQUFVO2dCQUNWLE9BQU87Z0JBQ1AsU0FBUzthQUNULENBQUM7UUFDSCxDQUFDLENBQUMsQ0FBQztRQUNILE1BQU0saUJBQWlCLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUMxQyxhQUFhLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUU7WUFDaEMsSUFBSSxDQUFDLENBQUMsU0FBUyxLQUFLLFFBQVEsRUFBRSxDQUFDO2dCQUM5QixhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsU0FBUyxHQUFHLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDO2dCQUN6QyxPQUFPLENBQUMsQ0FBQyxPQUFPLENBQUM7WUFDbEIsQ0FBQztpQkFBTSxJQUFJLENBQUMsQ0FBQyxTQUFTLEtBQUssT0FBTyxFQUFFLENBQUM7Z0JBQ3BDLE1BQU0sS0FBSyxHQUFHLENBQUMsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLENBQUMsU0FBUyxFQUFFLENBQUMsQ0FBQyxPQUFPLEVBQUUsQ0FBQyxDQUFDLFNBQVMsQ0FBQyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztnQkFDMUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxHQUFHLE1BQU0sSUFBQSx1Q0FBc0IsRUFBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUM7Z0JBQzNELElBQUksTUFBTSxFQUFFLENBQUM7b0JBQ1osYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLFNBQVMsR0FBRyxNQUFNLENBQUM7b0JBQ3BDLE9BQU8sTUFBTSxDQUFDO2dCQUNmLENBQUM7Z0JBQ0QsT0FBTyxFQUFFLENBQUM7WUFDWCxDQUFDO1lBQ0QsT0FBTyxFQUFFLENBQUM7UUFDWCxDQUFDLENBQUMsQ0FDRixDQUFDO1FBQ0YsTUFBTSxTQUFTLEdBQWEsK0JBQStCLENBQzFELGlCQUFpQixDQUFDLElBQUksRUFBRSxDQUFDLE1BQU0sQ0FBQyxDQUFDLE9BQU8sRUFBRSxFQUFFLENBQUMsT0FBTyxLQUFLLFNBQVMsSUFBSSxPQUFPLEtBQUssRUFBRSxDQUFDLENBQ3JGLENBQUM7UUFDRixPQUFPLEdBQUcsTUFBTSxJQUFBLGlDQUFzQixFQUFDLFNBQVMsQ0FBQyxDQUFDO1FBQ2xELE9BQU8sR0FBRyxPQUFPLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNuQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsTUFBTSxFQUFFLEVBQUU7WUFDMUIsSUFBSSxNQUFPLENBQUMsZ0JBQWdCLEVBQUUsQ0FBQztnQkFDOUIsa0JBQWtCLENBQUMsSUFBSSxDQUFDLE1BQU8sQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDO1lBQ25ELENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztRQUNILE1BQU0scUJBQXFCLEdBQUcsK0JBQStCLENBQUMsa0JBQWtCLEVBQUUsSUFBSSxDQUFDLENBQUM7UUFDeEYsT0FBTyxFQUFFLGtCQUFrQixFQUFFLHFCQUFxQixFQUFFLE9BQU8sRUFBRSxhQUFhLEVBQUUsU0FBUyxFQUFFLENBQUM7SUFDekYsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCwyQkFBWSxDQUFDLEtBQUssQ0FBQyx1RUFBdUUsR0FBRyxFQUFFLENBQUMsQ0FBQztRQUNqRyxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBM0VELDhEQTJFQztBQUVNLE1BQU0saUJBQWlCLEdBQUcsS0FBSyxFQUNyQyxRQUE0QixFQUM1QixLQUFhLEVBQ2IsT0FBNEIsRUFDNUIsaUJBQXFDLEVBQ3JDLFlBQXNCLEVBQ3RCLFFBQWdCLEVBQ2hCLEdBQXdCLEVBQ3hCLGFBQThCLEVBQzlCLE9BQXdCLEVBQ3hCLGNBQXdCLEVBQ1QsRUFBRTtJQUNqQixJQUFJLENBQUM7UUFDSixJQUFJLFVBQVUsR0FBcUMsRUFBRSxDQUFDO1FBQ3RELElBQUksT0FBTyxFQUFFLENBQUM7WUFDYixVQUFVLENBQUMsSUFBSSxDQUFDO2dCQUNmLEVBQUUsRUFBRSxPQUFPLENBQUMsRUFBRTthQUNkLENBQUMsQ0FBQztRQUNKLENBQUM7UUFDRCxJQUFJLGFBQWEsRUFBRSxDQUFDO1lBQ25CLFVBQVUsQ0FBQyxJQUFJLENBQUM7Z0JBQ2YsRUFBRSxFQUFFLGFBQWEsQ0FBQyxFQUFFO2FBQ3BCLENBQUMsQ0FBQztRQUNKLENBQUM7UUFDRCxNQUFNLFdBQVcsR0FBRyxNQUFNLElBQUEsZ0NBQXFCLEVBQUM7WUFDL0MsSUFBSSxFQUFFO2dCQUNMLFFBQVEsRUFBRSxRQUFRO2dCQUNsQixLQUFLLEVBQUUsS0FBSztnQkFDWixPQUFPLEVBQUUsT0FBTztnQkFDaEIsR0FBRyxFQUFFLEdBQUc7Z0JBQ1IsaUJBQWlCLEVBQUUsaUJBQWlCO2dCQUNwQyxRQUFRLEVBQUUsUUFBUTtnQkFDbEIsVUFBVSxFQUFFO29CQUNYLE9BQU8sRUFBRSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUU7d0JBQy9CLE9BQU87NEJBQ04sRUFBRSxFQUFFLENBQUM7eUJBQ0wsQ0FBQztvQkFDSCxDQUFDLENBQUM7aUJBQ0Y7Z0JBQ0QsUUFBUSxFQUFFO29CQUNULE9BQU8sRUFBRSxVQUFVO2lCQUNuQjtnQkFDRCxjQUFjLEVBQUUsY0FBYyxJQUFJLEtBQUs7YUFDdkM7U0FDRCxDQUFDLENBQUM7UUFDSCxPQUFPLFdBQVcsQ0FBQztJQUNwQixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUMsQ0FBQztBQWpEVyxRQUFBLGlCQUFpQixxQkFpRDVCO0FBRUssTUFBTSxvQkFBb0IsR0FBRyxLQUFLLEVBQ3hDLE1BS0MsRUFDRCxNQUFjLEVBQ2QsVUFBc0IsRUFDdEIsZUFBaUQsRUFDaEQsRUFBRTtJQUNILElBQUksQ0FBQyxlQUFlO1FBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxvRUFBb0UsQ0FBQyxDQUFDO0lBQzVHLElBQUksTUFBTSxHQUFXLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxhQUFhLFFBQVEsTUFBTSxDQUFDLGNBQWMsaUNBQWlDLE1BQU0sQ0FBQyxFQUFFLEVBQUUsQ0FBQztJQUMzSCxNQUFNLGtCQUFrQixHQUFHLGVBQWUsQ0FBQztJQUMzQyxJQUFJLHNCQUFzQixHQUFHLGtCQUFrQixDQUFDLGlCQUFpQixJQUFJLEVBQUUsQ0FBQztJQUN4RSxJQUFJLElBQUksR0FBRyxNQUFNLElBQUEsMkJBQWdCLEVBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDO0lBQ2pELElBQUksVUFBVSxDQUFDO0lBQ2YsSUFBSSxJQUFJLElBQUksSUFBSSxDQUFDLGlCQUFpQixFQUFFLENBQUM7UUFDcEMsVUFBVSxHQUFHLE1BQU0sSUFBQSx3Q0FBNkIsRUFBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsRUFBRSxDQUFDLENBQUM7SUFDN0UsQ0FBQztJQUNELElBQUksbUJBQW1CLEdBQXdDLENBQUMsTUFBTSxJQUFBLDBDQUErQixFQUNwRyxNQUFPLENBQUMsZ0JBQWlCLENBQUMscUJBQXFCLENBQy9DLENBQUUsQ0FBQztJQUNKLElBQUksZ0JBQWdCLEdBQXFDLE1BQU0sSUFBQSx1Q0FBNEIsRUFBQyxNQUFNLENBQUMsZ0JBQWdCLEVBQUUsRUFBRyxDQUFDLENBQUM7SUFDMUgsTUFBTSxJQUFJLEdBQXdCO1FBQ2pDLCtEQUErRDtRQUMvRCxNQUFNLEVBQUUsRUFBRSxFQUFFLEVBQUUsTUFBTSxDQUFDLEVBQUUsRUFBRSxVQUFVLEVBQUUsTUFBTSxDQUFDLFVBQVUsRUFBRSxRQUFRLEVBQUUsTUFBTSxDQUFDLFFBQVEsRUFBRTtRQUNuRixNQUFNLEVBQUUsRUFBRSxFQUFFLEVBQUUsTUFBTSxDQUFDLEVBQUUsRUFBRSxVQUFVLEVBQUUsTUFBTSxDQUFDLFVBQVUsRUFBRSxNQUFNLEVBQUUsTUFBTSxDQUFDLE1BQU0sRUFBRTtRQUMvRSxVQUFVLEVBQUUsRUFBRSxLQUFLLEVBQUUsVUFBVSxDQUFDLEtBQUssRUFBRTtRQUN2QyxJQUFJLEVBQUUsSUFBSTtRQUNWLFVBQVUsRUFBRSxVQUFVO1FBQ3RCLG9CQUFvQixFQUFFLFVBQVUsRUFBRSxvQkFBb0IsSUFBSSxFQUFFO1FBQzVELE1BQU0sRUFBRSxNQUFNLENBQUMsTUFBTTtRQUNyQixRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7UUFDbkIsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO1FBQ25CLFlBQVksRUFBRSxNQUFNLENBQUMsVUFBVSxFQUFFLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztRQUNqRCxVQUFVLEVBQUUsTUFBTSxDQUFDLFVBQVU7UUFDN0IsU0FBUyxFQUFFLEVBQUU7UUFDYixrQkFBa0IsRUFBRSxFQUFFO1FBQ3RCLE1BQU0sRUFBRSxtQkFBbUIsRUFBRSxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDO1FBQ3pELEtBQUssRUFBRSxNQUFNLENBQUMsV0FBVztRQUN6QixTQUFTLEVBQUUsVUFBVSxDQUFDLE9BQU8sQ0FBQyxTQUFTLElBQUk7WUFDMUMsWUFBWSxFQUFFLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFO1lBQ3RDLFNBQVMsRUFBRSxJQUFJLENBQUMsR0FBRyxFQUFFO1NBQ3JCO1FBQ0QsU0FBUyxFQUFFO1lBQ1YsWUFBWSxFQUFFLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFO1lBQ3RDLFNBQVMsRUFBRSxJQUFJLENBQUMsR0FBRyxFQUFFO1NBQ3JCO1FBQ0QsU0FBUyxFQUFFLGdCQUFnQixFQUFFLFdBQVcsRUFBRSxTQUFTO1FBQ25ELEdBQUcsRUFBRSxNQUFNO0tBQ1gsQ0FBQztJQUVGLElBQUksOEJBQThCLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FDOUMsa0JBQWtCLENBQUMsYUFBYyxDQUFDLE9BQU8sQ0FBQyxrQkFBVSxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDLG1CQUFXLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FDNUgsQ0FBQztJQUNGLElBQUksMkJBQTJCLEdBQUcsbUJBQW1CLENBQUMsZ0JBQWdCO1NBQ3BFLE9BQU8sQ0FBQyxrQkFBVSxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDO1NBQzVDLE9BQU8sQ0FBQyxtQkFBVyxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7SUFDaEQsSUFBSSxnQkFBZ0IsR0FBUSxTQUFTLENBQUM7SUFDdEMsSUFBSSwyQkFBMkIsQ0FBQyxRQUFRLENBQUMsaUJBQWlCLENBQUMsRUFBRSxDQUFDO1FBQzdELGdCQUFnQixHQUFHLHNCQUFzQixDQUN4QywyQkFBMkIsRUFDM0IsOEJBQThCLEVBQzlCLG1CQUFtQixDQUFDLGFBQWEsSUFBSSxNQUFNLENBQzNDLENBQUM7SUFDSCxDQUFDO1NBQU0sQ0FBQztRQUNQLGdCQUFnQixHQUFHLDZCQUE2QixDQUMvQyxJQUFJLENBQUMsS0FBSyxDQUFDLDJCQUEyQixDQUFDLEVBQ3ZDLDhCQUE4QixFQUM5QixtQkFBVyxFQUNYLG1CQUFXLENBQ1gsQ0FBQztJQUNILENBQUM7SUFFRCxrQkFBa0IsQ0FBQyxhQUFhO1FBQy9CLG1CQUFtQixDQUFDLGdCQUFnQixLQUFLLFlBQVk7WUFDcEQsQ0FBQyxDQUFDLGtCQUFrQixDQUFDLGFBQWM7WUFDbkMsQ0FBQyxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsZ0JBQWdCLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7aUJBQzdDLE9BQU8sQ0FBQyw0QkFBb0IsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztpQkFDNUQsT0FBTyxDQUFDLDZCQUFxQixFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFFbkUsSUFBSSxrQkFBa0IsQ0FBQyxpQkFBaUIsSUFBSSxtQkFBbUIsQ0FBQyxvQkFBb0IsS0FBSyxZQUFZLEVBQUUsQ0FBQztRQUN2RyxJQUFJLGtDQUFrQyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQ2xELGtCQUFrQixDQUFDLGlCQUFpQixDQUFDLE9BQU8sQ0FBQyxrQkFBVSxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDLG1CQUFXLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FDL0gsQ0FBQztRQUNGLElBQUksMkJBQTJCLEdBQUcsbUJBQW1CLENBQUMsb0JBQW9CO2FBQ3hFLE9BQU8sQ0FBQyxrQkFBVSxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDO2FBQzVDLE9BQU8sQ0FBQyxtQkFBVyxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7UUFDaEQsSUFBSSxvQkFBb0IsR0FBUSxTQUFTLENBQUM7UUFDMUMsSUFBSSwyQkFBMkIsQ0FBQyxRQUFRLENBQUMsaUJBQWlCLENBQUMsRUFBRSxDQUFDO1lBQzdELG9CQUFvQixHQUFHLHNCQUFzQixDQUM1QywyQkFBMkIsRUFDM0Isa0NBQWtDLEVBQ2xDLG1CQUFtQixDQUFDLGFBQWEsSUFBSSxNQUFNLENBQzNDLENBQUM7UUFDSCxDQUFDO2FBQU0sQ0FBQztZQUNQLG9CQUFvQixHQUFHLDZCQUE2QixDQUNuRCxJQUFJLENBQUMsS0FBSyxDQUFDLDJCQUEyQixDQUFDLEVBQ3ZDLGtDQUFrQyxFQUNsQyxtQkFBVyxFQUNYLG1CQUFXLENBQ1gsQ0FBQztRQUNILENBQUM7UUFFRCxJQUFJLGtCQUFrQixHQUFHLElBQUksQ0FBQyxTQUFTLENBQUMsb0JBQW9CLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7YUFDekUsT0FBTyxDQUFDLDRCQUFvQixFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO2FBQzVELE9BQU8sQ0FBQyw2QkFBcUIsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBRWhFLHNCQUFzQixHQUFHLElBQUEsaUNBQXlCLEVBQUMsa0JBQWtCLEVBQUUsSUFBSSxFQUFFLFVBQVUsQ0FBQyxPQUFPLEVBQUU7WUFDaEcsZUFBZSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsUUFBUTtTQUNyQyxDQUFDLENBQUMsTUFBTSxDQUFDLENBQUMsNEJBQTRCO0lBQ3hDLENBQUM7SUFFRCxJQUFJLEVBQUUsTUFBTSxFQUFFLGNBQWMsRUFBRSxVQUFVLEVBQUUsR0FBRyxJQUFBLGlDQUF5QixFQUFDLGtCQUFrQixDQUFDLGFBQWEsRUFBRSxJQUFJLEVBQUUsVUFBVSxDQUFDLE9BQU8sRUFBRTtRQUNsSSxlQUFlLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRO0tBQ3JDLENBQUMsQ0FBQyxDQUFDLDRCQUE0QjtJQUNoQyxJQUFJLGtCQUFrQixHQUFVLENBQUMsR0FBRyxJQUFJLEdBQUcsQ0FBQyxJQUFJLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxDQUFDO0lBQ3RFLElBQUksU0FBUyxHQUFHLGNBQWMsQ0FBQyxTQUFTLElBQUksSUFBSSxDQUFDO0lBQ2pELHdGQUF3RjtJQUN4RixJQUFJLFNBQVMsSUFBSSxTQUFTLEtBQUssQ0FBQyxFQUFFLENBQUM7UUFDbEMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxHQUFHLFNBQVMsQ0FBQztJQUMvQixDQUFDO0lBQ0QsTUFBTSxFQUFFLGFBQWEsRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFLFNBQVMsRUFBRSxHQUFHLE1BQU0sSUFBQSxvQ0FBNEIsRUFDOUYsa0JBQWtCLEVBQ2xCLE1BQU0sRUFDTixTQUFTLEVBQ1Qsa0JBQWtCLEVBQ2xCLE1BQU0sQ0FDTixDQUFDO0lBQ0YsSUFBSSxDQUFDLEtBQUssR0FBRyxVQUFVLENBQUMsU0FBUyxDQUFDO0lBRWxDLElBQUksbUJBQW1CLENBQUMsYUFBYSxLQUFLLE1BQU0sRUFBRSxDQUFDO1FBQ2xELElBQUksQ0FBQyxPQUFPLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUNuQyxDQUFDO1NBQU0sSUFBSSxtQkFBbUIsQ0FBQyxhQUFhLEtBQUssT0FBTyxFQUFFLENBQUM7UUFDMUQsSUFBSSxDQUFDLE9BQU8sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDO0lBQ25DLENBQUM7U0FBTSxDQUFDO1FBQ1AsTUFBTSxJQUFJLEtBQUssQ0FBQyw0RkFBNEYsQ0FBQyxDQUFDO0lBQy9HLENBQUM7SUFFRCxJQUFJLFdBQWtELENBQUM7SUFDdkQsSUFBSSxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUM7UUFDNUIsV0FBVyxHQUFHLE1BQU0sSUFBQSx5QkFBaUIsRUFDcEMsTUFBTSxDQUFDLEVBQUUsRUFDVCxVQUFVLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxhQUFhLEVBQUUsTUFBTSxDQUFDLEVBQUUsQ0FBQyxFQUNsRCxJQUFJLENBQUMsT0FBTyxFQUNaLGtCQUFrQixDQUFDLEVBQUUsRUFDckIsa0JBQWtCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLEVBQ25DLE1BQU0sQ0FBQyxFQUFFLEVBQ1QsVUFBVSxDQUFDLE9BQU8sRUFBRSxHQUFHLElBQUksQ0FBQyxFQUM1QixPQUFPLEVBQ1AsYUFBYSxDQUNiLENBQUM7SUFDSCxDQUFDO0lBRUQsSUFBSSxDQUFDLGFBQWEsR0FBRyxXQUFXLEVBQUUsRUFBRSxJQUFJLElBQUksQ0FBQyxHQUFHLEVBQUUsQ0FBQztJQUNuRCxJQUFJLE9BQU8sR0FBRyxFQUFFLENBQUM7SUFDakIsSUFBSSxtQkFBbUIsQ0FBQyxnQkFBZ0IsS0FBSyxZQUFZLEVBQUUsQ0FBQztRQUMzRCxPQUFPLEdBQUcsSUFBSSxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUM7SUFDeEMsQ0FBQztTQUFNLENBQUM7UUFDUCw4QkFBOEIsQ0FBQyxnQkFBZ0IsQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLElBQUksQ0FBQyxPQUFPLENBQUM7UUFDOUUsSUFBSSxlQUFlLEdBQUcsSUFBQSxpQ0FBeUIsRUFDOUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyw4QkFBOEIsQ0FBQzthQUM1QyxPQUFPLENBQUMsNEJBQW9CLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7YUFDNUQsT0FBTyxDQUFDLDZCQUFxQixFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQy9ELElBQUksRUFDSixVQUFVLENBQUMsT0FBTyxFQUNsQixFQUFFLGVBQWUsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUN6QyxDQUFDO1FBQ0YsT0FBTyxHQUFHLGVBQWUsQ0FBQyxNQUFNLENBQUM7UUFDakMsY0FBYyxHQUFHO1lBQ2hCLEdBQUcsY0FBYztZQUNqQixHQUFHLGVBQWUsQ0FBQyxjQUFjO1NBQ2pDLENBQUM7UUFDRixVQUFVLEdBQUc7WUFDWixHQUFHLFVBQVU7WUFDYixHQUFHLGVBQWUsQ0FBQyxVQUFVO1NBQzdCLENBQUM7SUFDSCxDQUFDO0lBRUQsSUFBSSxlQUFlLENBQUMsTUFBTSxJQUFJLFdBQVcsRUFBRSxFQUFFLEVBQUUsQ0FBQztRQUMvQyxJQUFBLGdDQUFxQixFQUFDO1lBQ3JCLElBQUksRUFBRTtnQkFDTCxPQUFPLEVBQUUsSUFBSSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUM7YUFDNUI7WUFDRCxLQUFLLEVBQUU7Z0JBQ04sRUFBRSxFQUFFLFdBQVcsQ0FBQyxFQUFFO2FBQ2xCO1NBQ0QsQ0FBQyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsRUFBRTtZQUNkLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3pCLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztJQUVELE9BQU87UUFDTixPQUFPO1FBQ1AsT0FBTztRQUNQLGFBQWE7UUFDYixVQUFVLEVBQUUsa0JBQWtCO1FBQzlCLG1CQUFtQjtRQUNuQixXQUFXO1FBQ1gsc0JBQXNCO1FBQ3RCLGNBQWMsRUFBRSxjQUFjO1FBQzlCLFVBQVU7S0FDVixDQUFDO0FBQ0gsQ0FBQyxDQUFDO0FBNU1XLFFBQUEsb0JBQW9CLHdCQTRNL0I7QUFFSyxLQUFLLFVBQVUsa0JBQWtCLENBQ3ZDLEdBQWlDLEVBQ2pDLE1BTUMsRUFDRCxlQUFzSTtJQUV0SSxJQUFJLENBQUM7UUFDSixNQUFNLFVBQVUsR0FBRyxjQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRSxnQkFBZ0IsR0FBRyxNQUFNLENBQUMsZ0JBQWlCLENBQUMsZ0JBQWdCLENBQUMsQ0FBQyxDQUFDLHVFQUF1RTtRQUM5SyxNQUFNLFlBQVksR0FBRyx1QkFBTSxDQUFDLGNBQWMsQ0FBQyxVQUFVLEVBQUUsSUFBSSxDQUFDLENBQUM7UUFDN0QsWUFBWSxDQUFDLElBQUksQ0FBQyxnQ0FBZ0MsR0FBRyxNQUFNLENBQUMsRUFBRSxHQUFHLElBQUksR0FBRyxHQUFHLENBQUMsQ0FBQztRQUM3RSxJQUFJLE9BQTRCLEVBQy9CLEtBQUssR0FBVyxFQUFFLEVBQ2xCLE9BQU8sR0FBd0IsRUFBRSxDQUFDO1FBQ25DLElBQUksa0JBR1EsQ0FBQztRQUNiLElBQUksTUFBTSxDQUFDO1FBQ1gsSUFBSSxtQkFBbUIsR0FBd0IsRUFBRSxDQUFDO1FBQ2xELElBQUksZ0NBQWdDLEdBQStCLEVBQUUsQ0FBQztRQUN0RSxJQUFJLGtCQUFzQyxDQUFDO1FBQzNDLElBQUksVUFBVSxHQUFxQyxFQUFFLENBQUM7UUFDdEQsSUFBSSxXQUFvQyxDQUFDO1FBQ3pDLElBQUksZUFBd0MsQ0FBQztRQUM3QyxJQUFJLE9BQU8sR0FBK0IsU0FBUyxDQUFDO1FBQ3BELElBQUksU0FBUyxDQUFDO1FBRWQsSUFBSSxDQUFDLE1BQU0sQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDO1lBQzlCLEdBQUc7WUFDSCxNQUFNLElBQUksS0FBSyxDQUFDLGlEQUFpRCxHQUFHLE1BQU0sQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNoRixDQUFDO1FBQ0QsSUFBSSxtQkFBbUIsR0FBd0MsQ0FBQyxNQUFNLElBQUEsMENBQStCLEVBQ3BHLE1BQU8sQ0FBQyxnQkFBaUIsQ0FBQyxxQkFBcUIsQ0FDL0MsQ0FBRSxDQUFDO1FBQ0osSUFBSSxDQUFDLG1CQUFtQixFQUFFLENBQUM7WUFDMUIsTUFBTSxJQUFJLEtBQUssQ0FBQyxpQ0FBaUMsQ0FBQyxDQUFDO1FBQ3BELENBQUM7UUFFRCxJQUFJLE9BQU8sR0FBRyxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQzdCLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxhQUFhLEVBQUUsQ0FBQztnQkFDeEMsTUFBTSxJQUFJLEtBQUssQ0FBQywrQ0FBK0MsQ0FBQyxDQUFDO1lBQ2xFLENBQUM7WUFDRCxPQUFPLEdBQUcsY0FBYyxDQUFDLEdBQUcsRUFBRSxtQkFBbUIsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUNsRSxDQUFDO2FBQU0sQ0FBQztZQUNQLE9BQU8sR0FBRyxHQUFHLENBQUM7UUFDZixDQUFDO1FBQ0QsSUFBSSwyQkFBMkIsR0FBRyxtQkFBbUIsQ0FBQyxnQkFBZ0I7YUFDcEUsT0FBTyxDQUFDLGtCQUFVLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUM7YUFDNUMsT0FBTyxDQUFDLG1CQUFXLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQztRQUVoRCxJQUFJLDJCQUEyQixDQUFDLFFBQVEsQ0FBQyxpQkFBaUIsQ0FBQyxFQUFFLENBQUM7WUFDN0QsZ0NBQWdDLEdBQUcsc0JBQXNCLENBQ3hELDJCQUEyQixFQUMzQixPQUFPLEVBQ1AsbUJBQW1CLENBQUMsYUFBYSxJQUFJLE1BQU0sQ0FDM0MsQ0FBQztRQUNILENBQUM7YUFBTSxDQUFDO1lBQ1AsZ0NBQWdDLEdBQUcsNkJBQTZCLENBQy9ELElBQUksQ0FBQyxLQUFLLENBQUMsMkJBQTJCLENBQUMsRUFDdkMsT0FBTyxFQUNQLG1CQUFXLEVBQ1gsbUJBQVcsQ0FDWCxDQUFDO1FBQ0gsQ0FBQztRQUNELElBQUksYUFBYSxHQUErQixNQUFNLElBQUEscUNBQW9CLEVBQUM7WUFDMUUsS0FBSyxFQUFFO2dCQUNOLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtnQkFDbkIsUUFBUSxFQUFFLElBQUk7Z0JBQ2QsU0FBUyxFQUFFO29CQUNWLE1BQU0sRUFBRTt3QkFDUCxLQUFLLEVBQUUsSUFBSTtxQkFDWDtpQkFDRDthQUNEO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxnQ0FBZ0MsQ0FBQyxlQUFlLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxJQUFBLDZCQUFTLEVBQUMsZ0NBQWdDLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO1lBQzdILGtCQUFrQixHQUFHLE1BQU0sSUFBQSxrQ0FBdUIsRUFBQyxnQ0FBZ0MsQ0FBQyxlQUFlLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3pHLElBQUksa0JBQWtCLEVBQUUsUUFBUSxFQUFFLENBQUM7Z0JBQ2xDLE1BQU0sR0FBRyxNQUFNLElBQUEsNkJBQWtCLEVBQUMsa0JBQWtCLENBQUMsUUFBUSxDQUFDLENBQUM7Z0JBQy9ELElBQUksTUFBTSxFQUFFLENBQUM7b0JBQ1osT0FBTyxHQUFHLE1BQU0sSUFBQSxxQ0FBb0IsRUFBQzt3QkFDcEMsS0FBSyxFQUFFOzRCQUNOLGNBQWMsRUFBRSxNQUFNLENBQUMsRUFBRTs0QkFDekIsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFOzRCQUNuQixRQUFRLEVBQUUsSUFBSTt5QkFDZDtxQkFDRCxDQUFDLENBQUM7Z0JBQ0osQ0FBQztZQUNGLENBQUM7WUFDRCxJQUFJLGtCQUFrQixFQUFFLFlBQVksRUFBRSxDQUFDO2dCQUN0QyxVQUFVLEdBQUcsTUFBTSxJQUFBLG9DQUF5QixFQUFDLGtCQUFrQixFQUFFLFlBQVksQ0FBQyxDQUFDO1lBQ2hGLENBQUM7UUFDRixDQUFDO1FBRUQsSUFBSSxDQUFDLGVBQWUsSUFBSSxPQUFPLGdDQUFnQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQzFGLEtBQUssR0FBRyxNQUFNLENBQUMsZ0JBQWlCLENBQUMsY0FBYyxDQUFDLFdBQVcsRUFBRSxHQUFHLHNCQUFzQixHQUFHLGdDQUFnQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3RJLE9BQU8sR0FBRyxnQ0FBZ0MsQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUN6RCxJQUFJLHdCQUF3QixHQUFHLG1CQUFtQixDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsQ0FBQyxlQUFlLEVBQUUsRUFBRSxDQUFDLGVBQWUsQ0FBQyxLQUFLLEtBQUssS0FBSyxDQUFDLENBQUMsQ0FBQyxxREFBcUQ7WUFDN0ssa0JBQWtCLEdBQUcsd0JBQXdCLENBQUMsQ0FBQyxDQUFDLE1BQU0sSUFBQSxzQ0FBMkIsRUFBQyx3QkFBd0IsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDO1FBQ3ZILENBQUM7YUFBTSxJQUFJLGVBQWUsRUFBRSxDQUFDO1lBQzVCLGtCQUFrQixHQUFHLGVBQWdCLENBQUM7WUFDdEMsS0FBSyxHQUFHLGVBQWUsQ0FBQyxLQUFLLENBQUM7WUFDOUIsT0FBTyxHQUFHLE9BQU8sQ0FBQztRQUNuQixDQUFDO1FBQ0QsSUFBSSxrQkFBa0IsRUFBRSxhQUFhLEVBQUUsQ0FBQztZQUN2QyxJQUFJLDhCQUE4QixHQUFHLElBQUksQ0FBQyxLQUFLLENBQzlDLGtCQUFrQixDQUFDLGFBQWEsQ0FBQyxPQUFPLENBQUMsa0JBQVUsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxtQkFBVyxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDLENBQzNILENBQUM7WUFDRixJQUFJLGdCQUFnQixHQUFRLFNBQVMsQ0FBQztZQUN0QyxJQUFJLDJCQUEyQixDQUFDLFFBQVEsQ0FBQyxpQkFBaUIsQ0FBQyxFQUFFLENBQUM7Z0JBQzdELGdCQUFnQixHQUFHLHNCQUFzQixDQUN4QywyQkFBMkIsRUFDM0IsOEJBQThCLEVBQzlCLG1CQUFtQixDQUFDLGFBQWEsSUFBSSxNQUFNLENBQzNDLENBQUM7WUFDSCxDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsZ0JBQWdCLEdBQUcsNkJBQTZCLENBQy9DLElBQUksQ0FBQyxLQUFLLENBQUMsMkJBQTJCLENBQUMsRUFDdkMsOEJBQThCLEVBQzlCLG1CQUFXLEVBQ1gsbUJBQVcsQ0FDWCxDQUFDO1lBQ0gsQ0FBQztZQUNELGtCQUFrQixDQUFDLGFBQWEsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLGdCQUFnQixDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxnQkFBZ0IsQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO2lCQUNySCxPQUFPLENBQUMsNEJBQW9CLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7aUJBQzVELE9BQU8sQ0FBQyw2QkFBcUIsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ2pFLENBQUM7UUFFRCwrQ0FBK0M7UUFDL0MsSUFBSSxLQUFLLElBQUksT0FBTyxJQUFJLGtCQUFrQixFQUFFLENBQUM7WUFDNUMsSUFBSSxxQkFBcUIsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUNyQyxrQkFBa0IsQ0FBQyxhQUFjLENBQUMsT0FBTyxDQUFDLGtCQUFVLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQyxPQUFPLENBQUMsbUJBQVcsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUM1SCxDQUFDO1lBQ0YsZ0VBQWdFO1lBQ2hFLElBQUksc0JBQXNCLEdBQStCLDZCQUE2QixDQUNyRixxQkFBcUIsRUFDckIsT0FBTyxFQUNQLGtCQUFVLEVBQ1YsbUJBQVcsQ0FDWCxDQUFDO1lBQ0Ysa0JBQWtCLENBQUMsVUFBVSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxLQUFLLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxTQUFvQixFQUFFLEVBQUU7Z0JBQzlGLElBQUksc0JBQXNCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLElBQUEsb0JBQVksRUFBQyxTQUFTLEVBQUUsc0JBQXNCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDbEgsbUJBQW1CLENBQUMsc0JBQXNCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsc0JBQXNCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUM1RyxDQUFDO1lBQ0YsQ0FBQyxDQUFDLENBQUM7WUFDSCxJQUFJLElBQUksR0FBRyxNQUFNLElBQUEsMkJBQWdCLEVBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsR0FBRztZQUNyRCxJQUFJLFVBQWUsQ0FBQztZQUNwQixJQUFJLElBQUksSUFBSSxJQUFJLENBQUMsaUJBQWlCLEVBQUUsQ0FBQztnQkFDcEMsVUFBVSxHQUFHLE1BQU0sSUFBQSx3Q0FBNkIsRUFBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDN0UsQ0FBQztZQUNELE1BQU0sSUFBSSxHQUF3QjtnQkFDakMsK0RBQStEO2dCQUMvRCxNQUFNLEVBQUUsRUFBRSxFQUFFLEVBQUUsTUFBTSxDQUFDLEVBQUUsRUFBRSxVQUFVLEVBQUUsTUFBTSxDQUFDLFVBQVUsRUFBRSxRQUFRLEVBQUUsTUFBTSxDQUFDLFFBQVEsRUFBRTtnQkFDbkYsSUFBSSxFQUFFLElBQUk7Z0JBQ1YsVUFBVSxFQUFFLFVBQVU7Z0JBQ3RCLG9CQUFvQixFQUFFLFVBQVUsRUFBRSxvQkFBb0IsSUFBSSxFQUFFO2dCQUM1RCxNQUFNLEVBQUUsTUFBTSxDQUFDLE1BQU07Z0JBQ3JCLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtnQkFDbkIsWUFBWSxFQUFFLE1BQU0sQ0FBQyxVQUFVLEVBQUUsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO2dCQUNqRCxVQUFVLEVBQUUsTUFBTSxDQUFDLFVBQVU7Z0JBQzdCLEtBQUssRUFDSixnQ0FBZ0MsQ0FBQyxPQUFPLENBQUMsSUFBSSxnQ0FBZ0MsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUM7b0JBQ3hGLENBQUMsQ0FBQyxnQ0FBZ0MsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUM7b0JBQzlDLENBQUMsQ0FBQyxLQUFLO2dCQUNULFNBQVMsRUFBRSxFQUFFO2dCQUNiLGtCQUFrQixFQUFFLEVBQUU7Z0JBQ3RCLE1BQU0sRUFBRSxtQkFBbUIsRUFBRSxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDO2dCQUN6RCxLQUFLLEVBQUUsTUFBTSxDQUFDLFdBQVc7Z0JBQ3pCLFNBQVMsRUFBRTtvQkFDVixZQUFZLEVBQUUsSUFBSSxJQUFJLEVBQUUsQ0FBQyxXQUFXLEVBQUU7b0JBQ3RDLFNBQVMsRUFBRSxJQUFJLENBQUMsR0FBRyxFQUFFO2lCQUNyQjtnQkFDRCxTQUFTLEVBQUU7b0JBQ1YsWUFBWSxFQUFFLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFO29CQUN0QyxTQUFTLEVBQUUsSUFBSSxDQUFDLEdBQUcsRUFBRTtpQkFDckI7YUFDRCxDQUFDO1lBQ0YsSUFBSSx1QkFBdUIsR0FBK0IsNkJBQTZCLENBQ3RGLHFCQUFxQixFQUNyQixPQUFPLEVBQ1AsbUJBQVcsRUFDWCxtQkFBVyxDQUNYLENBQUM7WUFDRixJQUFJLGFBQWEsR0FBRyxNQUFNLElBQUEsNkJBQXFCLEVBQUMsdUJBQXVCLEVBQUUsTUFBTSxDQUFDLENBQUM7WUFDakYsU0FBUyxHQUFHLGFBQWEsQ0FBQyxTQUFTLENBQUM7WUFDcEMsSUFBSSxhQUFhLENBQUMsU0FBUyxJQUFJLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLEtBQUssYUFBYSxDQUFDLFNBQVMsRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO2dCQUMvRixVQUFVLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxTQUFTLENBQUMsQ0FBQztZQUMxQyxDQUFDO1lBQ0Qsd0ZBQXdGO1lBQ3hGLElBQUksQ0FBQyxTQUFTLElBQUksa0JBQWtCLENBQUMsaUJBQWlCLEVBQUUsQ0FBQztnQkFDeEQsSUFBSSxFQUFFLFlBQVksRUFBRSxNQUFNLEVBQUUsR0FBRyxpQkFBaUIsQ0FBQyxrQkFBa0IsQ0FBQyxpQkFBaUIsRUFBRSxJQUFJLEVBQUUsMEJBQTBCLENBQUMsQ0FBQztnQkFDekgsU0FBUyxHQUFHLFlBQVksQ0FBQztnQkFDekIsa0JBQWtCLENBQUMsaUJBQWlCLEdBQUcsTUFBTSxDQUFDO1lBQy9DLENBQUM7WUFDRCxJQUFJLENBQUMsT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUM7Z0JBQ3pCLElBQUksSUFBSSxHQUFHLE1BQU0sSUFBQSxvQ0FBNEIsRUFBQyxrQkFBa0IsRUFBRSxNQUFNLEVBQUUsU0FBUyxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsQ0FBQyxDQUFDLEdBQUc7Z0JBQ3JHLE1BQU0sR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDO2dCQUN4QixPQUFPLEdBQUcsSUFBSSxDQUFDLE9BQU8sQ0FBQztZQUN4QixDQUFDO1lBRUQsSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDO2dCQUNiLE1BQU0sR0FBRyxNQUFNLElBQUEsMkJBQWdCLEVBQUM7b0JBQy9CLElBQUksRUFBRTt3QkFDTCxZQUFZLEVBQUUsVUFBVSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFFLENBQUMsRUFBRSxDQUFDO3dCQUMzRCxTQUFTLEVBQUUsQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDO3dCQUN0QixPQUFPLEVBQUUsS0FBSzt3QkFDZCxXQUFXLEVBQUUsSUFBSTt3QkFDakIsTUFBTSxFQUFFLEtBQUs7d0JBQ2IsZUFBZSxFQUFFLEtBQUs7d0JBQ3RCLFFBQVEsRUFBRTs0QkFDVCxVQUFVLEVBQUUsVUFBVSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFxQjs0QkFDM0QsT0FBTyxFQUFFLENBQUMsTUFBTSxDQUFDO3lCQUNqQjtxQkFDRDtpQkFDRCxDQUFDLENBQUM7WUFDSixDQUFDO1lBQ0QsSUFBSSxDQUFDLFFBQVEsR0FBRyxNQUFNLENBQUMsRUFBRSxDQUFDO1lBQzFCLElBQUksQ0FBQyxNQUFNLEdBQUcsRUFBRSxFQUFFLEVBQUUsTUFBTSxDQUFDLEVBQUUsRUFBRSxVQUFVLEVBQUUsTUFBTSxDQUFDLFVBQVUsRUFBRSxNQUFNLEVBQUUsTUFBTSxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQ3RGLElBQUksa0JBQWtCLENBQUMsTUFBTSxFQUFFLENBQUM7Z0JBQy9CLFdBQVcsR0FBRyxNQUFNLElBQUEseUJBQWlCLEVBQ3BDLE1BQU0sQ0FBQyxFQUFFLEVBQ1Qsa0JBQWtCLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxhQUFhLEVBQUUsTUFBTSxDQUFDLEVBQUUsQ0FBQyxFQUMxRCxPQUFPLEVBQ1Asa0JBQWtCLENBQUMsRUFBRSxFQUNyQixVQUFVLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUUsQ0FBQyxFQUFFLENBQUMsRUFDN0MsTUFBTSxDQUFDLEVBQUUsRUFDVCxrQkFBa0IsQ0FBQyxHQUFHLElBQUksQ0FBQyxFQUMzQixPQUFPLEVBQ1AsYUFBYSxDQUNiLENBQUM7WUFDSCxDQUFDO1lBQ0QsSUFBSSxDQUFDLGdDQUFnQyxDQUFDLGVBQWUsQ0FBQyxFQUFFLENBQUM7Z0JBQ3hELGdDQUFnQyxDQUFDLGVBQWUsQ0FBQyxHQUFHLENBQUMsZUFBZSxFQUFFLFdBQVcsRUFBRSxFQUFFLElBQUksSUFBSSxDQUFDLEdBQUcsRUFBRSxDQUFDLENBQUM7WUFDdEcsQ0FBQztZQUNELGVBQWUsR0FBRyxNQUFNLDBCQUEwQixDQUNqRCxrQkFBa0IsRUFDbEIsbUJBQW1CLEVBQ25CLElBQUksRUFDSixnQ0FBZ0MsRUFDaEMsTUFBTSxFQUNOLE1BQU0sRUFDTixVQUFVLEVBQ1YsT0FBTyxFQUNQLGFBQWEsRUFDYixZQUFZLENBQ1osQ0FBQztZQUNGLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztnQkFDakQsSUFBSSxXQUFXLEdBQXdCO29CQUN0QyxHQUFJLE1BQU0sQ0FBQyxXQUFtQztvQkFDOUMsR0FBRyxtQkFBbUI7aUJBQ3RCLENBQUM7Z0JBQ0YsTUFBTSxDQUFDLFdBQVcsR0FBRyxXQUFXLENBQUM7Z0JBQ2pDLFVBQVU7cUJBQ1IsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7cUJBQ2hCLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFO29CQUNkLFdBQVcsQ0FBQyxDQUFFLENBQUMsRUFBRSxDQUFDLEdBQUc7d0JBQ3BCLEdBQUcsV0FBVyxDQUFDLENBQUUsQ0FBQyxFQUFFLENBQUM7d0JBQ3JCLEdBQUcsbUJBQW1CO3FCQUN0QixDQUFDO2dCQUNILENBQUMsQ0FBQyxDQUFDO2dCQUNKLElBQUEsMkJBQWdCLEVBQUM7b0JBQ2hCLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsTUFBTSxDQUFDLEVBQUU7cUJBQ2I7b0JBQ0QsSUFBSSxFQUFFO3dCQUNMLFdBQVcsRUFBRSxXQUFXO3FCQUN4QjtpQkFDRCxDQUFDLENBQUM7WUFDSixDQUFDO1FBQ0YsQ0FBQzthQUFNLENBQUM7WUFDUCxXQUFXLEdBQUcsTUFBTSxJQUFBLHlCQUFpQixFQUNwQyxNQUFNLEVBQUUsRUFBRSxFQUNWLEtBQUssQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxhQUFhLEVBQUUsTUFBTSxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQ3BELE9BQU8sRUFDUCxrQkFBa0IsRUFBRSxFQUFFLEVBQ3RCLFVBQVUsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBRSxDQUFDLEVBQUUsQ0FBQyxFQUM3QyxNQUFNLENBQUMsRUFBRSxFQUNULGtCQUFrQixFQUFFLEdBQUcsSUFBSSxDQUFDLEVBQzVCLE9BQU8sRUFDUCxhQUFhLENBQ2IsQ0FBQztRQUNILENBQUM7UUFDRCxPQUFPLEVBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxXQUFXLEVBQUUsZUFBZSxFQUFFLE9BQU8sRUFBRSxhQUFhLEVBQUUsQ0FBQztJQUNqRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLDJCQUFZLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3hCLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUFwU0QsZ0RBb1NDO0FBRUQsS0FBSyxVQUFVLGtCQUFrQixDQUNoQyxNQUFpQyxFQUNqQyxVQUF3RSxFQUN4RSxNQUFjLEVBQ2QsYUFBNEIsRUFDNUIsU0FBYyxFQUNkLGVBQWdDO0lBRWhDLElBQUksT0FBTyxHQUErQixJQUFJLENBQUM7SUFDL0MsSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDO1FBQ2IsTUFBTSxHQUFHLE1BQU0sSUFBQSwyQkFBZ0IsRUFBQztZQUMvQixJQUFJLEVBQUU7Z0JBQ0wsWUFBWSxFQUFFLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBRSxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxTQUFTO2dCQUNuRSxTQUFTLEVBQUUsQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDO2dCQUN0QixPQUFPLEVBQUUsS0FBSztnQkFDZCxXQUFXLEVBQUUsSUFBSTtnQkFDakIsTUFBTSxFQUFFLEtBQUs7Z0JBQ2IsZUFBZSxFQUFFLEtBQUs7Z0JBQ3RCLFFBQVEsRUFBRTtvQkFDVCxVQUFVLEVBQUUsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLFNBQVM7b0JBQy9DLE9BQU8sRUFBRSxDQUFDLE1BQU0sQ0FBQztpQkFDakI7YUFDRDtTQUNELENBQUMsQ0FBQztJQUNKLENBQUM7SUFFRCxNQUFNLElBQUEsc0NBQXFCLEVBQUM7UUFDM0IsSUFBSSxFQUFFO1lBQ0wsUUFBUSxFQUFFLEtBQUs7U0FDZjtRQUNELEtBQUssRUFBRTtZQUNOLFFBQVEsRUFBRSxJQUFJO1lBQ2QsZUFBZSxFQUFFLGFBQWEsQ0FBQyxFQUFFO1lBQ2pDLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtZQUNuQixTQUFTLEVBQUU7Z0JBQ1YsTUFBTSxFQUFFO29CQUNQLEtBQUssRUFBRSxDQUFDLFNBQVMsSUFBSSxTQUFTLEtBQUssQ0FBQyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLFNBQVM7aUJBQ3ZEO2FBQ0Q7U0FDRDtLQUNELENBQUMsQ0FBQztJQUVILE9BQU8sR0FBRyxNQUFNLGNBQUssQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3BDLElBQUksRUFBRTtZQUNMLGVBQWUsRUFBRSxhQUFhLENBQUMsRUFBRTtZQUNqQyxRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7WUFDbkIsY0FBYyxFQUFFLE1BQU0sQ0FBQyxFQUFFO1lBQ3pCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsU0FBUyxFQUFFO2dCQUNWLEtBQUssRUFBRSxTQUFTO2FBQ2hCO1lBQ0QsV0FBVyxFQUFFLGVBQWUsQ0FBQyxVQUFVO1NBQ3ZDO0tBQ0QsQ0FBQyxDQUFDO0lBRUgsT0FBTyxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsQ0FBQztBQUM1QixDQUFDO0FBRUQsS0FBSyxVQUFVLGlCQUFpQixDQUFDLE1BQWlDLEVBQUUsTUFBYyxFQUFFLGFBQTRCLEVBQUUsU0FBYztJQUMvSCxJQUFJLE9BQU8sR0FBK0IsSUFBSSxDQUFDO0lBQy9DLE9BQU8sR0FBRyxNQUFNLElBQUEscUNBQW9CLEVBQUM7UUFDcEMsS0FBSyxFQUFFO1lBQ04sUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO1lBQ25CLGVBQWUsRUFBRSxhQUFhLENBQUMsRUFBRTtZQUNqQyxTQUFTLEVBQUU7Z0JBQ1YsTUFBTSxFQUFFO29CQUNQLEtBQUssRUFBRSxDQUFDLFNBQVMsSUFBSSxTQUFTLEtBQUssQ0FBQyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLFNBQVM7aUJBQ3ZEO2FBQ0Q7WUFDRCxRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0QsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxPQUFPLEVBQUUsQ0FBQztRQUNiLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUNiLE1BQU0sR0FBRyxNQUFNLElBQUEsNkJBQWtCLEVBQUMsT0FBTyxDQUFDLGNBQWMsQ0FBQyxDQUFDO1FBQzNELENBQUM7UUFDRCxJQUFJLE1BQU0sRUFBRSxDQUFDO1lBQ1osTUFBTSxJQUFBLGtDQUFpQixFQUFDO2dCQUN2QixvR0FBb0c7Z0JBQ3BHLElBQUksRUFBRTtvQkFDTCxRQUFRLEVBQUUsS0FBSztpQkFDZjtnQkFDRCxLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLE9BQU8sQ0FBQyxFQUFFO2lCQUNkO2FBQ0QsQ0FBQyxDQUFDO1lBQ0gsSUFBSSxRQUFRLEdBQUcsTUFBTSxJQUFBLG9DQUFtQixFQUFDO2dCQUN4QyxLQUFLLEVBQUU7b0JBQ04sUUFBUSxFQUFFLElBQUk7b0JBQ2QsY0FBYyxFQUFFLE1BQU0sQ0FBQyxFQUFFO2lCQUN6QjthQUNELENBQUMsQ0FBQztZQUNILElBQUksUUFBUSxDQUFDLE1BQU0sS0FBSyxDQUFDLEVBQUUsQ0FBQztnQkFDM0IsTUFBTSxJQUFBLDJCQUFnQixFQUFDO29CQUN0QixLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLE1BQU0sQ0FBQyxFQUFFO3FCQUNiO29CQUNELElBQUksRUFBRTt3QkFDTCxNQUFNLEVBQUUsS0FBSzt3QkFDYixPQUFPLEVBQUUsS0FBSztxQkFDZDtpQkFDRCxDQUFDLENBQUM7WUFDSixDQUFDO1FBQ0YsQ0FBQztJQUNGLENBQUM7SUFFRCxPQUFPLEVBQUUsTUFBTSxFQUFFLE9BQU8sRUFBRSxDQUFDO0FBQzVCLENBQUM7QUFFRCxLQUFLLFVBQVUsbUJBQW1CLENBQUMsTUFBaUMsRUFBRSxNQUFjLEVBQUUsYUFBNEIsRUFBRSxTQUFjO0lBQ2pJLElBQUksT0FBTyxHQUErQixJQUFJLENBQUM7SUFDL0MsT0FBTyxHQUFHLE1BQU0sSUFBQSxxQ0FBb0IsRUFBQztRQUNwQyxLQUFLLEVBQUU7WUFDTixRQUFRLEVBQUUsTUFBTSxDQUFDLEVBQUU7WUFDbkIsZUFBZSxFQUFFLGFBQWEsQ0FBQyxFQUFFO1lBQ2pDLFNBQVMsRUFBRTtnQkFDVixNQUFNLEVBQUU7b0JBQ1AsS0FBSyxFQUFFLFNBQVM7aUJBQ2hCO2FBQ0Q7WUFDRCxRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0QsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxPQUFPLEVBQUUsQ0FBQztRQUNiLE1BQU0sR0FBRyxDQUFDLE1BQU0sSUFBQSw2QkFBa0IsRUFBQyxPQUFPLENBQUMsY0FBYyxDQUFDLENBQUUsQ0FBQztJQUM5RCxDQUFDO0lBRUQsT0FBTyxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsQ0FBQztBQUM1QixDQUFDO0FBRU0sTUFBTSw0QkFBNEIsR0FBRyxLQUFLLEVBQ2hELGVBQWdDLEVBQ2hDLE1BQWMsRUFDZCxZQUFpQixJQUFJLEVBQ3JCLFVBQTZELEVBQzdELE1BQXNCLEVBQ3JCLEVBQUU7SUFDSCxJQUFJLE9BQW1DLENBQUM7SUFDeEMsSUFBSSxhQUErRSxDQUFDO0lBQ3BGLElBQUksYUFBK0MsQ0FBQztJQUNwRCxJQUFJLGVBQWUsQ0FBQyxlQUFlLEVBQUUsQ0FBQztRQUNyQyx5RkFBeUY7UUFDekYsMEdBQTBHO1FBQzFHLGFBQWEsR0FBRyxNQUFNLElBQUEsK0NBQTBCLEVBQUM7WUFDaEQsS0FBSyxFQUFFO2dCQUNOLEVBQUUsRUFBRSxlQUFlLENBQUMsZUFBZSxFQUFFLDhMQUE4TDthQUNuTztTQUNELENBQUMsQ0FBQztRQUVILGFBQWEsR0FBRyxNQUFNLElBQUEscUNBQW9CLEVBQUM7WUFDMUMsS0FBSyxFQUFFO2dCQUNOLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtnQkFDbkIsUUFBUSxFQUFFLElBQUk7Z0JBQ2QsU0FBUyxFQUFFO29CQUNWLE1BQU0sRUFBRTt3QkFDUCxLQUFLLEVBQUUsSUFBSTtxQkFDWDtpQkFDRDthQUNEO1lBQ0QsT0FBTyxFQUFFO2dCQUNSLGFBQWEsRUFBRSxJQUFJO2FBQ25CO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsSUFBSSxhQUFhLElBQUksSUFBSSxDQUFDLEdBQUcsRUFBRSxHQUFHLENBQUMsYUFBYSxDQUFDLFNBQVMsQ0FBQyxPQUFPLEVBQUUsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLGFBQWEsQ0FBQyxhQUFhLEVBQUUsT0FBTyxJQUFJLENBQUMsQ0FBQyxHQUFHLElBQUksRUFBRSxDQUFDO1lBQ2pJLElBQUEsa0NBQWlCLEVBQUM7Z0JBQ2pCLElBQUksRUFBRTtvQkFDTCxRQUFRLEVBQUUsS0FBSztpQkFDZjtnQkFDRCxLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLGFBQWEsQ0FBQyxFQUFFO2lCQUNwQjthQUNELENBQUMsQ0FBQztRQUNKLENBQUM7UUFFRCxJQUFJLENBQUMsYUFBYSxFQUFFLENBQUM7WUFDcEIsT0FBTyxFQUFFLE9BQU8sRUFBRSxhQUFhLEVBQUUsYUFBYSxFQUFFLFNBQVMsRUFBRSxNQUFNLEVBQUUsQ0FBQztRQUNyRSxDQUFDO1FBRUQsSUFBSSxlQUFlLENBQUMsRUFBRSxLQUFLLGFBQWEsQ0FBQyxLQUFLLEVBQUUsQ0FBQztZQUNoRCxDQUFDLEVBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsT0FBTyxFQUFFLEdBQUcsTUFBTSxrQkFBa0IsQ0FBQyxNQUFNLEVBQUUsVUFBVSxFQUFFLE1BQU0sRUFBRSxhQUFhLEVBQUUsU0FBUyxFQUFFLGVBQWUsQ0FBQyxDQUFDLENBQUM7UUFDMUksQ0FBQzthQUFNLElBQUksZUFBZSxDQUFDLEVBQUUsS0FBSyxhQUFhLENBQUMsSUFBSSxFQUFFLENBQUM7WUFDdEQsQ0FBQyxFQUFFLE1BQU0sRUFBRSxNQUFNLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRSxHQUFHLE1BQU0saUJBQWlCLENBQUMsTUFBTSxFQUFFLE1BQU0sRUFBRSxhQUFhLEVBQUUsU0FBUyxDQUFDLENBQUMsQ0FBQztRQUM1RyxDQUFDO2FBQU0sSUFBSSxhQUFhLENBQUMsTUFBTSxDQUFDLFFBQVEsQ0FBQyxlQUFlLENBQUMsRUFBRSxDQUFDLElBQUksQ0FBQyxTQUFTLElBQUksU0FBUyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDaEcsQ0FBQyxFQUFFLE1BQU0sRUFBRSxNQUFNLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRSxHQUFHLE1BQU0sbUJBQW1CLENBQUMsTUFBTSxFQUFFLE1BQU0sRUFBRSxhQUFhLEVBQUUsU0FBUyxDQUFDLENBQUMsQ0FBQztRQUM5RyxDQUFDO1FBQ0QsSUFBSSxPQUFPLElBQUksYUFBYSxJQUFJLElBQUksQ0FBQyxHQUFHLEVBQUUsR0FBRyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsT0FBTyxFQUFFLElBQUksQ0FBQyxDQUFDLEdBQUcsQ0FBQyxhQUFhLENBQUMsT0FBTyxJQUFJLENBQUMsQ0FBQyxHQUFHLElBQUksRUFBRSxDQUFDO1lBQ3ZILElBQUEsa0NBQWlCLEVBQUM7Z0JBQ2pCLElBQUksRUFBRTtvQkFDTCxRQUFRLEVBQUUsS0FBSztpQkFDZjtnQkFDRCxLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLE9BQU8sQ0FBQyxFQUFFO2lCQUNkO2FBQ0QsQ0FBQyxDQUFDO1FBQ0osQ0FBQztJQUNGLENBQUM7SUFFRCxPQUFPLEVBQUUsT0FBTyxFQUFFLGFBQWEsRUFBRSxhQUFhLEVBQUUsU0FBUyxFQUFFLE1BQU0sRUFBRSxDQUFDO0FBQ3JFLENBQUMsQ0FBQztBQXBFVyxRQUFBLDRCQUE0QixnQ0FvRXZDO0FBRUYsU0FBUyxnQkFBZ0IsQ0FBQyxVQUFrQjtJQUMzQyxJQUFJLFdBQVcsR0FBYSxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztJQUNwRSxNQUFNLFdBQVcsR0FBVyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxpQ0FBaUM7SUFDN0UsSUFBSSxDQUFDLFdBQVc7UUFBRSxPQUFPLEVBQUUsQ0FBQztJQUU1QixNQUFNLE9BQU8sR0FBRyxtQkFBbUIsQ0FBQztJQUNwQyxNQUFNLEtBQUssR0FBd0IsRUFBRSxDQUFDO0lBQ3RDLFdBQVcsQ0FBQyxPQUFPLENBQUMsT0FBTyxFQUFFLENBQUMsS0FBYSxFQUFFLEdBQVcsRUFBRSxLQUFhLEVBQUUsRUFBRTtRQUMxRSxLQUFLLENBQUMsR0FBRyxDQUFDLEdBQUcsa0JBQWtCLENBQUMsS0FBSyxJQUFJLEVBQUUsQ0FBQyxDQUFDO1FBQzdDLE9BQU8sS0FBSyxDQUFDO0lBQ2QsQ0FBQyxDQUFDLENBQUM7SUFDSCxPQUFPLEVBQUUsS0FBSyxFQUFFLFVBQVUsRUFBRSxXQUFXLEVBQUUsQ0FBQztBQUMzQyxDQUFDO0FBRU0sTUFBTSxnQkFBZ0IsR0FBRyxDQUFDLEVBQVUsRUFBRSxNQUEyQixFQUFFLEVBQUU7SUFDM0UsSUFBSSxFQUFFLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUM7UUFDdEIsSUFBSSxFQUFFLEtBQUssRUFBRSxVQUFVLEVBQUUsR0FBMkQsZ0JBQWdCLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDekcsSUFBSSxVQUFVLElBQUksVUFBVSxDQUFDLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDO1lBQ3pELElBQUksU0FBUyxHQUFHLE1BQU0sQ0FBQyxVQUFVLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBc0IsRUFBRSxFQUFFO2dCQUNqRSxLQUFLLElBQUksQ0FBQyxJQUFJLEtBQUssRUFBRSxDQUFDO29CQUNyQixJQUFJLENBQUMsS0FBSyxLQUFLLEVBQUUsQ0FBQzt3QkFDakIsSUFBSSxtQkFBbUIsR0FBRyxNQUFNLENBQUMsVUFBVSxDQUFDLG9CQUFvQixDQUFDLElBQUksQ0FBQyxDQUFDLG1CQUF3QyxFQUFFLEVBQUUsQ0FDbEgsbUJBQW1CLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFNLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FDaEQsQ0FBQzt3QkFDRixJQUFJLENBQUMsQ0FBQyxlQUFlLEtBQUssbUJBQW1CLEVBQUUsZUFBZSxFQUFFLENBQUM7NEJBQ2hFLE9BQU8sS0FBSyxDQUFDO3dCQUNkLENBQUM7b0JBQ0YsQ0FBQzt5QkFBTSxJQUFJLEtBQUssQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQzt3QkFDN0IsT0FBTyxLQUFLLENBQUM7b0JBQ2QsQ0FBQztnQkFDRixDQUFDO2dCQUNELE9BQU8sSUFBSSxDQUFDO1lBQ2IsQ0FBQyxDQUFDLENBQUM7WUFDSCxJQUFJLFNBQVMsRUFBRSxDQUFDO2dCQUNmLDZJQUE2STtnQkFDN0ksTUFBTSxDQUFDLFNBQVMsR0FBRyxTQUFTLENBQUM7Z0JBQzdCLEVBQUUsR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDcEIsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLE1BQU0sSUFBSSxLQUFLLENBQUMsd0dBQXdHLENBQUMsQ0FBQztZQUMzSCxDQUFDO1FBQ0YsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLEVBQUUsQ0FBQztBQUNYLENBQUMsQ0FBQztBQTdCVyxRQUFBLGdCQUFnQixvQkE2QjNCO0FBRUYsU0FBZ0Isb0JBQW9CLENBQUMsR0FBVztJQUMvQyxJQUFJLE9BQU8sR0FBYSxFQUFFLENBQUM7SUFDM0IsSUFBSSxLQUFLLEdBQWEsRUFBRSxDQUFDO0lBQ3pCLElBQUksT0FBTyxHQUFXLEVBQUUsQ0FBQztJQUV6QixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsR0FBRyxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRSxDQUFDO1FBQ3JDLElBQUksSUFBSSxHQUFHLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUVsQixJQUFJLENBQUMsSUFBSSxLQUFLLEdBQUcsSUFBSSxJQUFJLEtBQUssR0FBRyxDQUFDLElBQUksR0FBRyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztZQUMxRCx5QkFBeUI7WUFDekIsS0FBSyxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUNwQixPQUFPLEdBQUcsSUFBSSxDQUFDO1FBQ2hCLENBQUM7YUFBTSxJQUFJLElBQUksS0FBSyxHQUFHLElBQUksQ0FBQyxLQUFLLEdBQUcsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7WUFDakQsSUFBSSxJQUFJLEdBQUcsS0FBSyxDQUFDLEdBQUcsRUFBRSxDQUFDO1lBQ3ZCLElBQUksT0FBTyxHQUFHLE9BQU8sR0FBRyxJQUFJLENBQUM7WUFDN0IsT0FBTyxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztZQUU3QixPQUFPLEdBQUcsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDO1FBQ2xDLENBQUM7YUFBTSxDQUFDO1lBQ1AsT0FBTyxJQUFJLElBQUksQ0FBQztRQUNqQixDQUFDO0lBQ0YsQ0FBQztJQUVELE9BQU8sT0FBTyxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQztBQUNoQyxDQUFDO0FBeEJELG9EQXdCQztBQUVEOzs7Ozs7Ozs7Ozs7R0FZRyxDQUFDLGVBQWU7QUFDWixNQUFNLHlCQUF5QixHQUFHLENBQ3hDLFdBQW1CLEVBQ25CLGVBQW9DLEVBQUUsRUFDdEMsY0FBbUMsRUFBRSxFQUNyQyxVQUdJLEVBQUUsRUFDcUYsRUFBRTtJQUM3RixJQUFJLGNBQWMsR0FBd0IsRUFBRSxDQUFDO0lBQzdDLElBQUksVUFBVSxHQUF3QixFQUFFLENBQUM7SUFFekMsU0FBUyxRQUFRLENBQUMsS0FBYSxFQUFFLEVBQVU7UUFDMUMsSUFBSSxjQUFjLEdBQVEsRUFBRSxDQUFDO1FBQzdCLElBQUksTUFBTSxHQUFHLEtBQUssQ0FBQyxVQUFVLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO1FBQ2hFLEVBQUUsR0FBRyxJQUFBLHdCQUFnQixFQUFDLEVBQUUsRUFBRSxNQUFNLENBQUMsQ0FBQztRQUNsQyxJQUFJLE1BQU0sR0FBYSxFQUFFLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3JDLElBQUksV0FBVyxHQUFhLEVBQUUsQ0FBQztRQUMvQixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsTUFBTSxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO1lBQ3hDLFdBQVcsR0FBRyxFQUFFLENBQUM7WUFDakIsTUFBTSxDQUFDLENBQUMsQ0FBQyxHQUFHLE1BQU0sQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsWUFBWSxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO2dCQUN6RCxXQUFXLENBQUMsSUFBSSxDQUFDLEVBQUUsQ0FBQyxDQUFDO2dCQUNyQixPQUFPLEVBQUUsQ0FBQztZQUNYLENBQUMsQ0FBQyxDQUFDO1lBQ0gsSUFBSSxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUM7Z0JBQ2IsY0FBYyxHQUFHLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUNwQyxDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsY0FBYyxHQUFHLGNBQWMsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUM1QyxDQUFDO1lBQ0QsSUFBSSxDQUFDLGNBQWMsSUFBSSxjQUFjLEtBQUssQ0FBQyxJQUFJLGNBQWMsS0FBSyxLQUFLLEVBQUUsQ0FBQztnQkFDekUsSUFBSSxDQUFDLE9BQU8sQ0FBQyxlQUFlLEVBQUUsQ0FBQztvQkFDOUIsT0FBTyxNQUFNLENBQUM7Z0JBQ2YsQ0FBQztnQkFDRCxNQUFNLElBQUksS0FBSyxDQUNkLDZCQUE2QixLQUFLLENBQUMsQ0FBQyxDQUFDLEtBQUssR0FBRyxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDLE1BQU0sWUFBWSxLQUFLLGtCQUFrQixLQUFLLGdCQUMzRyxLQUFLLENBQUMsQ0FBQyxDQUFDLEtBQUssR0FBRyxDQUFDLENBQUMsQ0FBQyxjQUFjLENBQUMsQ0FBQyxDQUFDLGtCQUNyQyxFQUFFLENBQ0YsQ0FBQztZQUNILENBQUM7WUFDRCxJQUFJLFdBQVcsSUFBSSxXQUFXLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO2dCQUMzQyxLQUFLLElBQUksR0FBRyxJQUFJLFdBQVcsRUFBRSxDQUFDO29CQUM3QixJQUFJLGNBQWMsQ0FBQyxHQUFHLENBQUMsSUFBSSxjQUFjLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxJQUFJLGNBQWMsQ0FBQyxHQUFHLENBQUMsS0FBSyxLQUFLLEVBQUUsQ0FBQzt3QkFDdkYsY0FBYyxHQUFHLGNBQWMsQ0FBQyxHQUFHLENBQUMsQ0FBQztvQkFDdEMsQ0FBQzt5QkFBTSxDQUFDO3dCQUNQLElBQUksQ0FBQyxPQUFPLENBQUMsZUFBZSxFQUFFLENBQUM7NEJBQzlCLE9BQU8sTUFBTSxDQUFDO3dCQUNmLENBQUM7d0JBQ0QsTUFBTSxJQUFJLEtBQUssQ0FDZCw2QkFDQyxLQUFLLENBQUMsQ0FBQyxDQUFDLEtBQUssR0FBRyxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDLE1BQ2xDLFlBQVksS0FBSyxrQkFBa0IsS0FBSyxnQkFBZ0IsS0FBSyxDQUFDLENBQUMsQ0FBQyxLQUFLLEdBQUcsQ0FBQyxDQUFDLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxrQkFBa0IsRUFBRSxDQUNoSCxDQUFDO29CQUNILENBQUM7Z0JBQ0YsQ0FBQztZQUNGLENBQUM7WUFDRCxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxLQUFLLFdBQVcsSUFBSSxNQUFNLENBQUMsQ0FBQyxDQUFDLEtBQUssWUFBWSxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsSUFBSSxjQUFjLEVBQUUsQ0FBQztnQkFDNUYsSUFBSSxDQUFDLE1BQU0sQ0FBQyxrQkFBa0IsRUFBRSxDQUFDO29CQUNoQyxNQUFNLENBQUMsa0JBQWtCLEdBQUcsQ0FBQyxjQUFjLENBQUMsQ0FBQztnQkFDOUMsQ0FBQztxQkFBTSxDQUFDO29CQUNQLE1BQU0sQ0FBQyxrQkFBa0IsQ0FBQyxJQUFJLENBQUMsY0FBYyxDQUFDLENBQUM7Z0JBQ2hELENBQUM7WUFDRixDQUFDO1FBQ0YsQ0FBQztRQUNELElBQUksT0FBTyxjQUFjLEtBQUssUUFBUSxFQUFFLENBQUM7WUFDeEMsY0FBYyxHQUFHLElBQUksQ0FBQyxTQUFTLENBQUMsY0FBYyxDQUFDLENBQUM7UUFDakQsQ0FBQzthQUFNLElBQUksT0FBTyxjQUFjLEtBQUssUUFBUSxJQUFJLENBQUMsT0FBTyxDQUFDLGFBQWEsRUFBRSxDQUFDO1lBQ3pFLGNBQWMsQ0FBQyxFQUFFLENBQUMsR0FBRyxHQUFHLGNBQWMsRUFBRSxDQUFDO1lBQ3pDLGNBQWMsR0FBRyxJQUFJLGNBQWMsR0FBRyxDQUFDO1FBQ3hDLENBQUM7UUFDRCxJQUFJLENBQUMsY0FBYyxDQUFDLEVBQUUsQ0FBQyxFQUFFLENBQUM7WUFDekIsY0FBYyxDQUFDLEVBQUUsQ0FBQyxHQUFHLGNBQWMsQ0FBQztRQUNyQyxDQUFDO1FBQ0QsT0FBTyxjQUFjLENBQUM7SUFDdkIsQ0FBQztJQUVELElBQUksT0FBTyxHQUFHLG9CQUFvQixDQUFDLFdBQVcsQ0FBQyxDQUFDO0lBQ2hELElBQUksT0FBTyxDQUFDLGFBQWEsRUFBRSxDQUFDO1FBQzNCLE9BQU8sR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO0lBQzFCLENBQUM7SUFFRCxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO1FBQ3pDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDLE1BQU0sS0FBSyxDQUFDLElBQUksT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsQ0FBQyxNQUFNLEtBQUssQ0FBQyxDQUFDLElBQUksT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxNQUFNLEtBQUssQ0FBQyxFQUFFLENBQUM7WUFDeEgsSUFBSSxNQUFNLEdBQUcsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBRSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDM0QsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQzdDLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUN4QyxPQUFPLENBQUMsQ0FBQyxDQUFDLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsTUFBTSxDQUFDLENBQUM7Z0JBQ3JELENBQUM7WUFDRixDQUFDO1lBQ0QsT0FBTyxXQUFXLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7Z0JBQ3pDLFdBQVcsR0FBRyxXQUFXLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBRSxNQUFNLENBQUMsQ0FBQztZQUN2RCxDQUFDO1lBQ0QsSUFBSSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQ2hDLFVBQVUsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsTUFBTSxDQUFDO1lBQzlDLENBQUM7UUFDRixDQUFDO0lBQ0YsQ0FBQztJQUVELE1BQU0sd0JBQXdCLEdBQUcsQ0FBQyxNQUFjLEVBQUUsRUFBRTtRQUNuRCxPQUFPLE1BQU0sQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQztZQUMvQixJQUFJLEtBQUssR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQ2xDLElBQUksVUFBVSxHQUFHLEtBQUssR0FBRyxDQUFDLENBQUM7WUFDM0IsSUFBSSxRQUFRLEdBQUcsS0FBSyxHQUFHLENBQUMsQ0FBQztZQUN6QixJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7WUFDZCxJQUFJLE1BQU0sR0FBRyxDQUFDLENBQUM7WUFDZixJQUFJLE1BQU0sQ0FBQyxVQUFVLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztnQkFDaEMsS0FBSyxFQUFFLENBQUM7WUFDVCxDQUFDO2lCQUFNLElBQUksTUFBTSxDQUFDLFVBQVUsQ0FBQyxLQUFLLEdBQUcsRUFBRSxDQUFDO2dCQUN2QyxNQUFNLEVBQUUsQ0FBQztZQUNWLENBQUM7WUFFRCxPQUFPLFFBQVEsR0FBRyxNQUFNLENBQUMsTUFBTSxJQUFJLENBQUMsQ0FBQyxLQUFLLEtBQUssQ0FBQyxJQUFJLE1BQU0sS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDO2dCQUNuRSxRQUFRLEVBQUUsQ0FBQztnQkFDWCxJQUFJLE1BQU0sQ0FBQyxRQUFRLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztvQkFDOUIsS0FBSyxFQUFFLENBQUM7Z0JBQ1QsQ0FBQztxQkFBTSxJQUFJLE1BQU0sQ0FBQyxRQUFRLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztvQkFDckMsTUFBTSxFQUFFLENBQUM7Z0JBQ1YsQ0FBQztxQkFBTSxJQUFJLE1BQU0sQ0FBQyxRQUFRLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztvQkFDckMsS0FBSyxFQUFFLENBQUM7Z0JBQ1QsQ0FBQztxQkFBTSxJQUFJLE1BQU0sQ0FBQyxRQUFRLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztvQkFDckMsTUFBTSxFQUFFLENBQUM7Z0JBQ1YsQ0FBQztZQUNGLENBQUM7WUFFRCxJQUFJLEtBQUssS0FBSyxDQUFDLElBQUksTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDO2dCQUNqQyxJQUFJLFlBQVksR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLFVBQVUsRUFBRSxRQUFRLEdBQUcsQ0FBQyxDQUFDLENBQUM7Z0JBQzFELE1BQU0sR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLEtBQUssR0FBRyxZQUFZLEVBQUUsWUFBWSxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQzFFLENBQUM7UUFDRixDQUFDO1FBQ0QsT0FBTyxNQUFNLENBQUM7SUFDZixDQUFDLENBQUM7SUFFRixJQUFJLE1BQU0sR0FBRyx3QkFBd0IsQ0FBQyxXQUFXLENBQUMsQ0FBQztJQUVuRCxPQUFPLEVBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxjQUFjLEVBQUUsVUFBVSxFQUFFLENBQUM7QUFDdkQsQ0FBQyxDQUFDO0FBdElXLFFBQUEseUJBQXlCLDZCQXNJcEM7QUFFRjs7Ozs7Ozs7Ozs7OztHQWFHO0FBQ0gsU0FBZ0IsNkJBQTZCLENBQzVDLElBQXlCLEVBQ3pCLElBQXlCLEVBQ3pCLEtBQWEsRUFDYixTQUFtQjtJQUVuQixNQUFNLE1BQU0sR0FBRyxFQUFFLENBQUM7SUFDbEIsTUFBTSxLQUFLLEdBQVEsQ0FBQyxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0lBQ3BDLE1BQU0sT0FBTyxHQUFHLElBQUksR0FBRyxFQUFFLENBQUM7SUFFMUIsT0FBTyxLQUFLLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1FBQ3pCLE1BQU0sRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLEdBQUcsS0FBSyxDQUFDLEdBQUcsRUFBRSxDQUFDO1FBRW5DLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLEVBQUUsQ0FBQztZQUN4Qyw2QkFBNkI7WUFDN0IsT0FBTyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUVsQixNQUFNLEtBQUssR0FBRyxNQUFNLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO1lBRWhDLEtBQUssTUFBTSxHQUFHLElBQUksS0FBSyxFQUFFLENBQUM7Z0JBQ3pCLE1BQU0sU0FBUyxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztnQkFDNUIsTUFBTSxTQUFTLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDO2dCQUU1QixpREFBaUQ7Z0JBQ2pELElBQUksT0FBTyxTQUFTLEtBQUssUUFBUSxFQUFFLENBQUM7b0JBQ25DLElBQUksS0FBSyxJQUFJLFNBQVMsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQzt3QkFDckMsU0FBUyxDQUFDLFNBQVMsRUFBRSxTQUFTLEVBQUUsR0FBRyxFQUFFLEtBQUssRUFBRSxNQUFNLENBQUMsQ0FBQztvQkFDckQsQ0FBQztnQkFDRixDQUFDO3FCQUFNLENBQUM7b0JBQ1AsS0FBSyxDQUFDLElBQUksQ0FBQyxFQUFFLElBQUksRUFBRSxTQUFTLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBRSxDQUFDLENBQUM7Z0JBQ2xELENBQUM7WUFDRixDQUFDO1FBQ0YsQ0FBQztJQUNGLENBQUM7SUFFRCxPQUFPLE1BQU0sQ0FBQztBQUNmLENBQUM7QUFwQ0Qsc0VBb0NDO0FBRUQ7Ozs7Ozs7Ozs7Ozs7O0dBY0c7QUFDSSxNQUFNLFdBQVcsR0FBRyxDQUFDLGVBQXVCLEVBQUUsYUFBa0IsRUFBRSxVQUFlLEVBQUUsS0FBYSxFQUFFLE1BQTJCLEVBQVEsRUFBRTtJQUM3SSxNQUFNLENBQUMsZUFBZSxDQUFDLE9BQU8sQ0FBQyxLQUFLLEVBQUUsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLFVBQVUsRUFBRSxhQUFhLENBQUMsQ0FBQztBQUM1RSxDQUFDLENBQUM7QUFGVyxRQUFBLFdBQVcsZUFFdEI7QUFFSyxNQUFNLHFCQUFxQixHQUFHLEtBQUssRUFDekMsdUJBQTRDLEVBQzVDLE1BQWMsRUFDeUQsRUFBRTtJQUN6RSxJQUFJLFNBQVMsQ0FBQztJQUNkLElBQUksdUJBQXVCLENBQUMsYUFBYSxDQUFDLElBQUksdUJBQXVCLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztRQUN6RixTQUFTLEdBQUcsTUFBTSxJQUFBLGdDQUFxQixFQUFDLHVCQUF1QixDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFDcEYsQ0FBQztTQUFNLElBQUksdUJBQXVCLENBQUMsaUJBQWlCLENBQUMsSUFBSSx1QkFBdUIsQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7UUFDeEcsU0FBUyxHQUFHLE1BQU0sSUFBQSw0QkFBaUIsRUFBQztZQUNuQyxLQUFLLEVBQUU7Z0JBQ04sd0JBQXdCLEVBQUU7b0JBQ3pCLGVBQWUsRUFBRSx1QkFBdUIsQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDLENBQUMsQ0FBQztvQkFDOUQsUUFBUSxFQUFFLE1BQU0sQ0FBQyxFQUFFO2lCQUNuQjthQUNEO1NBQ0QsQ0FBQyxDQUFDO0lBQ0osQ0FBQztTQUFNLElBQUksdUJBQXVCLENBQUMsY0FBYyxDQUFDLElBQUksdUJBQXVCLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztRQUNsRyxJQUFJLElBQUksR0FBRyxNQUFNLElBQUEsMkJBQWdCLEVBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQ2pELElBQUksSUFBSSxJQUFJLElBQUksQ0FBQyxpQkFBaUIsRUFBRSxDQUFDO1lBQ3BDLElBQUksVUFBVSxHQUFHLE1BQU0sSUFBQSx3Q0FBNkIsRUFBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDaEYsSUFBSSxVQUFVLEVBQUUsQ0FBQztnQkFDaEIsSUFBSSxtQkFBbUIsR0FBRyxVQUFVLENBQUMsb0JBQW9CLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyx1QkFBdUIsQ0FBQyxjQUFjLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQ25JLElBQUksbUJBQW1CLEVBQUUsZUFBZSxFQUFFLENBQUM7b0JBQzFDLFNBQVMsR0FBRyxNQUFNLElBQUEsNEJBQWlCLEVBQUM7d0JBQ25DLEtBQUssRUFBRTs0QkFDTix3QkFBd0IsRUFBRTtnQ0FDekIsZUFBZSxFQUFFLG1CQUFtQixDQUFDLGVBQWU7Z0NBQ3BELFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTs2QkFDbkI7eUJBQ0Q7cUJBQ0QsQ0FBQyxDQUFDO2dCQUNKLENBQUM7WUFDRixDQUFDO1FBQ0YsQ0FBQztJQUNGLENBQUM7SUFFRCxJQUFJLFNBQVMsR0FBRyx1QkFBdUIsQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsdUJBQXVCLENBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztJQUV0RyxPQUFPLEVBQUUsU0FBUyxFQUFFLFNBQVMsRUFBRSxDQUFDO0FBQ2pDLENBQUMsQ0FBQztBQXZDVyxRQUFBLHFCQUFxQix5QkF1Q2hDO0FBRUYsS0FBSyxVQUFVLDBCQUEwQixDQUN4QyxlQUFnQyxFQUNoQyxtQkFBd0MsRUFDeEMsSUFBeUIsRUFDekIsZ0NBQXFELEVBQ3JELE1BQWMsRUFDZCxNQU1DLEVBQ0QsVUFBNEMsRUFDNUMsT0FBbUMsRUFDbkMsYUFBeUMsRUFDekMsWUFBaUI7SUFFakIsSUFBSSxlQUF3QyxDQUFDO0lBQzdDLElBQUksY0FBYyxHQUFXLEVBQUUsQ0FBQztJQUNoQyxJQUFJLGVBQWUsQ0FBQyxpQkFBaUIsRUFBRSxDQUFDO1FBQ3ZDLElBQUksbUJBQW1CLENBQUMsb0JBQW9CLElBQUksbUJBQW1CLENBQUMsb0JBQW9CLEtBQUssWUFBWSxFQUFFLENBQUM7WUFDM0csSUFBSSx1QkFBdUIsR0FBd0IsRUFBRSxDQUFDO1lBQ3RELElBQUksOEJBQThCLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FDOUMsZUFBZSxDQUFDLGlCQUFpQixDQUFDLE9BQU8sQ0FBQyxrQkFBVSxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDLG1CQUFXLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FDNUgsQ0FBQztZQUNGLElBQUksMkJBQTJCLEdBQUcsbUJBQW1CLENBQUMsb0JBQW9CO2lCQUN4RSxPQUFPLENBQUMsa0JBQVUsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQztpQkFDNUMsT0FBTyxDQUFDLG1CQUFXLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQztZQUNoRCxJQUFJLGdCQUFnQixHQUFRLFNBQVMsQ0FBQztZQUN0QyxJQUFJLDJCQUEyQixDQUFDLFFBQVEsQ0FBQyxpQkFBaUIsQ0FBQyxFQUFFLENBQUM7Z0JBQzdELGdCQUFnQixHQUFHLHNCQUFzQixDQUN4QywyQkFBMkIsRUFDM0IsOEJBQThCLEVBQzlCLG1CQUFtQixDQUFDLGFBQWEsSUFBSSxNQUFNLENBQzNDLENBQUM7WUFDSCxDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsZ0JBQWdCLEdBQUcsNkJBQTZCLENBQy9DLElBQUksQ0FBQyxLQUFLLENBQUMsMkJBQTJCLENBQUMsRUFDdkMsOEJBQThCLEVBQzlCLG1CQUFXLEVBQ1gsbUJBQVcsQ0FDWCxDQUFDO1lBQ0gsQ0FBQztZQUNELElBQUksV0FBVyxHQUFHLElBQUksQ0FBQyxTQUFTLENBQUMsZ0JBQWdCLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7aUJBQzlELE9BQU8sQ0FBQyw0QkFBb0IsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQztpQkFDNUQsT0FBTyxDQUFDLDZCQUFxQixFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFFaEUsY0FBYyxHQUFHLElBQUEsaUNBQXlCLEVBQUMsV0FBVyxFQUFFLElBQUksRUFBRSxFQUFFLEVBQUUsRUFBRSxlQUFlLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRLEVBQUUsQ0FBQyxDQUFDLE1BQU0sQ0FBQztZQUVwSCxJQUFJLG1CQUFtQixDQUFDLGFBQWEsS0FBSyxNQUFNLElBQUksbUJBQW1CLENBQUMsYUFBYSxLQUFLLE9BQU8sRUFBRSxDQUFDO2dCQUNuRyw4QkFBOEIsQ0FBQyxnQkFBZ0IsQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsY0FBYyxDQUFDLENBQUM7WUFDN0YsQ0FBQztZQUVELE1BQU0sQ0FBQyxJQUFJLENBQUMsZ0NBQWdDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTtnQkFDM0QsdUJBQXVCLENBQUMsQ0FBQyxDQUFDLEdBQUcsZ0NBQWdDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDckUsQ0FBQyxDQUFDLENBQUM7WUFFSCxjQUFjLEdBQUcsSUFBQSxpQ0FBeUIsRUFDekMsSUFBSSxDQUFDLFNBQVMsQ0FBQyw4QkFBOEIsQ0FBQztpQkFDNUMsT0FBTyxDQUFDLDRCQUFvQixFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO2lCQUM1RCxPQUFPLENBQUMsNkJBQXFCLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFDL0QsdUJBQXVCLEVBQ3ZCLEVBQUUsRUFDRixFQUFFLGVBQWUsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUN6QyxDQUFDLE1BQU0sQ0FBQztRQUNWLENBQUM7YUFBTSxDQUFDO1lBQ1AsbUNBQW1DO1lBQ25DLGNBQWMsR0FBRyxlQUFlLENBQUMsaUJBQWlCLENBQUM7UUFDcEQsQ0FBQztRQUVELElBQUksTUFBTSxDQUFDLGdCQUFpQixDQUFDLGNBQWMsS0FBSyxXQUFXLElBQUksTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsZ0JBQWlCLENBQUMsZ0JBQWdCLENBQUMsRUFBRSxDQUFDO1lBQzFILE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLGdCQUFpQixDQUFDLGdCQUFnQixDQUFDLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxDQUFDLEVBQU8sRUFBRSxFQUFFO2dCQUNyRixJQUFJLEVBQUUsQ0FBQyxVQUFVLEtBQUssTUFBTSxDQUFDLGdCQUFpQixDQUFDLGdCQUFnQixFQUFFLENBQUM7b0JBQ2pFLHlGQUF5RjtvQkFDekYsMkJBQVksQ0FBQyxJQUFJLENBQUMsK0JBQStCLE1BQU0sQ0FBQyxFQUFFLEtBQUssY0FBYyxFQUFFLENBQUMsQ0FBQztvQkFDakYsWUFBWSxDQUFDLElBQUksQ0FBQywrQkFBK0IsTUFBTSxDQUFDLEVBQUUsS0FBSyxjQUFjLEVBQUUsQ0FBQyxDQUFDO29CQUNqRixFQUFFLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsa0ZBQWtGO2dCQUM1RyxDQUFDO1lBQ0YsQ0FBQyxDQUFDLENBQUM7UUFDSixDQUFDO1FBQ0QsSUFBSSxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUM7WUFDNUIsZUFBZSxHQUFHLE1BQU0sSUFBQSx5QkFBaUIsRUFDeEMsTUFBTSxDQUFDLEVBQUUsRUFDVCxlQUFlLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxhQUFhLEVBQUUsTUFBTSxDQUFDLEVBQUUsQ0FBQyxFQUN2RCxjQUFjLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFDaEQsZUFBZSxDQUFDLEVBQUUsRUFDbEIsVUFBVSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFFLENBQUMsRUFBRSxDQUFDLEVBQzdDLE1BQU0sQ0FBQyxFQUFFLEVBQ1QsZUFBZSxDQUFDLEdBQUcsSUFBSSxDQUFDLEVBQ3hCLE9BQU8sRUFDUCxhQUFhLEVBQ2IsSUFBSSxDQUNKLENBQUM7UUFDSCxDQUFDO0lBQ0YsQ0FBQztTQUFNLElBQUksbUJBQW1CLENBQUMsa0JBQWtCLEVBQUUsQ0FBQztRQUNuRCxrREFBa0Q7UUFDbEQsY0FBYyxHQUFHLElBQUEsaUNBQXlCLEVBQ3pDLG1CQUFtQixDQUFDLGtCQUFrQixFQUN0QyxJQUFJLEVBQ0osRUFBRSxFQUNGLEVBQUUsZUFBZSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsUUFBUSxFQUFFLENBQ3pDLENBQUMsTUFBTSxDQUFDO1FBRVQsSUFBSSxNQUFNLENBQUMsZ0JBQWlCLENBQUMsY0FBYyxLQUFLLFdBQVcsSUFBSSxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQyxnQkFBaUIsQ0FBQyxnQkFBZ0IsQ0FBQyxFQUFFLENBQUM7WUFDMUgsTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsZ0JBQWlCLENBQUMsZ0JBQWdCLENBQUMsQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsRUFBTyxFQUFFLEVBQUU7Z0JBQ3JGLElBQUksRUFBRSxDQUFDLFVBQVUsS0FBSyxNQUFNLENBQUMsZ0JBQWlCLENBQUMsZ0JBQWdCLEVBQUUsQ0FBQztvQkFDakUseUZBQXlGO29CQUN6RiwyQkFBWSxDQUFDLElBQUksQ0FBQywrQkFBK0IsTUFBTSxDQUFDLEVBQUUsS0FBSyxjQUFjLEVBQUUsQ0FBQyxDQUFDO29CQUNqRixZQUFZLENBQUMsSUFBSSxDQUFDLCtCQUErQixNQUFNLENBQUMsRUFBRSxLQUFLLGNBQWMsRUFBRSxDQUFDLENBQUM7b0JBQ2pGLEVBQUUsQ0FBQyxJQUFJLENBQUMsY0FBYyxDQUFDLENBQUM7Z0JBQ3pCLENBQUM7WUFDRixDQUFDLENBQUMsQ0FBQztRQUNKLENBQUM7UUFDRCxJQUFJLGVBQWUsQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUM1QixlQUFlLEdBQUcsTUFBTSxJQUFBLHlCQUFpQixFQUN4QyxNQUFNLENBQUMsRUFBRSxFQUNULGVBQWUsQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLGFBQWEsRUFBRSxNQUFNLENBQUMsRUFBRSxDQUFDLEVBQ3ZELGNBQWMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxjQUFjLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUNoRCxlQUFlLENBQUMsRUFBRSxFQUNsQixVQUFVLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUUsQ0FBQyxFQUFFLENBQUMsRUFDN0MsTUFBTSxDQUFDLEVBQUUsRUFDVCxlQUFlLENBQUMsR0FBRyxJQUFJLENBQUMsRUFDeEIsT0FBTyxFQUNQLGFBQWEsRUFDYixJQUFJLENBQ0osQ0FBQztRQUNILENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxlQUFlLENBQUM7QUFDeEIsQ0FBQztBQUVELFNBQVMsaUJBQWlCLENBQUMsTUFBYyxFQUFFLElBQXlCLEVBQUUsS0FBYTtJQUNsRixJQUFJLFlBQVksR0FBRyxJQUFJLENBQUM7SUFDeEIsTUFBTSxHQUFHLE1BQU0sQ0FBQyxPQUFPLENBQUMsS0FBSyxFQUFFLENBQUMsT0FBZSxFQUFFLEVBQUU7UUFDbEQsSUFBSSxjQUFjLEdBQVEsU0FBUyxDQUFDO1FBQ3BDLE9BQU87YUFDTCxJQUFJLEVBQUU7YUFDTixLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDO2FBQ1osS0FBSyxDQUFDLEdBQUcsQ0FBQzthQUNWLE9BQU8sQ0FBQyxDQUFDLENBQVMsRUFBRSxDQUFTLEVBQUUsRUFBRTtZQUNqQyxJQUFJLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQztnQkFDYixjQUFjLEdBQUcsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQzFCLENBQUM7aUJBQU0sQ0FBQztnQkFDUCxjQUFjLEdBQUcsY0FBYyxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3BDLENBQUM7WUFDRCxJQUFJLENBQUMsY0FBYyxJQUFJLGNBQWMsS0FBSyxDQUFDLEVBQUUsQ0FBQztnQkFDN0MsY0FBYyxHQUFHLE1BQU0sQ0FBQztnQkFDeEIsT0FBTyxLQUFLLENBQUM7WUFDZCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7UUFDSixZQUFZLEdBQUcsY0FBYyxDQUFDO1FBQzlCLElBQUksT0FBTyxjQUFjLEtBQUssUUFBUTtZQUFFLGNBQWMsR0FBRyxJQUFJLGNBQWMsR0FBRyxDQUFDO1FBQy9FLE9BQU8sY0FBYyxDQUFDO0lBQ3ZCLENBQUMsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLEVBQUUsQ0FBQztBQUNqQyxDQUFDO0FBRUQsU0FBUyxjQUFjLENBQUMsR0FBVyxFQUFFLGFBQXFCO0lBQ3pELElBQUksYUFBYSxLQUFLLE1BQU0sRUFBRSxDQUFDO1FBQzlCLE9BQU8sSUFBSSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUN4QixDQUFDO1NBQU0sSUFBSSxhQUFhLEtBQUssT0FBTyxFQUFFLENBQUM7UUFDdEMsT0FBTyxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ3hCLENBQUM7U0FBTSxDQUFDO1FBQ1AsTUFBTSxJQUFJLEtBQUssQ0FBQyw0RkFBNEYsQ0FBQyxDQUFDO0lBQy9HLENBQUM7QUFDRixDQUFDO0FBRUQsU0FBZ0Isc0JBQXNCLENBQUMsZ0JBQXdCLEVBQUUsT0FBNEIsRUFBRSxhQUFhLEdBQUcsTUFBTTtJQUNwSCxJQUFJLENBQUM7UUFDSiw2Q0FBNkM7UUFDN0MsTUFBTSxTQUFTLEdBQUcsaUJBQWlCLENBQUM7UUFDcEMsTUFBTSxLQUFLLEdBQUcsZ0JBQWdCLENBQUMsS0FBSyxDQUFDLFNBQVMsQ0FBQyxDQUFDO1FBQ2hELElBQUksYUFBcUIsQ0FBQztRQUMxQixJQUFJLGNBQXNCLENBQUM7UUFDM0IsSUFBSSxNQUEyQixDQUFDO1FBQ2hDLElBQUksYUFBYSxHQUF3QixFQUFFLENBQUM7UUFDNUMsSUFBSSxhQUFhLEtBQUssTUFBTSxFQUFFLENBQUM7WUFDOUIsYUFBYSxHQUFHLEdBQUcsQ0FBQztZQUNwQixjQUFjLEdBQUcsR0FBRyxDQUFDO1FBQ3RCLENBQUM7YUFBTSxJQUFJLGFBQWEsS0FBSyxPQUFPLEVBQUUsQ0FBQztZQUN0QyxhQUFhLEdBQUcsR0FBRyxDQUFDO1lBQ3BCLGNBQWMsR0FBRyxHQUFHLENBQUM7UUFDdEIsQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLEtBQUssQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNqQixDQUFDO1FBQ0QseUJBQXlCO1FBQ3pCLElBQUksU0FBUyxHQUErQyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUM7UUFDNUUsMEJBQTBCO1FBQzFCLElBQUksUUFBUSxHQUErQyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUM7UUFDM0UsSUFBSSxLQUFLLEdBQVcsZ0JBQWdCLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxDQUFDO1FBRXhELElBQUksS0FBSyxLQUFLLENBQUMsRUFBRSxDQUFDO1lBQ2pCLFFBQVEsR0FBRyxhQUFhLEdBQUcsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUM3QyxTQUFTLEdBQUcsRUFBRSxDQUFDO1FBQ2hCLENBQUM7YUFBTSxJQUFJLEtBQUssS0FBSyxnQkFBZ0IsQ0FBQyxNQUFNLEdBQUcsU0FBUyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztZQUNyRSxTQUFTLEdBQUcsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsR0FBRyxjQUFjLENBQUM7WUFDcEQsUUFBUSxHQUFHLEVBQUUsQ0FBQztRQUNmLENBQUM7YUFBTSxDQUFDO1lBQ1AsU0FBUyxHQUFHLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLEdBQUcsY0FBYyxDQUFDO1lBQ3BELFFBQVEsR0FBRyxhQUFhLEdBQUcsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUM5QyxDQUFDO1FBRUQsSUFBSSxHQUFvQixDQUFDO1FBQ3pCLElBQUksYUFBYSxLQUFLLE1BQU0sRUFBRSxDQUFDO1lBQzlCLE1BQU0sR0FBRyxFQUFFLENBQUM7WUFDWixTQUFTLEdBQUcsQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBMkIsQ0FBQztZQUMvRSxRQUFRLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBMkIsQ0FBQztZQUM1RSxLQUFLLElBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxDQUFDO2dCQUN2QixHQUFHLEdBQUcsSUFBSSxDQUFDO2dCQUNYLElBQUksU0FBUyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7b0JBQ2xCLElBQUksT0FBTyxTQUFTLENBQUMsQ0FBQyxDQUFDLEtBQUssUUFBUSxFQUFFLENBQUM7d0JBQ3RDLEdBQUcsR0FBRyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLGdCQUFnQixDQUFDLENBQUM7d0JBQzNDLElBQUksR0FBRyxJQUFJLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDOzRCQUNuQixhQUFhLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO3dCQUN0RCxDQUFDO29CQUNGLENBQUM7Z0JBQ0YsQ0FBQztxQkFBTSxJQUFJLFFBQVEsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUN4QixJQUFJLE9BQU8sUUFBUSxDQUFDLENBQUMsQ0FBQyxLQUFLLFFBQVEsRUFBRSxDQUFDO3dCQUNyQyxHQUFHLEdBQUcsUUFBUSxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDO3dCQUMxQyxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQzs0QkFDbkIsYUFBYSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsRUFBRSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQzt3QkFDdEQsQ0FBQztvQkFDRixDQUFDO2dCQUNGLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxNQUFNLENBQUMsQ0FBQyxDQUFDLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUN4QixDQUFDO1lBQ0YsQ0FBQztRQUNGLENBQUM7YUFBTSxJQUFJLGFBQWEsS0FBSyxPQUFPLEVBQUUsQ0FBQztZQUN0QyxNQUFNLEdBQUcsRUFBRSxDQUFDO1lBQ1osU0FBUyxHQUFHLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQWEsQ0FBQztZQUNqRSxRQUFRLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBYSxDQUFDO1lBQzlELEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxTQUFTLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQzNDLElBQUksT0FBTyxTQUFTLENBQUMsQ0FBQyxDQUFDLEtBQUssUUFBUSxFQUFFLENBQUM7b0JBQ3RDLEdBQUcsR0FBRyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLGdCQUFnQixDQUFDLENBQUM7b0JBQzNDLElBQUksR0FBRyxJQUFJLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO3dCQUNuQixhQUFhLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO29CQUN0RCxDQUFDO2dCQUNGLENBQUM7WUFDRixDQUFDO1lBQ0QsS0FBSyxJQUFJLENBQUMsR0FBRyxTQUFTLENBQUMsTUFBTSxFQUFFLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxHQUFHLFFBQVEsQ0FBQyxNQUFNLEVBQUUsRUFBRSxDQUFDLEVBQUUsQ0FBQztnQkFDMUUsTUFBTSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUN6QixDQUFDO1lBQ0QsS0FBSyxJQUFJLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxHQUFHLFFBQVEsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxNQUFNLEVBQUUsRUFBRSxDQUFDLEVBQUUsQ0FBQztnQkFDeEUsSUFBSSxPQUFPLFFBQVEsQ0FBQyxDQUFDLENBQUMsS0FBSyxRQUFRLEVBQUUsQ0FBQztvQkFDckMsR0FBRyxHQUFHLFFBQVEsQ0FBQyxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sR0FBRyxRQUFRLENBQUMsTUFBTSxDQUFDLENBQUMsS0FBSyxDQUFDLGdCQUFnQixDQUFDLENBQUM7b0JBQzdFLElBQUksR0FBRyxJQUFJLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO3dCQUNuQixhQUFhLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO29CQUN0RCxDQUFDO2dCQUNGLENBQUM7WUFDRixDQUFDO1FBQ0YsQ0FBQzthQUFNLENBQUM7WUFDUCxNQUFNLEtBQUssRUFBRSxDQUFDO1FBQ2YsQ0FBQztRQUVELGFBQWEsQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLFNBQVMsRUFBRSxNQUFNLENBQUMsQ0FBQztRQUUvQyxPQUFPLGFBQWEsQ0FBQztJQUN0QixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sSUFBSSxLQUFLLENBQUMsdUdBQXVHLENBQUMsQ0FBQztJQUMxSCxDQUFDO0FBQ0YsQ0FBQztBQTdGRCx3REE2RkMifQ==