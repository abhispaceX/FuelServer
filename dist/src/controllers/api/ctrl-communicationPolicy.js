"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateBaseParameters = exports.generateBaseMessagingPolicies = exports.handleSessionConfigDelete = exports.handleSessionConfigCreate = exports.handleMessagingPolicyDelete = exports.handleMessagingPolicyUpdate = exports.handleMessagingPolicyCreateMany = exports.handleMessagingPolicyCreate = exports.handleCommunicationPolicyUpdate = exports.handleCommunicationPolicyCreateMany = exports.handleCommunicationPolicyCreate = void 0;
const mongoClient_1 = require("../../data/prisma/generated/mongoClient");
const action_1 = require("./action");
const services_1 = require("../../data/services");
const prisma_1 = require("../../data/prisma");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
/**
 * Handles the creation of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyCreate
 * @param {handleCommunicationPolicyData} data - The data needed to create the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created communication policy and base messaging policies.
 *
 * @throws {Error} If there is an error during the communication policy creation.
 *
 */
async function handleCommunicationPolicyCreate(data, organizationId) {
    try {
        data = {
            isFirmwareControlled: data.isFirmwareControlled,
            itemTypeId: data.itemTypeId,
            name: data.name,
            version: data.version,
            protocol: data.protocol,
            messageFormat: data.messageFormat,
            messageStructure: data.messageStructure,
            confMessageStructure: data.confMessageStructure,
            defaultConfMessage: data.defaultConfMessage,
            payloadCentricMessageStructure: data.payloadCentricMessageStructure,
            payloadCentricConfMessageStructure: data.payloadCentricConfMessageStructure,
            payloadCentricTopics: data.payloadCentricTopics || [],
            centric: data.centric || "TOPIC",
        };
        const { communicationPolicy, baseMessagingPolicies, itemType } = await prisma_1.mongo.$transaction(async (transaction) => {
            let baseMessagingPolicies;
            const itemType = await (0, services_1.srvcItemTypeReadById)(data.itemTypeId);
            if (!itemType) {
                throw new errorHandler_1.ServerError("Invalid Item Type Id, This Item Type does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            if (!data.centric || data.centric === "TOPIC" || data.centric === "HYBRID") {
                if (!data.messageStructure)
                    throw new errorHandler_1.ServerError(`Provide message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (!data.confMessageStructure)
                    throw new errorHandler_1.ServerError(`Provide confirmation message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            if (data.centric === "PAYLOAD" || data.centric === "HYBRID") {
                if (!data.payloadCentricMessageStructure)
                    throw new errorHandler_1.ServerError(`Provide message structure for centric type ${data.centric}.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (!data.payloadCentricConfMessageStructure)
                    throw new errorHandler_1.ServerError(`Provide confirmation message structure for centric type ${data.centric}.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            if (data.protocol === "HTTP") {
                data.messageStructure = "@{payload}";
                data.confMessageStructure = "@{payload}";
            }
            else if ((data.confMessageStructure && !data.confMessageStructure.match("@{transactionId}")) ||
                (data.payloadCentricConfMessageStructure && !data.payloadCentricConfMessageStructure.match("@{transactionId}"))) {
                throw new errorHandler_1.ServerError("There is no @{transactionId} kept in confirmation message structure.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            const communicationPolicy = await (0, services_1.srvcCommunicationPolicyCreate)({ data: { ...data, organizationId: organizationId, vendorId: itemType.vendorId, version: 1.0 } }, transaction);
            if (communicationPolicy.isFirmwareControlled) {
                baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
            }
            let createdCommunicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(communicationPolicy.id, transaction);
            serverLogger_1.serverLogger.info("Communication Policy Successfully Generated: " + communicationPolicy.id, {
                documentId: communicationPolicy.id,
                documentName: communicationPolicy.name,
                documentType: "COMMUNICATION_POLICY",
                operation: "CREATE",
                ref: {
                    organizationId: communicationPolicy.organizationId,
                    vendorId: communicationPolicy.vendorId,
                    itemTypeId: communicationPolicy.itemTypeId,
                    protocol: communicationPolicy.protocol,
                    centric: communicationPolicy.centric,
                    messageFormat: communicationPolicy.messageFormat,
                },
            });
            return {
                communicationPolicy: createdCommunicationPolicy,
                baseMessagingPolicies,
                itemType,
            };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        (0, services_1.srvcCommunicationPolicyCache)({ communicationPolicy: communicationPolicy, baseMessagingPolicies: baseMessagingPolicies }, "CREATE");
        return { communicationPolicy, baseMessagingPolicies, itemType };
    }
    catch (err) {
        throw err;
    }
}
exports.handleCommunicationPolicyCreate = handleCommunicationPolicyCreate;
/**
 * Handles the creation of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyCreateMany
 * @param {handleCommunicationPolicyData} data - The data needed to create the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the created communication policy and base messaging policies.
 *
 * @throws {Error} If there is an error during the communication policy creation.
 *
 */
async function handleCommunicationPolicyCreateMany(data, organizationId) {
    try {
        let communicationPolicies = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(data.map(async (e) => {
                e = {
                    isFirmwareControlled: e.isFirmwareControlled,
                    itemTypeId: e.itemTypeId,
                    name: e.name,
                    protocol: e.protocol,
                    version: e.version,
                    messageFormat: e.messageFormat,
                    messageStructure: e.messageStructure,
                    confMessageStructure: e.confMessageStructure,
                    defaultConfMessage: e.defaultConfMessage,
                    payloadCentricMessageStructure: e.payloadCentricMessageStructure,
                    payloadCentricConfMessageStructure: e.payloadCentricConfMessageStructure,
                    payloadCentricTopics: e.payloadCentricTopics,
                    centric: e.centric,
                };
                const itemType = await (0, services_1.srvcItemTypeReadById)(e.itemTypeId);
                if (!itemType) {
                    throw new errorHandler_1.ServerError("Invalid Item Type Id, This Item Type does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                if (!e.centric || e.centric === "TOPIC" || e.centric === "HYBRID") {
                    if (!e.messageStructure)
                        throw new errorHandler_1.ServerError(`Provide message structure for centric type ${e.centric ? e.centric : "TOPIC"}.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    if (!e.confMessageStructure)
                        throw new errorHandler_1.ServerError(`Provide confirmation message structure for centric type ${e.centric ? e.centric : "TOPIC"}.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                if (e.centric === "PAYLOAD" || e.centric === "HYBRID") {
                    if (!e.payloadCentricMessageStructure)
                        throw new errorHandler_1.ServerError(`Provide message structure for centric type ${e.centric}.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    if (!e.payloadCentricConfMessageStructure)
                        throw new errorHandler_1.ServerError(`Provide confirmation message structure for centric type ${e.centric}.`, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                if (e.protocol === "HTTP") {
                    e.messageStructure = "@{payload}";
                    e.confMessageStructure = "@{payload}";
                }
                else if ((e.confMessageStructure && !e.confMessageStructure.match("@{transactionId}")) ||
                    (e.payloadCentricConfMessageStructure && !e.payloadCentricConfMessageStructure.match("@{transactionId}"))) {
                    throw new errorHandler_1.ServerError("There is no @{transactionId} kept in confirmation message structure.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                const communicationPolicy = await (0, services_1.srvcCommunicationPolicyCreate)({ data: { ...e, vendorId: itemType.vendorId, organizationId: organizationId, version: 1.0 } }, transaction);
                let baseMessagingPolicies;
                if (communicationPolicy.isFirmwareControlled) {
                    baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
                }
                let createdCommunicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(communicationPolicy.id, transaction);
                serverLogger_1.serverLogger.info("Communication Policy Successfully Generated: " + communicationPolicy.id, {
                    documentId: communicationPolicy.id,
                    documentName: communicationPolicy.name,
                    documentType: "COMMUNICATION_POLICY",
                    operation: "CREATE",
                    ref: {
                        organizationId: communicationPolicy.organizationId,
                        vendorId: communicationPolicy.vendorId,
                        itemTypeId: communicationPolicy.itemTypeId,
                        protocol: communicationPolicy.protocol,
                        centric: communicationPolicy.centric,
                        messageFormat: communicationPolicy.messageFormat,
                    },
                });
                return {
                    communicationPolicy: createdCommunicationPolicy,
                    baseMessagingPolicies,
                    itemType,
                };
            }));
            return resp.map((itemType) => {
                if (itemType.status === "rejected" && itemType.reason) {
                    itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
                }
                return itemType;
            });
        }, { maxWait: 3000, timeout: 10000 });
        let createdCommunicationPolicies = [];
        communicationPolicies.map((communicationPolicy) => {
            if (communicationPolicy.status === "fulfilled") {
                (0, services_1.srvcCommunicationPolicyCache)({
                    communicationPolicy: communicationPolicy.value.communicationPolicy,
                    baseMessagingPolicies: communicationPolicy.value.baseMessagingPolicies,
                }, "CREATE_MANY");
                createdCommunicationPolicies.push({ status: "fulfilled", value: communicationPolicy.value.communicationPolicy });
            }
            else {
                createdCommunicationPolicies.push(communicationPolicy);
            }
        });
        return createdCommunicationPolicies;
    }
    catch (err) {
        throw err;
    }
}
exports.handleCommunicationPolicyCreateMany = handleCommunicationPolicyCreateMany;
/**
 * Handles the update of a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleCommunicationPolicyUpdate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleCommunicationPolicyData} data - The data to update the communication policy.
 * @returns {Promise<Object>} - A promise that resolves to the updated communication policy.
 *
 * @throws {Error} If there is an error during the communication policy update.
 *
 */
async function handleCommunicationPolicyUpdate(communicationPolicy, data) {
    data = {
        isFirmwareControlled: data.isFirmwareControlled,
        itemTypeId: data.itemTypeId,
        name: data.name,
        protocol: data.protocol,
        version: data.version,
        messageFormat: data.messageFormat,
        confMessageStructure: data.confMessageStructure,
        messageStructure: data.messageStructure,
        defaultConfMessage: data.defaultConfMessage,
        payloadCentricMessageStructure: data.payloadCentricMessageStructure,
        payloadCentricConfMessageStructure: data.payloadCentricConfMessageStructure,
        payloadCentricTopics: data.payloadCentricTopics,
        centric: data.centric,
    };
    if (data.itemTypeId) {
        const itemType = await (0, services_1.srvcItemTypeReadById)(data.itemTypeId);
        if (!itemType) {
            throw new errorHandler_1.ServerError("Invalid Item Type Id, This Item Type does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        if (!data.centric || data.centric === "TOPIC" || data.centric === "HYBRID") {
            if (!data.messageStructure)
                throw new errorHandler_1.ServerError(`Provide message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            if (!data.confMessageStructure)
                throw new errorHandler_1.ServerError(`Provide confirmation message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        if (data.centric === "PAYLOAD" || data.centric === "HYBRID") {
            if (!data.payloadCentricMessageStructure)
                throw new errorHandler_1.ServerError(`Provide message structure for centric type ${data.centric}.`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            if (!data.payloadCentricConfMessageStructure)
                throw new errorHandler_1.ServerError(`Provide confirmation message structure for centric type ${data.centric}.`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        if (communicationPolicy) {
            //! change
            data.messageStructure = "@{payload}";
            data.confMessageStructure = "@{payload}";
        }
        else if ((data.confMessageStructure && !data.confMessageStructure.match("@{transactionId}")) ||
            (data.payloadCentricConfMessageStructure && !data.payloadCentricConfMessageStructure.match("@{transactionId}"))) {
            throw new errorHandler_1.ServerError("There is no @{transactionId} kept in confirmation message structure.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        //Retrieve parameters from messaging policies and validate if itemType supports these parameters.
        let communicationPolicyParameterIds = [];
        if (communicationPolicy?.Messages) {
            communicationPolicy?.Messages.forEach((e) => {
                if (e.parameterIds) {
                    communicationPolicyParameterIds = [...communicationPolicyParameterIds, ...e.parameterIds];
                }
            });
        }
        communicationPolicyParameterIds = [...new Set(communicationPolicyParameterIds)];
        const validateParameterSet = async (itemTypeParams, commPolParams) => {
            let invalidParameters = [];
            for (let i = 0; i < commPolParams.length; i++) {
                if (!itemTypeParams.includes(commPolParams[i])) {
                    let parameter = await (0, services_1.srvcParameterReadById)(commPolParams[i]);
                    if (parameter)
                        invalidParameters.push(parameter);
                }
            }
            return invalidParameters;
        };
        let invalidParameters = await validateParameterSet(itemType.parameterIds, communicationPolicyParameterIds);
        if (invalidParameters.length > 0) {
            let invalidParamNames = invalidParameters.map((e) => (e?.name ? e?.name : null));
            throw new errorHandler_1.ServerError(`Item Type does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
    }
    const updatedCommunicationPolicy = await (0, services_1.srvcCommunicationPolicyUpdate)({
        where: { id: communicationPolicy.id },
        data: { ...data },
    });
    serverLogger_1.serverLogger.info("Communication Policy Successfully Updated: " + updatedCommunicationPolicy.id, {
        documentId: updatedCommunicationPolicy.id,
        documentName: updatedCommunicationPolicy.name,
        documentType: "COMMUNICATION_POLICY",
        operation: "UPDATE",
        ref: {
            organizationId: updatedCommunicationPolicy.organizationId,
            vendorId: updatedCommunicationPolicy.vendorId,
            itemTypeId: updatedCommunicationPolicy.itemTypeId,
            protocol: updatedCommunicationPolicy.protocol,
            centric: updatedCommunicationPolicy.centric,
            messageFormat: updatedCommunicationPolicy.messageFormat,
        },
    });
    return updatedCommunicationPolicy;
}
exports.handleCommunicationPolicyUpdate = handleCommunicationPolicyUpdate;
/**
 * Handles the creation of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyCreate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for creating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the created messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy creation.
 *
 */
async function handleMessagingPolicyCreate(communicationPolicy, data, transaction) {
    data = {
        topic: data.topic,
        isTopicUnique: data.isTopicUnique,
        payloadCentricTopic: data.payloadCentricTopic,
        parameterIds: data.parameterIds,
        communicationPolicyId: data.communicationPolicyId,
        payloadFormat: data.payloadFormat,
        confPayloadFormat: data.confPayloadFormat,
        QOS: data.QOS,
        retain: data.retain,
        messageExpiry: data.messageExpiry,
        correlationData: data.correlationData,
        frequency: data.frequency,
        isLoggedMessage: data.isLoggedMessage,
        messageType: data.messageType,
        commandType: data.commandType,
        policyType: data.policyType,
        stopMessagingPolicy: data.stopMessagingPolicy,
        updateMessagingPolicies: data.updateMessagingPolicies,
        syncTimeout: data.syncTimeout,
    };
    let messageStructure = "";
    let confMessageStructure = "";
    let protocol = communicationPolicy?.protocol.toLowerCase();
    try {
        if (isValidTopicFormat(data.topic)) {
            data.topic = `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/` + data.topic;
        }
        if (communicationPolicy.Messages &&
            communicationPolicy.Messages.filter((e) => {
                return e.topic === data.topic;
            }).length > 0)
            throw new errorHandler_1.ServerError("Communication Policy already has this Messaging Policy Topic Registered", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        let messagePolicyTypes = communicationPolicy.Messages?.map((e) => e.policyType);
        if ((data.policyType === "SYNC" && messagePolicyTypes?.includes("SYNC")) ||
            (data.policyType === "BOOT" && messagePolicyTypes?.includes("BOOT"))) {
            throw new errorHandler_1.ServerError("Messaging Policy Type already exists in this Communication Policy.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        let parameters = [];
        if (data.payloadFormat &&
            (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
                communicationPolicy.messageStructure !== "@{payload}") ||
                ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
                    communicationPolicy.payloadCentricMessageStructure !== "@{payload}"))) {
            messageStructure =
                communicationPolicy.messageStructure &&
                    (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))
                    ? communicationPolicy.messageStructure
                    : "";
            messageStructure =
                communicationPolicy.payloadCentricMessageStructure &&
                    (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))
                    ? communicationPolicy.payloadCentricMessageStructure
                    : messageStructure;
            let communicationPolicyTemplate = messageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
            parameters = [...parameters, ...(data.payloadFormat.match(action_1.paramRegex)?.map((match) => match.slice(2, -1)) || [])];
            let string = data.payloadFormat;
            let matches = (0, action_1.extractNestedStrings)(string);
            for (let i = 0; i < matches.length; ++i) {
                if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length >= 2) {
                    let result = `"${i}"`;
                    for (let j = i + 1; j < matches.length; ++j) {
                        while (matches[j].includes(matches[i])) {
                            matches[j] = matches[j].replace(matches[i], result);
                        }
                    }
                    while (string.includes(matches[i])) {
                        string = string.replace(matches[i], result);
                    }
                }
            }
            string = string.replace(/\.\.\./g, "");
            let result = JSON.parse(string);
            let extractedPayload = {};
            if (communicationPolicyTemplate.includes('..."@{payload}"')) {
                extractedPayload = (0, action_1.processSpreadOfPayload)(communicationPolicyTemplate, result, communicationPolicy.messageFormat || "JSON");
            }
            else {
                extractedPayload = (0, action_1.extractDataFromObjectTemplate)(JSON.parse(communicationPolicyTemplate), result, action_1.deviceRegex, action_1.extractData);
            }
            for (let key in extractedPayload) {
                if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
                    throw new errorHandler_1.ServerError("Invalid payload structure has been sent", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
            }
        }
        if (data.confPayloadFormat &&
            (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
                communicationPolicy.confMessageStructure !== "@{payload}") ||
                ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
                    communicationPolicy.payloadCentricConfMessageStructure !== "@{payload}"))) {
            confMessageStructure =
                communicationPolicy.confMessageStructure &&
                    (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))
                    ? communicationPolicy.confMessageStructure
                    : "";
            confMessageStructure =
                communicationPolicy.payloadCentricConfMessageStructure &&
                    (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))
                    ? communicationPolicy.payloadCentricConfMessageStructure
                    : confMessageStructure;
            let communicationPolicyTemplate = confMessageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
            parameters = [...parameters, ...(data.confPayloadFormat.match(action_1.paramRegex)?.map((match) => match.slice(2, -1)) || [])];
            let string = data.confPayloadFormat;
            let matches = (0, action_1.extractNestedStrings)(string);
            for (let i = 0; i < matches.length; ++i) {
                if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length >= 2) {
                    let result = `"${i}"`;
                    for (let j = i + 1; j < matches.length; ++j) {
                        while (matches[j].includes(matches[i])) {
                            matches[j] = matches[j].replace(matches[i], result);
                        }
                    }
                    while (string.includes(matches[i])) {
                        string = string.replace(matches[i], result);
                    }
                }
            }
            string = string.replace(/\.\.\./g, "");
            let result = JSON.parse(string);
            let extractedPayload = {};
            if (communicationPolicyTemplate.includes('..."@{payload}"')) {
                extractedPayload = (0, action_1.processSpreadOfPayload)(communicationPolicyTemplate, result, communicationPolicy.messageFormat || "JSON");
            }
            else {
                extractedPayload = (0, action_1.extractDataFromObjectTemplate)(JSON.parse(communicationPolicyTemplate), result, action_1.deviceRegex, action_1.extractData);
            }
            for (let key in extractedPayload) {
                if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
                    throw new errorHandler_1.ServerError("Invalid payload structure has been sent", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
            }
        }
        parameters = [...new Set(parameters)];
        if (data.parameterIds) {
            const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
            if (!itemType)
                throw new errorHandler_1.ServerError("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            const allIncluded = data.parameterIds.every((val) => itemType?.parameterIds.includes(val));
            if (!allIncluded) {
                throw new errorHandler_1.ServerError("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            if (parameters.length) {
                let dbParameters = (await (0, services_1.srvcParameterReadManyById)(data.parameterIds)).filter((e) => e);
                if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === (parameter.endsWith(".optional()") ? parameter.replace(".optional()", "") : parameter)))) {
                    throw new errorHandler_1.ServerError("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
            }
        }
        else if (parameters.length > 0) {
            throw new errorHandler_1.ServerError("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        const modParameters = data.parameterIds?.map((e) => {
            return { id: e };
        }) || [];
        data.communicationPolicyId = communicationPolicy?.id;
        let messagingPolicy = await (0, services_1.srvcMessagingPolicyCreate)({
            data: {
                topic: data.topic,
                isTopicUnique: data.isTopicUnique,
                payloadCentricTopic: data.payloadCentricTopic,
                communicationPolicyId: data.communicationPolicyId,
                payloadFormat: data.payloadFormat,
                confPayloadFormat: data.confPayloadFormat,
                QOS: data.QOS,
                retain: data.retain,
                messageExpiry: data.messageExpiry,
                correlationData: data.correlationData,
                frequency: data.frequency,
                isLoggedMessage: data.isLoggedMessage,
                messageType: data.messageType,
                commandType: data.commandType,
                policyType: data.policyType,
                Parameters: {
                    connect: modParameters,
                },
            },
        }, transaction);
        serverLogger_1.serverLogger.info("Messaging Policy Successfully Generated: " + messagingPolicy.id, {
            documentId: messagingPolicy.id,
            documentName: messagingPolicy.topic,
            documentType: "MESSAGING_POLICY",
            operation: "CREATE",
            ref: {
                organizationId: communicationPolicy.organizationId,
                vendorId: communicationPolicy.vendorId,
                itemTypeId: communicationPolicy.itemTypeId,
                protocol: communicationPolicy.protocol,
                topic: messagingPolicy.topic,
                isTopicUnique: messagingPolicy.isTopicUnique,
                commandType: messagingPolicy.commandType,
                messageType: messagingPolicy.messageType,
                qos: messagingPolicy.QOS,
            },
        });
        return messagingPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.handleMessagingPolicyCreate = handleMessagingPolicyCreate;
/**
 * Handles the creation of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyCreate
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for creating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the created messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy creation.
 *
 */
async function handleMessagingPolicyCreateMany(communicationPolicy, data) {
    if (data.filter((e) => e.policyType === "SYNC").length > 1) {
        throw new errorHandler_1.ServerError("There are more than 1 messaging policy that has SYNC policy type. You are only allowed to send a maximum of 1 SYNC Message.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
    }
    let messagingPolicies = await prisma_1.mongo.$transaction(async (transaction) => {
        let resp = await Promise.allSettled(data.map(async (e) => {
            e = {
                topic: e.topic,
                isTopicUnique: e.isTopicUnique,
                payloadCentricTopic: e.payloadCentricTopic,
                parameterIds: e.parameterIds,
                communicationPolicyId: e.communicationPolicyId,
                payloadFormat: e.payloadFormat,
                confPayloadFormat: e.confPayloadFormat,
                QOS: e.QOS,
                retain: e.retain,
                messageExpiry: e.messageExpiry,
                correlationData: e.correlationData,
                frequency: e.frequency,
                isLoggedMessage: e.isLoggedMessage,
                messageType: e.messageType,
                commandType: e.commandType,
                policyType: e.policyType,
                stopMessagingPolicy: e.stopMessagingPolicy,
                updateMessagingPolicies: e.updateMessagingPolicies,
                syncTimeout: e.syncTimeout,
            };
            let protocol = communicationPolicy?.protocol.toLowerCase();
            try {
                if (isValidTopicFormat(e.topic)) {
                    e.topic = `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/` + e.topic;
                }
                if (communicationPolicy.Messages &&
                    communicationPolicy.Messages.filter((message) => {
                        return e.topic === message.topic;
                    }).length > 0)
                    throw new errorHandler_1.ServerError("Communication Policy already has this Messaging Policy Topic Registered", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                let messagePolicyTypes = communicationPolicy.Messages?.map((e) => e.policyType);
                if ((e.policyType === "SYNC" && messagePolicyTypes?.includes("SYNC")) ||
                    (e.policyType === "BOOT" && messagePolicyTypes?.includes("BOOT"))) {
                    throw new errorHandler_1.ServerError("Messaging Policy Type already exists in this Communication Policy.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                let parameters = [];
                if (e.payloadFormat &&
                    (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
                        communicationPolicy.messageStructure !== "@{payload}") ||
                        ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
                            communicationPolicy.payloadCentricMessageStructure !== "@{payload}"))) {
                    let messageStructure = communicationPolicy.messageStructure &&
                        (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && e?.isTopicUnique))
                        ? communicationPolicy.messageStructure
                        : "";
                    messageStructure =
                        communicationPolicy.payloadCentricMessageStructure &&
                            (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !e?.isTopicUnique))
                            ? communicationPolicy.payloadCentricMessageStructure
                            : messageStructure;
                    let communicationPolicyTemplate = messageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
                    parameters = [...parameters, ...(e.payloadFormat.match(action_1.paramRegex)?.map((match) => match.slice(2, -1)) || [])];
                    let string = e.payloadFormat;
                    let matches = (0, action_1.extractNestedStrings)(string);
                    for (let i = 0; i < matches.length; ++i) {
                        if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) &&
                            matches[i].split("}").length >= 2) {
                            let result = `"${i}"`;
                            for (let j = i + 1; j < matches.length; ++j) {
                                while (matches[j].includes(matches[i])) {
                                    matches[j] = matches[j].replace(matches[i], result);
                                }
                            }
                            while (string.includes(matches[i])) {
                                string = string.replace(matches[i], result);
                            }
                        }
                    }
                    string = string.replace(/\.\.\./g, "");
                    let result = JSON.parse(string);
                    let extractedPayload = {};
                    if (communicationPolicyTemplate.includes('..."@{payload}"')) {
                        extractedPayload = (0, action_1.processSpreadOfPayload)(communicationPolicyTemplate, result, communicationPolicy.messageFormat || "JSON");
                    }
                    else {
                        extractedPayload = (0, action_1.extractDataFromObjectTemplate)(JSON.parse(communicationPolicyTemplate), result, action_1.deviceRegex, action_1.extractData);
                    }
                    for (let key in extractedPayload) {
                        if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
                            throw new errorHandler_1.ServerError("Invalid payload structure has been sent", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                        }
                    }
                }
                if (e.confPayloadFormat &&
                    (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
                        communicationPolicy.confMessageStructure !== "@{payload}") ||
                        ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
                            communicationPolicy.payloadCentricConfMessageStructure !== "@{payload}"))) {
                    let confMessageStructure = communicationPolicy.confMessageStructure &&
                        (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && e?.isTopicUnique))
                        ? communicationPolicy.confMessageStructure
                        : "";
                    confMessageStructure =
                        communicationPolicy.payloadCentricConfMessageStructure &&
                            (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !e?.isTopicUnique))
                            ? communicationPolicy.payloadCentricConfMessageStructure
                            : confMessageStructure;
                    let communicationPolicyTemplate = confMessageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
                    parameters = [...parameters, ...(e.confPayloadFormat.match(action_1.paramRegex)?.map((match) => match.slice(2, -1)) || [])];
                    let string = e.confPayloadFormat;
                    let matches = (0, action_1.extractNestedStrings)(string);
                    for (let i = 0; i < matches.length; ++i) {
                        if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) &&
                            matches[i].split("}").length >= 2) {
                            let result = `"${i}"`;
                            for (let j = i + 1; j < matches.length; ++j) {
                                while (matches[j].includes(matches[i])) {
                                    matches[j] = matches[j].replace(matches[i], result);
                                }
                            }
                            while (string.includes(matches[i])) {
                                string = string.replace(matches[i], result);
                            }
                        }
                    }
                    string = string.replace(/\.\.\./g, "");
                    let result = JSON.parse(string);
                    let extractedPayload = {};
                    if (communicationPolicyTemplate.includes('..."@{payload}"')) {
                        extractedPayload = (0, action_1.processSpreadOfPayload)(communicationPolicyTemplate, result, communicationPolicy.messageFormat || "JSON");
                    }
                    else {
                        extractedPayload = (0, action_1.extractDataFromObjectTemplate)(JSON.parse(communicationPolicyTemplate), result, action_1.deviceRegex, action_1.extractData);
                    }
                    for (let key in extractedPayload) {
                        if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
                            throw new errorHandler_1.ServerError("Invalid payload structure has been sent", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                        }
                    }
                }
                parameters = [...new Set(parameters)];
                if (e.parameterIds) {
                    const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
                    if (!itemType)
                        throw new errorHandler_1.ServerError("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    const allIncluded = e.parameterIds.every((val) => itemType?.parameterIds.includes(val));
                    if (!allIncluded) {
                        throw new errorHandler_1.ServerError("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    }
                    if (parameters.length) {
                        let dbParameters = (await (0, services_1.srvcParameterReadManyById)(e.parameterIds)).filter((e) => e);
                        if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name ===
                            (parameter.endsWith(".optional()") ? parameter.replace(".optional()", "") : parameter)))) {
                            throw new errorHandler_1.ServerError("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                        }
                    }
                }
                else if (parameters.length > 0) {
                    throw new errorHandler_1.ServerError("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                const modParameters = e.parameterIds?.map((e) => {
                    return { id: e };
                }) || [];
                e.communicationPolicyId = communicationPolicy?.id;
                const messagingPolicy = await (0, services_1.srvcMessagingPolicyCreate)({
                    data: {
                        topic: e.topic,
                        isTopicUnique: e.isTopicUnique,
                        payloadCentricTopic: e.payloadCentricTopic,
                        communicationPolicyId: e.communicationPolicyId,
                        payloadFormat: e.payloadFormat,
                        confPayloadFormat: e.confPayloadFormat,
                        QOS: e.QOS,
                        retain: e.retain,
                        messageExpiry: e.messageExpiry,
                        correlationData: e.correlationData,
                        frequency: e.frequency,
                        isLoggedMessage: e.isLoggedMessage,
                        messageType: e.messageType,
                        commandType: e.commandType,
                        policyType: e.policyType,
                        Parameters: {
                            connect: modParameters,
                        },
                    },
                }, transaction);
                serverLogger_1.serverLogger.info("Messaging Policy Successfully Generated: " + messagingPolicy.id, {
                    documentId: messagingPolicy.id,
                    documentName: messagingPolicy.topic,
                    documentType: "MESSAGING_POLICY",
                    operation: "CREATE",
                    ref: {
                        organizationId: communicationPolicy.organizationId,
                        vendorId: communicationPolicy.vendorId,
                        itemTypeId: communicationPolicy.itemTypeId,
                        protocol: communicationPolicy.protocol,
                        topic: messagingPolicy.topic,
                        isTopicUnique: messagingPolicy.isTopicUnique,
                        commandType: messagingPolicy.commandType,
                        messageType: messagingPolicy.messageType,
                        qos: messagingPolicy.QOS,
                    },
                });
                return messagingPolicy;
            }
            catch (err) {
                throw err;
            }
        }));
        return resp.map((messagingPolicy) => {
            if (messagingPolicy.status === "rejected" && messagingPolicy.reason) {
                messagingPolicy.reason = { message: messagingPolicy.reason.message, stack: messagingPolicy.reason.stack };
            }
            return messagingPolicy;
        });
    }, { maxWait: 3000, timeout: 10000 });
    messagingPolicies.map((messagingPolicy) => {
        if (messagingPolicy.status === "fulfilled") {
            (0, services_1.srvcMessagingPolicyCache)({ messagingPolicy: messagingPolicy.value }, "CREATE_MANY");
        }
    });
    return messagingPolicies;
}
exports.handleMessagingPolicyCreateMany = handleMessagingPolicyCreateMany;
/**
 * Handles the update of a messaging policy for a communication policy with the provided data.
 *
 * @async
 * @function
 * @name handleMessagingPolicyUpdate
 * @param {MessagingPolicy} messagingPolicy - The existing messaging policy object.
 * @param {CommunicationPolicy&{Messages?: MessagingPolicy[]}} communicationPolicy - The existing communication policy object.
 * @param {handleMessagingPolicyData} data - The data for updating the messaging policy.
 * @returns {Promise<Object>} - A promise that resolves to the updated messaging policy.
 *
 * @throws {Error} If there is an error during the messaging policy update.
 *
 */
async function handleMessagingPolicyUpdate(messagingPolicy, communicationPolicy, data) {
    data = {
        topic: data.topic,
        isTopicUnique: data.isTopicUnique === undefined || data.isTopicUnique === null ? true : data.isTopicUnique,
        payloadCentricTopic: data.payloadCentricTopic,
        parameterIds: data.parameterIds,
        communicationPolicyId: data.communicationPolicyId,
        payloadFormat: data.payloadFormat,
        confPayloadFormat: data.confPayloadFormat,
        QOS: data.QOS,
        retain: data.retain,
        messageExpiry: data.messageExpiry,
        correlationData: data.correlationData,
        frequency: data.frequency,
        isLoggedMessage: data.isLoggedMessage,
        messageType: data.messageType,
        commandType: data.commandType,
        policyType: data.policyType,
        sessionConfigId: data.sessionConfigId,
        stopMessagingPolicy: data.stopMessagingPolicy,
        updateMessagingPolicies: data.updateMessagingPolicies,
        syncTimeout: data.syncTimeout,
    };
    try {
        let parameterIds = [...messagingPolicy?.parameterIds];
        if (!(data.parameterIds instanceof Array)) {
            if (data.parameterIds && data.parameterIds.push) {
                data.parameterIds.push.forEach((e) => {
                    if (!parameterIds.includes(e)) {
                        parameterIds.push(e);
                    }
                });
            }
            if (data?.parameterIds?.pop) {
                data.parameterIds.pop.forEach((e) => {
                    if (parameterIds.includes(e)) {
                        let index = parameterIds.indexOf(e);
                        parameterIds.splice(index, 1);
                    }
                });
            }
        }
        else {
            parameterIds = data.parameterIds;
        }
        let protocol = communicationPolicy?.protocol.toLowerCase();
        if (data.topic && isValidTopicFormat(data.topic)) {
            data.topic = `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/` + data.topic;
        }
        if (communicationPolicy.Messages &&
            communicationPolicy.Messages.filter((e) => {
                return e.topic === data.topic;
            }).length > 0)
            throw new errorHandler_1.ServerError("Communication Policy already has this Messaging Policy Topic Registered", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        let messagePolicyTypes = communicationPolicy.Messages?.filter((e) => e.id !== messagingPolicy.id).map((e) => e.policyType);
        if ((data.policyType === "SYNC" && messagePolicyTypes?.includes("SYNC")) ||
            (data.policyType === "BOOT" && messagePolicyTypes?.includes("BOOT"))) {
            throw new errorHandler_1.ServerError("Messaging Policy Type already exists in this Communication Policy.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        let parameters = [];
        if (data.payloadFormat &&
            (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
                communicationPolicy.messageStructure !== "@{payload}") ||
                ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
                    communicationPolicy.payloadCentricMessageStructure !== "@{payload}"))) {
            let messageStructure = communicationPolicy.messageStructure &&
                (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))
                ? communicationPolicy.messageStructure
                : "";
            messageStructure =
                communicationPolicy.payloadCentricMessageStructure &&
                    (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))
                    ? communicationPolicy.payloadCentricMessageStructure
                    : messageStructure;
            let communicationPolicyTemplate = messageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
            parameters = [...parameters, ...(data.payloadFormat.match(action_1.paramRegex)?.map((match) => match.slice(2, -1)) || [])];
            let string = data.payloadFormat;
            let matches = (0, action_1.extractNestedStrings)(string);
            for (let i = 0; i < matches.length; ++i) {
                if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length === 2) {
                    let result = `"${i}"`;
                    for (let j = i + 1; j < matches.length; ++j) {
                        while (matches[j].includes(matches[i])) {
                            matches[j] = matches[j].replace(matches[i], result);
                        }
                    }
                    while (string.includes(matches[i])) {
                        string = string.replace(matches[i], result);
                    }
                }
            }
            string = string.replace(/\.\.\./g, "");
            let result = JSON.parse(string);
            let extractedPayload = {};
            if (communicationPolicyTemplate.includes('..."@{payload}"')) {
                extractedPayload = (0, action_1.processSpreadOfPayload)(communicationPolicyTemplate, result, communicationPolicy.messageFormat || "JSON");
            }
            else {
                extractedPayload = (0, action_1.extractDataFromObjectTemplate)(JSON.parse(communicationPolicyTemplate), result, action_1.deviceRegex, action_1.extractData);
            }
            for (let key in extractedPayload) {
                if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
                    throw new errorHandler_1.ServerError("Invalid payload structure has been sent", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                }
            }
        }
        if (data.confPayloadFormat &&
            (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") &&
                communicationPolicy.confMessageStructure !== "@{payload}") ||
                ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") &&
                    communicationPolicy.payloadCentricConfMessageStructure !== "@{payload}"))) {
            let confMessageStructure = communicationPolicy.confMessageStructure &&
                (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))
                ? communicationPolicy.confMessageStructure
                : "";
            confMessageStructure =
                communicationPolicy.payloadCentricConfMessageStructure &&
                    (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))
                    ? communicationPolicy.payloadCentricConfMessageStructure
                    : confMessageStructure;
            let communicationPolicyTemplate = confMessageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
            parameters = [...parameters, ...(data.confPayloadFormat.match(action_1.paramRegex)?.map((match) => match.slice(2, -1)) || [])];
            let string = data.confPayloadFormat;
            let matches = (0, action_1.extractNestedStrings)(string);
            for (let i = 0; i < matches.length; ++i) {
                if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length === 2) {
                    let result = `"${i}"`;
                    for (let j = i + 1; j < matches.length; ++j) {
                        while (matches[j].includes(matches[i])) {
                            matches[j] = matches[j].replace(matches[i], result);
                        }
                    }
                    while (string.includes(matches[i])) {
                        string = string.replace(matches[i], result);
                    }
                }
            }
            string = string.replace(/\.\.\./g, "");
            let result = JSON.parse(string);
            let extractedPayload = {};
            if (communicationPolicyTemplate.includes('..."@{payload}"')) {
                extractedPayload = (0, action_1.processSpreadOfPayload)(communicationPolicyTemplate, result, communicationPolicy.messageFormat || "JSON");
            }
            else {
                extractedPayload = (0, action_1.extractDataFromObjectTemplate)(JSON.parse(communicationPolicyTemplate), result, action_1.deviceRegex, action_1.extractData);
            }
            for (let key in extractedPayload) {
                if (!extractedPayload[key][1] && extractedPayload[key][1] !== 0) {
                    throw new errorHandler_1.ServerError("Invalid payload structure has been sent", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                }
            }
        }
        if (parameterIds && parameterIds.length > 0) {
            const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
            if (!itemType)
                throw new errorHandler_1.ServerError("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            const allIncluded = parameterIds.every((val) => itemType?.parameterIds.includes(val));
            if (!allIncluded) {
                throw new errorHandler_1.ServerError("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
            if (parameters.length) {
                let dbParameters = (await (0, services_1.srvcParameterReadManyById)(parameterIds)).filter((e) => e);
                if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === (parameter.endsWith(".optional()") ? parameter.replace(".optional()", "") : parameter)))) {
                    throw new errorHandler_1.ServerError("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                }
            }
        }
        else if (parameters.length > 0) {
            throw new errorHandler_1.ServerError("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        parameters = [...new Set(parameters)];
        if (parameterIds && parameterIds.length > 0) {
            const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
            if (!itemType)
                throw new errorHandler_1.ServerError("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            const allIncluded = parameterIds.every((val) => itemType?.parameterIds.includes(val));
            if (!allIncluded) {
                throw new errorHandler_1.ServerError("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
            if (parameters.length > 0) {
                let dbParameters = (await (0, services_1.srvcParameterReadManyById)(parameterIds)).filter((e) => e);
                if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === (parameter.endsWith(".optional()") ? parameter.replace(".optional()", "") : parameter)))) {
                    throw new errorHandler_1.ServerError("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                }
            }
        }
        else if (parameters.length > 0) {
            let dbParameters = (await (0, services_1.srvcParameterReadManyById)(messagingPolicy.parameterIds)).filter((e) => e);
            if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === (parameter.endsWith(".optional()") ? parameter.replace(".optional()", "") : parameter)))) {
                throw new errorHandler_1.ServerError("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
        }
        if (data.sessionConfigId && data.sessionConfigId !== messagingPolicy.sessionConfigId) {
            if (messagingPolicy.sessionConfigId) {
                let sessionConfig = await (0, services_1.srvcDeviceSessionConfigReadById)(messagingPolicy.sessionConfigId);
                if (sessionConfig) {
                    //! This check is to see if the messaging policy actually belongs to the sessionConfig or not.
                    if (sessionConfig.start === messagingPolicy.id ||
                        sessionConfig.stop === messagingPolicy.id ||
                        sessionConfig.updates.includes(messagingPolicy.id)) {
                        //! If update logic for sessionConfig is incorrect, implement transaction and then remove id from session config update using that Id.
                        throw new errorHandler_1.ServerError(`Messaging Policy: ${messagingPolicy.id} is part of a session config's messaging policy. Either change the messaging policy or delete the session config document.`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                    }
                }
            }
        }
        const updatedMessagingPolicy = await (0, services_1.srvcMessagingPolicyUpdate)({
            where: { id: messagingPolicy.id },
            data: {
                topic: data.topic,
                payloadCentricTopic: data.payloadCentricTopic,
                parameterIds: data.parameterIds,
                communicationPolicyId: data.communicationPolicyId,
                payloadFormat: data.payloadFormat,
                confPayloadFormat: data.confPayloadFormat,
                QOS: data.QOS,
                retain: data.retain,
                messageExpiry: data.messageExpiry,
                correlationData: data.correlationData,
                frequency: data.frequency,
                isLoggedMessage: data.isLoggedMessage,
                messageType: data.messageType,
                commandType: data.commandType,
                policyType: data.policyType,
                sessionConfigId: data.sessionConfigId,
            },
        });
        serverLogger_1.serverLogger.info("Messaging Policy Successfully Updated: " + updatedMessagingPolicy?.id, {
            documentId: updatedMessagingPolicy?.id,
            documentName: updatedMessagingPolicy?.topic,
            documentType: "MESSAGING_POLICY",
            operation: "UPDATE",
            ref: {
                organizationId: communicationPolicy?.organizationId,
                vendorId: communicationPolicy?.vendorId,
                itemTypeId: communicationPolicy?.itemTypeId,
                protocol: communicationPolicy?.protocol,
                topic: updatedMessagingPolicy?.topic,
                isTopicUnique: updatedMessagingPolicy?.isTopicUnique,
                commandType: updatedMessagingPolicy?.commandType,
                messageType: updatedMessagingPolicy?.messageType,
                qos: updatedMessagingPolicy?.QOS,
            },
        });
        return updatedMessagingPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.handleMessagingPolicyUpdate = handleMessagingPolicyUpdate;
async function handleMessagingPolicyDelete(messagingPolicy) {
    if (messagingPolicy.sessionConfigId) {
        let sessionConfig = await (0, services_1.srvcDeviceSessionConfigReadById)(messagingPolicy.sessionConfigId);
        if (sessionConfig) {
            if (sessionConfig.start === messagingPolicy.id || sessionConfig.stop === messagingPolicy.id) {
                throw new errorHandler_1.ServerError("This Messaging Policy [" +
                    messagingPolicy.id +
                    "] belongs to a Start/Stop message of a sessionConfig. To delete this messaging policy, remove the messaging policy from the sessionConfig it belongs to.", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
            }
            else {
                await (0, services_1.srvcDeviceSessionConfigUpdate)({
                    where: {
                        id: sessionConfig.id,
                    },
                    data: {
                        updates: sessionConfig.updates.filter((e) => e !== messagingPolicy.id),
                    },
                });
            }
        }
    }
    let deletedMessagingPolicy = await (0, services_1.srvcMessagingPolicyDelete)({ where: { id: messagingPolicy?.id } });
    serverLogger_1.serverLogger.info("Messaging Policy Successfully Deleted: " + deletedMessagingPolicy?.id, {
        documentId: deletedMessagingPolicy?.id,
        documentName: deletedMessagingPolicy?.topic,
        documentType: "MESSAGING_POLICY",
        operation: "DELETE",
        ref: {
            organizationId: deletedMessagingPolicy?.CommunicationPolicy?.organizationId,
            vendorId: deletedMessagingPolicy?.CommunicationPolicy?.vendorId,
            itemTypeId: deletedMessagingPolicy?.CommunicationPolicy?.itemTypeId,
            protocol: deletedMessagingPolicy?.CommunicationPolicy?.protocol,
            topic: deletedMessagingPolicy?.topic,
            isTopicUnique: deletedMessagingPolicy?.isTopicUnique,
            commandType: deletedMessagingPolicy?.commandType,
            messageType: deletedMessagingPolicy?.messageType,
            qos: deletedMessagingPolicy?.QOS,
        },
    });
    return deletedMessagingPolicy;
}
exports.handleMessagingPolicyDelete = handleMessagingPolicyDelete;
async function handleSessionConfigCreate(data) {
    data = {
        start: data.start,
        stop: data.stop,
        timeout: data.timeout,
        updates: data.updates,
    };
    try {
        let messagingPolicies = await (0, services_1.srvcMessagingPolicyReadManyById)([...data.updates, data.start, data.stop]);
        if (messagingPolicies.find((e) => !e)) {
            throw new errorHandler_1.ServerError("Session Config: There are one or many messaging policy ids that don't exist in database!", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        if (messagingPolicies.filter((e) => e.sessionConfigId).length > 0) {
            throw new errorHandler_1.ServerError("Session Config: There are one or more messaging policies that belong to a sessionConfig. Either change the messaging policy or delete the session config document.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
        }
        let sessionConfig = await (0, services_1.srvcDeviceSessionConfigCreate)({
            data: {
                ...data,
            },
        });
        await (0, services_1.srvcMessagingPolicyUpdateMany)({
            where: {
                id: {
                    in: messagingPolicies.filter((e) => e).map((e) => e.id),
                },
            },
            data: {
                sessionConfigId: sessionConfig.id,
            },
        });
        serverLogger_1.serverLogger.info("Session Successfully Generated: " + sessionConfig?.id, {
            documentId: sessionConfig?.id,
            documentType: "DEVICE_SESSION_CONFIG",
            operation: "CREATE",
        });
        return sessionConfig;
    }
    catch (err) {
        throw err;
    }
}
exports.handleSessionConfigCreate = handleSessionConfigCreate;
async function handleSessionConfigDelete(sessionConfig) {
    try {
        const { sessionConfig: deletedSessionConfig } = await prisma_1.mongo.$transaction(async (transaction) => {
            let sessions = await (0, services_1.srvcDeviceSessionReadMany)({
                where: {
                    deviceSessionConfigId: sessionConfig.id,
                    isActive: true,
                },
            });
            if (sessions.length > 0) {
                throw new errorHandler_1.ServerError("Session Config: There are one or many active sessions using this sessionConfig. Cannot delete until they end their session!", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
            }
            await (0, services_1.srvcMessagingPolicyUpdateMany)({
                where: {
                    id: {
                        in: [...sessionConfig.updates, sessionConfig.start, sessionConfig.stop],
                    },
                },
                data: {
                    sessionConfigId: null,
                },
            }, transaction);
            await (0, services_1.srvcDeviceSessionDeleteMany)({
                where: {
                    deviceSessionConfigId: sessionConfig.id,
                    isActive: false,
                },
            }, transaction);
            await (0, services_1.srvcDeviceSessionConfigDelete)({
                //! If all sessions are not deleted, prisma will throw an error when I try deleting sessionConfig. Later try processing that error into another message.
                where: {
                    id: sessionConfig.id,
                },
            }, transaction);
            serverLogger_1.serverLogger.info("Session Successfully Deleted: " + sessionConfig?.id, {
                documentId: sessionConfig?.id,
                documentType: "DEVICE_SESSION_CONFIG",
                operation: "DELETE",
            });
            return {
                sessionConfig,
            };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        return deletedSessionConfig;
    }
    catch (err) {
        throw err;
    }
}
exports.handleSessionConfigDelete = handleSessionConfigDelete;
/**
 * Generates and creates base messaging policies for a communication policy.
 *
 * @async
 * @function
 * @name generateBaseMessagingPolicies
 * @param {CommunicationPolicy} communicationPolicy - The communication policy for which to generate base messaging policies.
 * @param {MongoPrismaTransaction} transaction - The database transaction object.
 * @returns {Promise<Object>} - A promise that resolves to an object containing the generated base messaging policies.
 *
 * @throws {Error} If there is an error during the base messaging policy generation.
 *
 */
async function generateBaseMessagingPolicies(communicationPolicy, transaction) {
    try {
        let baseParams = await generateBaseParameters(communicationPolicy, transaction);
        let protocol = communicationPolicy.protocol.toLowerCase();
        if (baseParams) {
            const promiseArray = [];
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/sync`,
                    policyType: "SYNC",
                    commandType: "SUBSCRIBE",
                    messageType: "AUTHENTICATE",
                    communicationPolicyId: communicationPolicy.id,
                    QOS: 3,
                    retain: true,
                    payloadFormat: protocol === "http"
                        ? '{"payload": {"componentIds": @{componentIds}, "deviceId": @{deviceId}, "publicKey": @{publicKey}}}'
                        : '{"transactionId": @{transactionId}, "payload": {"componentIds": @{componentIds}, "deviceId": @{deviceId}, "publicKey": @{publicKey}}}',
                    confPayloadFormat: protocol === "http"
                        ? '{"payload": {"sync": ${status}}}'
                        : '{"transactionId": @{transactionId}, "payload": {"sync": ${status}}}',
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/bluetooth`,
                    policyType: "BLUETOOTH",
                    commandType: "SUBSCRIBE",
                    messageType: "UPDATE",
                    communicationPolicyId: communicationPolicy.id,
                    QOS: 2,
                    retain: true,
                    payloadFormat: protocol === "http"
                        ? '{"payload": {"bluetooth": ${status}}}'
                        : '{"transactionId": @{transactionId}, "payload": {"bluetooth": ${status}}}',
                    confPayloadFormat: protocol === "http"
                        ? '{"payload": {"bluetooth": ${status}}}'
                        : '{"transactionId": @{transactionId}, "payload": {"bluetooth": ${status}}}',
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/ota/request`,
                    policyType: "OTA",
                    commandType: "SUBSCRIBE",
                    messageType: "UPDATE",
                    communicationPolicyId: communicationPolicy.id,
                    parameterIds: [],
                    QOS: 3,
                    retain: true,
                    payloadFormat: protocol === "http"
                        ? '{"payload": {"actionId": @{actionId}}}'
                        : '{"transactionId": @{transactionId}, "payload": {"actionId": @{actionId}}}',
                    confPayloadFormat: "",
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/ota/validate`,
                    policyType: "OTA",
                    commandType: "PUBLISH",
                    messageType: "UPDATE",
                    communicationPolicyId: communicationPolicy.id,
                    QOS: 3,
                    retain: true,
                    payloadFormat: protocol === "http"
                        ? '{"payload": {"otaRequestActionId": ${otaRequestActionId}, "secret": ${secret}}}'
                        : '{"transactionId": @{transactionId}, "payload": {"otaRequestActionId": ${otaRequestActionId}, "secret": ${secret}}}',
                    confPayloadFormat: "",
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/ota/initialize`,
                    policyType: "OTA",
                    commandType: "SUBSCRIBE",
                    messageType: "UPDATE",
                    communicationPolicyId: communicationPolicy.id,
                    parameterIds: [],
                    QOS: 3,
                    retain: true,
                    payloadFormat: protocol === "http"
                        ? '{"payload": {"url": @{url}}}'
                        : '{"transactionId": @{transactionId}, "payload": {"url": @{url}}}',
                    confPayloadFormat: "",
                },
            }, transaction));
            let parameterId = await prisma_1.mongo.parameter.findFirst({
                where: {
                    name: "data",
                    vendorId: communicationPolicy.vendorId,
                },
                select: {
                    id: true,
                },
            });
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/publish`,
                    policyType: "EXECUTE",
                    commandType: "PUBLISH",
                    messageType: "NOTIFICATION",
                    communicationPolicyId: communicationPolicy.id,
                    parameterIds: parameterId?.id ? [parameterId?.id] : [],
                    QOS: 1,
                    retain: true,
                    payloadFormat: protocol === "http"
                        ? '{"payload": {"data": ${data}}}'
                        : '{"transactionId": @{transactionId}, "payload": {"data": ${data}}}',
                    confPayloadFormat: "",
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/publish/boot`,
                    policyType: "BOOT",
                    commandType: "PUBLISH",
                    messageType: "CONNECTION",
                    communicationPolicyId: communicationPolicy.id,
                    QOS: 1,
                    retain: true,
                    payloadFormat: protocol === "http"
                        ? '{"payload": {"boot": ${status}, "data": ${data}}}'
                        : '{"transactionId": @{transactionId}, "payload": {"boot": ${status}, "data": ${data}}}',
                    confPayloadFormat: "",
                },
            }, transaction));
            const [syncMessagePolicy, lockUnlockMessagePolicy, otaRequestMessagePolicy, otaValidateMessagePolicy, otaInitializeMessagePolicy, publishMessagePolicy, bootMessagePolicy,] = await Promise.all(promiseArray);
            await Promise.all([
                (0, services_1.srvcParameterUpdate)({
                    where: { id: baseParams.statusParam.id },
                    data: { messagingPolicyIds: { push: [syncMessagePolicy.id, lockUnlockMessagePolicy.id, bootMessagePolicy.id] } },
                }, transaction),
                (0, services_1.srvcParameterUpdate)({ where: { id: baseParams.secret.id }, data: { messagingPolicyIds: { push: [otaValidateMessagePolicy.id] } } }, transaction),
                (0, services_1.srvcParameterUpdate)({ where: { id: baseParams.otaRequestActionId.id }, data: { messagingPolicyIds: { push: [otaValidateMessagePolicy.id] } } }, transaction),
                (0, services_1.srvcParameterUpdate)({
                    where: { id: baseParams.dataParam.id },
                    data: { messagingPolicyIds: { push: [publishMessagePolicy.id, bootMessagePolicy.id] } },
                }, transaction),
            ]);
            return {
                syncMessagePolicy,
                lockUnlockMessagePolicy,
                publishMessagePolicy,
                otaRequestMessagePolicy,
                otaValidateMessagePolicy,
                otaInitializeMessagePolicy,
                bootMessagePolicy,
            };
        }
    }
    catch (err) {
        throw err;
    }
}
exports.generateBaseMessagingPolicies = generateBaseMessagingPolicies;
/**
 * Generates and retrieves base parameters for a communication policy.
 *
 * @async
 * @function
 * @name generateBaseParameters
 * @param {CommunicationPolicy} communicationPolicy - The communication policy for which to generate base parameters.
 * @param {MongoPrismaTransaction} transaction - The database transaction object.
 * @returns {Promise<?Object>} - A promise that resolves to an object containing the generated base parameters, or `null` if any base parameter is not found.
 *
 * @throws {Error} If there is an error during the base parameter generation.
 *
 */
async function generateBaseParameters(communicationPolicy, transaction) {
    const promiseArray = [];
    promiseArray.push((0, services_1.srvcParameterReadFirst)({
        where: {
            name: "status",
            type: "BOOLEAN",
            vendorId: communicationPolicy.vendorId,
            itemTypeIds: { has: communicationPolicy.itemTypeId },
        },
    }, transaction));
    promiseArray.push((0, services_1.srvcParameterReadFirst)({ where: { name: "data", type: "JSON", vendorId: communicationPolicy.vendorId, itemTypeIds: { has: communicationPolicy.itemTypeId } } }, transaction));
    promiseArray.push((0, services_1.srvcParameterReadFirst)({
        where: {
            name: "otaActionIdRequest",
            type: "STRING",
            vendorId: communicationPolicy.vendorId,
            itemTypeIds: { has: communicationPolicy.itemTypeId },
        },
    }, transaction));
    promiseArray.push((0, services_1.srvcParameterReadFirst)({
        where: {
            name: "secret",
            type: "STRING",
            vendorId: communicationPolicy.vendorId,
            itemTypeIds: { has: communicationPolicy.itemTypeId },
        },
    }, transaction));
    let [statusParam, dataParam, otaRequestActionId, secret] = await Promise.all(promiseArray);
    if (!statusParam || !dataParam || !otaRequestActionId || !secret) {
        return null;
    }
    return { statusParam, otaRequestActionId, dataParam, secret };
}
exports.generateBaseParameters = generateBaseParameters;
function isValidTopicFormat(topic) {
    const protocols = Object.values(mongoClient_1.$Enums.ProtocolType);
    for (let protocol of protocols) {
        if (topic.startsWith(`${protocol.toLowerCase()}/device/@{deviceId}/`) ||
            topic.startsWith(`${protocol.toLowerCase()}/group/@{groupName}/`) ||
            topic.startsWith(`${protocol.toLowerCase()}/device/@{operation.removeQuotes(@{deviceId})}/`) ||
            topic.startsWith(`${protocol.toLowerCase()}/device/@{operation.removeQuotes(@{groupName})}/`)) {
            return false;
        }
    }
    return true;
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWNvbW11bmljYXRpb25Qb2xpY3kudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEseUVBQXVJO0FBQ3ZJLHFDQUE2STtBQUM3SSxrREF1QjZCO0FBRzdCLDhDQUEwQztBQUMxQyx1RUFBNEY7QUFDNUYsdUVBQW9FO0FBaUVwRTs7Ozs7Ozs7Ozs7R0FXRztBQUVJLEtBQUssVUFBVSwrQkFBK0IsQ0FBQyxJQUFtQyxFQUFFLGNBQXNCO0lBQ2hILElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLG9CQUFvQixFQUFFLElBQUksQ0FBQyxvQkFBb0I7WUFDL0MsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO1lBQzNCLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLE9BQU8sRUFBRSxJQUFJLENBQUMsT0FBTztZQUNyQixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO1lBQ2pDLGdCQUFnQixFQUFFLElBQUksQ0FBQyxnQkFBZ0I7WUFDdkMsb0JBQW9CLEVBQUUsSUFBSSxDQUFDLG9CQUFvQjtZQUMvQyxrQkFBa0IsRUFBRSxJQUFJLENBQUMsa0JBQWtCO1lBQzNDLDhCQUE4QixFQUFFLElBQUksQ0FBQyw4QkFBOEI7WUFDbkUsa0NBQWtDLEVBQUUsSUFBSSxDQUFDLGtDQUFrQztZQUMzRSxvQkFBb0IsRUFBRSxJQUFJLENBQUMsb0JBQW9CLElBQUksRUFBRTtZQUNyRCxPQUFPLEVBQUUsSUFBSSxDQUFDLE9BQU8sSUFBSSxPQUFPO1NBQ2hDLENBQUM7UUFDRixNQUFNLEVBQUUsbUJBQW1CLEVBQUUscUJBQXFCLEVBQUUsUUFBUSxFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUN4RixLQUFLLEVBQUUsV0FBVyxFQUFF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