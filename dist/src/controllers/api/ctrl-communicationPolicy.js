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
                    messageFormat: communicationPolicy.messageFormat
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
                if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === parameter))) {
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
                qos: messagingPolicy.QOS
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
                        if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === parameter))) {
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
                        qos: messagingPolicy.QOS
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
                if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === parameter))) {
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
                if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === parameter))) {
                    throw new errorHandler_1.ServerError("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                }
            }
        }
        else if (parameters.length > 0) {
            let dbParameters = (await (0, services_1.srvcParameterReadManyById)(messagingPolicy.parameterIds)).filter((e) => e);
            if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === parameter))) {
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
                qos: updatedMessagingPolicy?.QOS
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
            qos: deletedMessagingPolicy?.QOS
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWNvbW11bmljYXRpb25Qb2xpY3kudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEseUVBQXVJO0FBQ3ZJLHFDQUE2STtBQUM3SSxrREF1QjZCO0FBRzdCLDhDQUEwQztBQUMxQyx1RUFBNEY7QUFDNUYsdUVBQW9FO0FBaUVwRTs7Ozs7Ozs7Ozs7R0FXRztBQUVJLEtBQUssVUFBVSwrQkFBK0IsQ0FBQyxJQUFtQyxFQUFFLGNBQXNCO0lBQ2hILElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLG9CQUFvQixFQUFFLElBQUksQ0FBQyxvQkFBb0I7WUFDL0MsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO1lBQzNCLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLE9BQU8sRUFBRSxJQUFJLENBQUMsT0FBTztZQUNyQixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO1lBQ2pDLGdCQUFnQixFQUFFLElBQUksQ0FBQyxnQkFBZ0I7WUFDdkMsb0JBQW9CLEVBQUUsSUFBSSxDQUFDLG9CQUFvQjtZQUMvQyxrQkFBa0IsRUFBRSxJQUFJLENBQUMsa0JBQWtCO1lBQzNDLDhCQUE4QixFQUFFLElBQUksQ0FBQyw4QkFBOEI7WUFDbkUsa0NBQWtDLEVBQUUsSUFBSSxDQUFDLGtDQUFrQztZQUMzRSxvQkFBb0IsRUFBRSxJQUFJLENBQUMsb0JBQW9CLElBQUksRUFBRTtZQUNyRCxPQUFPLEVBQUUsSUFBSSxDQUFDLE9BQU8sSUFBSSxPQUFPO1NBQ2hDLENBQUM7UUFDRixNQUFNLEVBQUUsbUJBQW1CLEVBQUUscUJBQXFCLEVBQUUsUUFBUSxFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUN4RixLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsSUFBSSxxQkFBcUIsQ0FBQztZQUMxQixNQUFNLFFBQVEsR0FBRyxNQUFNLElBQUEsK0JBQW9CLEVBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxDQUFDO1lBQzdELElBQUksQ0FBQyxRQUFRLEVBQUUsQ0FBQztnQkFDZixNQUFNLElBQUksMEJBQVcsQ0FBQyxzREFBc0QsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7WUFDckgsQ0FBQztZQUVELElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTyxJQUFJLElBQUksQ0FBQyxPQUFPLEtBQUssT0FBTyxJQUFJLElBQUksQ0FBQyxPQUFPLEtBQUssUUFBUSxFQUFFLENBQUM7Z0JBQzVFLElBQUksQ0FBQyxJQUFJLENBQUMsZ0JBQWdCO29CQUN6QixNQUFNLElBQUksMEJBQVcsQ0FDcEIsOENBQThDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sR0FBRyxFQUN0Rix5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO2dCQUNILElBQUksQ0FBQyxJQUFJLENBQUMsb0JBQW9CO29CQUM3QixNQUFNLElBQUksMEJBQVcsQ0FDcEIsMkRBQTJELElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sR0FBRyxFQUNuRyx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1lBQ0osQ0FBQztZQUVELElBQUksSUFBSSxDQUFDLE9BQU8sS0FBSyxTQUFTLElBQUksSUFBSSxDQUFDLE9BQU8sS0FBSyxRQUFRLEVBQUUsQ0FBQztnQkFDN0QsSUFBSSxDQUFDLElBQUksQ0FBQyw4QkFBOEI7b0JBQ3ZDLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDhDQUE4QyxJQUFJLENBQUMsT0FBTyxHQUFHLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO2dCQUM1SCxJQUFJLENBQUMsSUFBSSxDQUFDLGtDQUFrQztvQkFDM0MsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLDJEQUEyRCxJQUFJLENBQUMsT0FBTyxHQUFHLEVBQzFFLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7WUFDSixDQUFDO1lBRUQsSUFBSSxJQUFJLENBQUMsUUFBUSxLQUFLLE1BQU0sRUFBRSxDQUFDO2dCQUM5QixJQUFJLENBQUMsZ0JBQWdCLEdBQUcsWUFBWSxDQUFDO2dCQUNyQyxJQUFJLENBQUMsb0JBQW9CLEdBQUcsWUFBWSxDQUFDO1lBQzFDLENBQUM7aUJBQU0sSUFDTixDQUFDLElBQUksQ0FBQyxvQkFBb0IsSUFBSSxDQUFDLElBQUksQ0FBQyxvQkFBb0IsQ0FBQyxLQUFLLENBQUMsa0JBQWtCLENBQUMsQ0FBQztnQkFDbkYsQ0FBQyxJQUFJLENBQUMsa0NBQWtDLElBQUksQ0FBQyxJQUFJLENBQUMsa0NBQWtDLENBQUMsS0FBSyxDQUFDLGtCQUFrQixDQUFDLENBQUMsRUFDOUcsQ0FBQztnQkFDRixNQUFNLElBQUksMEJBQVcsQ0FDcEIsc0VBQXNFLEVBQ3RFLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7WUFDSCxDQUFDO1lBRUQsTUFBTSxtQkFBbUIsR0FBRyxNQUFNLElBQUEsd0NBQTZCLEVBQzlELEVBQUUsSUFBSSxFQUFFLEVBQUUsR0FBRyxJQUFJLEVBQUUsY0FBYyxFQUFFLGNBQWMsRUFBRSxRQUFRLEVBQUUsUUFBUSxDQUFDLFFBQVEsRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFDaEcsV0FBVyxDQUNYLENBQUM7WUFFRixJQUFJLG1CQUFtQixDQUFDLG9CQUFvQixFQUFFLENBQUM7Z0JBQzlDLHFCQUFxQixHQUFHLE1BQU0sNkJBQTZCLENBQUMsbUJBQW1CLEVBQUUsV0FBVyxDQUFDLENBQUM7WUFDL0YsQ0FBQztZQUNELElBQUksMEJBQTBCLEdBQUcsTUFBTSxJQUFBLDBDQUErQixFQUFDLG1CQUFtQixDQUFDLEVBQUUsRUFBRSxXQUFXLENBQUMsQ0FBQztZQUM1RywyQkFBWSxDQUFDLElBQUksQ0FBQywrQ0FBK0MsR0FBRyxtQkFBbUIsQ0FBQyxFQUFFLEVBQUU7Z0JBQzNGLFVBQVUsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO2dCQUNsQyxZQUFZLEVBQUUsbUJBQW1CLENBQUMsSUFBSTtnQkFDdEMsWUFBWSxFQUFFLHNCQUFzQjtnQkFDcEMsU0FBUyxFQUFFLFFBQVE7Z0JBQ25CLEdBQUcsRUFBRTtvQkFDSixjQUFjLEVBQUUsbUJBQW1CLENBQUMsY0FBYztvQkFDbEQsUUFBUSxFQUFFLG1CQUFtQixDQUFDLFFBQVE7b0JBQ3RDLFVBQVUsRUFBRSxtQkFBbUIsQ0FBQyxVQUFVO29CQUMxQyxRQUFRLEVBQUUsbUJBQW1CLENBQUMsUUFBUTtvQkFDdEMsT0FBTyxFQUFFLG1CQUFtQixDQUFDLE9BQU87b0JBQ3BDLGFBQWEsRUFBRSxtQkFBbUIsQ0FBQyxhQUFhO2lCQUNoRDthQUNELENBQUMsQ0FBQztZQUNILE9BQU87Z0JBQ04sbUJBQW1CLEVBQUUsMEJBQTBCO2dCQUMvQyxxQkFBcUI7Z0JBQ3JCLFFBQVE7YUFDUixDQUFDO1FBQ0gsQ0FBQyxFQUNEO1lBQ0MsT0FBTyxFQUFFLElBQUk7WUFDYixPQUFPLEVBQUUsS0FBSztTQUNkLENBQ0QsQ0FBQztRQUNGLElBQUEsdUNBQTRCLEVBQUMsRUFBRSxtQkFBbUIsRUFBRSxtQkFBbUIsRUFBRSxxQkFBcUIsRUFBRSxxQkFBcUIsRUFBRSxFQUFFLFFBQVEsQ0FBQyxDQUFDO1FBRW5JLE9BQU8sRUFBRSxtQkFBbUIsRUFBRSxxQkFBcUIsRUFBRSxRQUFRLEVBQUUsQ0FBQztJQUNqRSxDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUFyR0QsMEVBcUdDO0FBRUQ7Ozs7Ozs7Ozs7O0dBV0c7QUFFSSxLQUFLLFVBQVUsbUNBQW1DLENBQUMsSUFBcUMsRUFBRSxjQUFzQjtJQUN0SCxJQUFJLENBQUM7UUFDSixJQUFJLHFCQUFxQixHQUFVLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDMUQsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLElBQUksSUFBSSxHQUFHLE1BQU0sT0FBTyxDQUFDLFVBQVUsQ0FDbEMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsQ0FBTSxFQUFFLEVBQUU7Z0JBQ3pCLENBQUMsR0FBRztvQkFDSCxvQkFBb0IsRUFBRSxDQUFDLENBQUMsb0JBQW9CO29CQUM1QyxVQUFVLEVBQUUsQ0FBQyxDQUFDLFVBQVU7b0JBQ3hCLElBQUksRUFBRSxDQUFDLENBQUMsSUFBSTtvQkFDWixRQUFRLEVBQUUsQ0FBQyxDQUFDLFFBQVE7b0JBQ3BCLE9BQU8sRUFBRSxDQUFDLENBQUMsT0FBTztvQkFDbEIsYUFBYSxFQUFFLENBQUMsQ0FBQyxhQUFhO29CQUM5QixnQkFBZ0IsRUFBRSxDQUFDLENBQUMsZ0JBQWdCO29CQUNwQyxvQkFBb0IsRUFBRSxDQUFDLENBQUMsb0JBQW9CO29CQUM1QyxrQkFBa0IsRUFBRSxDQUFDLENBQUMsa0JBQWtCO29CQUN4Qyw4QkFBOEIsRUFBRSxDQUFDLENBQUMsOEJBQThCO29CQUNoRSxrQ0FBa0MsRUFBRSxDQUFDLENBQUMsa0NBQWtDO29CQUN4RSxvQkFBb0IsRUFBRSxDQUFDLENBQUMsb0JBQW9CO29CQUM1QyxPQUFPLEVBQUUsQ0FBQyxDQUFDLE9BQU87aUJBQ2xCLENBQUM7Z0JBQ0YsTUFBTSxRQUFRLEdBQUcsTUFBTSxJQUFBLCtCQUFvQixFQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQztnQkFDMUQsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDO29CQUNmLE1BQU0sSUFBSSwwQkFBVyxDQUFDLHNEQUFzRCxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztnQkFDckgsQ0FBQztnQkFFRCxJQUFJLENBQUMsQ0FBQyxDQUFDLE9BQU8sSUFBSSxDQUFDLENBQUMsT0FBTyxLQUFLLE9BQU8sSUFBSSxDQUFDLENBQUMsT0FBTyxLQUFLLFFBQVEsRUFBRSxDQUFDO29CQUNuRSxJQUFJLENBQUMsQ0FBQyxDQUFDLGdCQUFnQjt3QkFDdEIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLDhDQUE4QyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLEdBQUcsRUFDaEYseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztvQkFDSCxJQUFJLENBQUMsQ0FBQyxDQUFDLG9CQUFvQjt3QkFDMUIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLDJEQUEyRCxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLEdBQUcsRUFDN0YseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztnQkFDSixDQUFDO2dCQUVELElBQUksQ0FBQyxDQUFDLE9BQU8sS0FBSyxTQUFTLElBQUksQ0FBQyxDQUFDLE9BQU8sS0FBSyxRQUFRLEVBQUUsQ0FBQztvQkFDdkQsSUFBSSxDQUFDLENBQUMsQ0FBQyw4QkFBOEI7d0JBQ3BDLE1BQU0sSUFBSSwwQkFBVyxDQUNwQiw4Q0FBOEMsQ0FBQyxDQUFDLE9BQU8sR0FBRyxFQUMxRCx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO29CQUNILElBQUksQ0FBQyxDQUFDLENBQUMsa0NBQWtDO3dCQUN4QyxNQUFNLElBQUksMEJBQVcsQ0FDcEIsMkRBQTJELENBQUMsQ0FBQyxPQUFPLEdBQUcsRUFDdkUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztnQkFDSixDQUFDO2dCQUVELElBQUksQ0FBQyxDQUFDLFFBQVEsS0FBSyxNQUFNLEVBQUUsQ0FBQztvQkFDM0IsQ0FBQyxDQUFDLGdCQUFnQixHQUFHLFlBQVksQ0FBQztvQkFDbEMsQ0FBQyxDQUFDLG9CQUFvQixHQUFHLFlBQVksQ0FBQztnQkFDdkMsQ0FBQztxQkFBTSxJQUNOLENBQUMsQ0FBQyxDQUFDLG9CQUFvQixJQUFJLENBQUMsQ0FBQyxDQUFDLG9CQUFvQixDQUFDLEtBQUssQ0FBQyxrQkFBa0IsQ0FBQyxDQUFDO29CQUM3RSxDQUFDLENBQUMsQ0FBQyxrQ0FBa0MsSUFBSSxDQUFDLENBQUMsQ0FBQyxrQ0FBa0MsQ0FBQyxLQUFLLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxFQUN4RyxDQUFDO29CQUNGLE1BQU0sSUFBSSwwQkFBVyxDQUNwQixzRUFBc0UsRUFDdEUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztnQkFDSCxDQUFDO2dCQUVELE1BQU0sbUJBQW1CLEdBQUcsTUFBTSxJQUFBLHdDQUE2QixFQUM5RCxFQUFFLElBQUksRUFBRSxFQUFFLEdBQUcsQ0FBQyxFQUFFLFFBQVEsRUFBRSxRQUFRLENBQUMsUUFBUSxFQUFFLGNBQWMsRUFBRSxjQUFjLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQzdGLFdBQVcsQ0FDWCxDQUFDO2dCQUNGLElBQUkscUJBQXFCLENBQUM7Z0JBQzFCLElBQUksbUJBQW1CLENBQUMsb0JBQW9CLEVBQUUsQ0FBQztvQkFDOUMscUJBQXFCLEdBQUcsTUFBTSw2QkFBNkIsQ0FBQyxtQkFBbUIsRUFBRSxXQUFXLENBQUMsQ0FBQztnQkFDL0YsQ0FBQztnQkFDRCxJQUFJLDBCQUEwQixHQUFHLE1BQU0sSUFBQSwwQ0FBK0IsRUFBQyxtQkFBbUIsQ0FBQyxFQUFFLEVBQUUsV0FBVyxDQUFDLENBQUM7Z0JBQzVHLDJCQUFZLENBQUMsSUFBSSxDQUFDLCtDQUErQyxHQUFHLG1CQUFtQixDQUFDLEVBQUUsRUFBRTtvQkFDM0YsVUFBVSxFQUFFLG1CQUFtQixDQUFDLEVBQUU7b0JBQ2xDLFlBQVksRUFBRSxtQkFBbUIsQ0FBQyxJQUFJO29CQUN0QyxZQUFZLEVBQUUsc0JBQXNCO29CQUNwQyxTQUFTLEVBQUUsUUFBUTtvQkFDbkIsR0FBRyxFQUFFO3dCQUNKLGNBQWMsRUFBRSxtQkFBbUIsQ0FBQyxjQUFjO3dCQUNsRCxRQUFRLEVBQUUsbUJBQW1CLENBQUMsUUFBUTt3QkFDdEMsVUFBVSxFQUFFLG1CQUFtQixDQUFDLFVBQVU7d0JBQzFDLFFBQVEsRUFBRSxtQkFBbUIsQ0FBQyxRQUFRO3dCQUN0QyxPQUFPLEVBQUUsbUJBQW1CLENBQUMsT0FBTzt3QkFDcEMsYUFBYSxFQUFFLG1CQUFtQixDQUFDLGFBQWE7cUJBQ2hEO2lCQUNELENBQUMsQ0FBQztnQkFDSCxPQUFPO29CQUNOLG1CQUFtQixFQUFFLDBCQUEwQjtvQkFDL0MscUJBQXFCO29CQUNyQixRQUFRO2lCQUNSLENBQUM7WUFDSCxDQUFDLENBQUMsQ0FDRixDQUFDO1lBQ0YsT0FBTyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsUUFBUSxFQUFFLEVBQUU7Z0JBQzVCLElBQUksUUFBUSxDQUFDLE1BQU0sS0FBSyxVQUFVLElBQUksUUFBUSxDQUFDLE1BQU0sRUFBRSxDQUFDO29CQUN2RCxRQUFRLENBQUMsTUFBTSxHQUFHLEVBQUUsT0FBTyxFQUFFLFFBQVEsQ0FBQyxNQUFNLENBQUMsT0FBTyxFQUFFLEtBQUssRUFBRSxRQUFRLENBQUMsTUFBTSxDQUFDLEtBQUssRUFBRSxDQUFDO2dCQUN0RixDQUFDO2dCQUNELE9BQU8sUUFBUSxDQUFDO1lBQ2pCLENBQUMsQ0FBQyxDQUFDO1FBQ0osQ0FBQyxFQUNELEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFLENBQ2pDLENBQUM7UUFFRixJQUFJLDRCQUE0QixHQUFVLEVBQUUsQ0FBQztRQUU3QyxxQkFBcUIsQ0FBQyxHQUFHLENBQUMsQ0FBQyxtQkFBd0IsRUFBRSxFQUFFO1lBQ3RELElBQUksbUJBQW1CLENBQUMsTUFBTSxLQUFLLFdBQVcsRUFBRSxDQUFDO2dCQUNoRCxJQUFBLHVDQUE0QixFQUMzQjtvQkFDQyxtQkFBbUIsRUFBRSxtQkFBbUIsQ0FBQyxLQUFLLENBQUMsbUJBQW1CO29CQUNsRSxxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxLQUFLLENBQUMscUJBQXFCO2lCQUN0RSxFQUNELGFBQWEsQ0FDYixDQUFDO2dCQUNGLDRCQUE0QixDQUFDLElBQUksQ0FBQyxFQUFFLE1BQU0sRUFBRSxXQUFXLEVBQUUsS0FBSyxFQUFFLG1CQUFtQixDQUFDLEtBQUssQ0FBQyxtQkFBbUIsRUFBRSxDQUFDLENBQUM7WUFDbEgsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLDRCQUE0QixDQUFDLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDO1lBQ3hELENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztRQUNILE9BQU8sNEJBQTRCLENBQUM7SUFDckMsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBN0hELGtGQTZIQztBQUVEOzs7Ozs7Ozs7Ozs7R0FZRztBQUVJLEtBQUssVUFBVSwrQkFBK0IsQ0FDcEQsbUJBQW1GLEVBQ25GLElBQW1DO0lBRW5DLElBQUksR0FBRztRQUNOLG9CQUFvQixFQUFFLElBQUksQ0FBQyxvQkFBb0I7UUFDL0MsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO1FBQzNCLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtRQUNmLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtRQUN2QixPQUFPLEVBQUUsSUFBSSxDQUFDLE9BQU87UUFDckIsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO1FBQ2pDLG9CQUFvQixFQUFFLElBQUksQ0FBQyxvQkFBb0I7UUFDL0MsZ0JBQWdCLEVBQUUsSUFBSSxDQUFDLGdCQUFnQjtRQUN2QyxrQkFBa0IsRUFBRSxJQUFJLENBQUMsa0JBQWtCO1FBQzNDLDhCQUE4QixFQUFFLElBQUksQ0FBQyw4QkFBOEI7UUFDbkUsa0NBQWtDLEVBQUUsSUFBSSxDQUFDLGtDQUFrQztRQUMzRSxvQkFBb0IsRUFBRSxJQUFJLENBQUMsb0JBQW9CO1FBQy9DLE9BQU8sRUFBRSxJQUFJLENBQUMsT0FBTztLQUNyQixDQUFDO0lBRUYsSUFBSSxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDckIsTUFBTSxRQUFRLEdBQUcsTUFBTSxJQUFBLCtCQUFvQixFQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsQ0FBQztRQUM3RCxJQUFJLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDZixNQUFNLElBQUksMEJBQVcsQ0FBQyxzREFBc0QsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDckgsQ0FBQztRQUVELElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTyxJQUFJLElBQUksQ0FBQyxPQUFPLEtBQUssT0FBTyxJQUFJLElBQUksQ0FBQyxPQUFPLEtBQUssUUFBUSxFQUFFLENBQUM7WUFDNUUsSUFBSSxDQUFDLElBQUksQ0FBQyxnQkFBZ0I7Z0JBQ3pCLE1BQU0sSUFBSSwwQkFBVyxDQUNwQiw4Q0FBOEMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxHQUFHLEVBQ3RGLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7WUFDSCxJQUFJLENBQUMsSUFBSSxDQUFDLG9CQUFvQjtnQkFDN0IsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLDJEQUEyRCxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLEdBQUcsRUFDbkcseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztRQUNKLENBQUM7UUFFRCxJQUFJLElBQUksQ0FBQyxPQUFPLEtBQUssU0FBUyxJQUFJLElBQUksQ0FBQyxPQUFPLEtBQUssUUFBUSxFQUFFLENBQUM7WUFDN0QsSUFBSSxDQUFDLElBQUksQ0FBQyw4QkFBOEI7Z0JBQ3ZDLE1BQU0sSUFBSSwwQkFBVyxDQUFDLDhDQUE4QyxJQUFJLENBQUMsT0FBTyxHQUFHLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO1lBQzVILElBQUksQ0FBQyxJQUFJLENBQUMsa0NBQWtDO2dCQUMzQyxNQUFNLElBQUksMEJBQVcsQ0FDcEIsMkRBQTJELElBQUksQ0FBQyxPQUFPLEdBQUcsRUFDMUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztRQUNKLENBQUM7UUFFRCxJQUFJLG1CQUFtQixFQUFFLENBQUM7WUFDekIsVUFBVTtZQUNWLElBQUksQ0FBQyxnQkFBZ0IsR0FBRyxZQUFZLENBQUM7WUFDckMsSUFBSSxDQUFDLG9CQUFvQixHQUFHLFlBQVksQ0FBQztRQUMxQyxDQUFDO2FBQU0sSUFDTixDQUFDLElBQUksQ0FBQyxvQkFBb0IsSUFBSSxDQUFDLElBQUksQ0FBQyxvQkFBb0IsQ0FBQyxLQUFLLENBQUMsa0JBQWtCLENBQUMsQ0FBQztZQUNuRixDQUFDLElBQUksQ0FBQyxrQ0FBa0MsSUFBSSxDQUFDLElBQUksQ0FBQyxrQ0FBa0MsQ0FBQyxLQUFLLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxFQUM5RyxDQUFDO1lBQ0YsTUFBTSxJQUFJLDBCQUFXLENBQUMsc0VBQXNFLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO1FBQ3JJLENBQUM7UUFFRCxpR0FBaUc7UUFDakcsSUFBSSwrQkFBK0IsR0FBYSxFQUFFLENBQUM7UUFDbkQsSUFBSSxtQkFBbUIsRUFBRSxRQUFRLEVBQUUsQ0FBQztZQUNuQyxtQkFBbUIsRUFBRSxRQUFRLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7Z0JBQ2hELElBQUksQ0FBQyxDQUFDLFlBQVksRUFBRSxDQUFDO29CQUNwQiwrQkFBK0IsR0FBRyxDQUFDLEdBQUcsK0JBQStCLEVBQUUsR0FBRyxDQUFDLENBQUMsWUFBWSxDQUFDLENBQUM7Z0JBQzNGLENBQUM7WUFDRixDQUFDLENBQUMsQ0FBQztRQUNKLENBQUM7UUFDRCwrQkFBK0IsR0FBRyxDQUFDLEdBQUcsSUFBSSxHQUFHLENBQUMsK0JBQStCLENBQUMsQ0FBQyxDQUFDO1FBQ2hGLE1BQU0sb0JBQW9CLEdBQUcsS0FBSyxFQUFFLGNBQXdCLEVBQUUsYUFBdUIsRUFBRSxFQUFFO1lBQ3hGLElBQUksaUJBQWlCLEdBQWdCLEVBQUUsQ0FBQztZQUN4QyxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsYUFBYSxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRSxDQUFDO2dCQUMvQyxJQUFJLENBQUMsY0FBYyxDQUFDLFFBQVEsQ0FBQyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUNoRCxJQUFJLFNBQVMsR0FBRyxNQUFNLElBQUEsZ0NBQXFCLEVBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7b0JBQzlELElBQUksU0FBUzt3QkFBRSxpQkFBaUIsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUM7Z0JBQ2xELENBQUM7WUFDRixDQUFDO1lBQ0QsT0FBTyxpQkFBaUIsQ0FBQztRQUMxQixDQUFDLENBQUM7UUFDRixJQUFJLGlCQUFpQixHQUFnQixNQUFNLG9CQUFvQixDQUFDLFFBQVEsQ0FBQyxZQUFZLEVBQUUsK0JBQStCLENBQUMsQ0FBQztRQUN4SCxJQUFJLGlCQUFpQixDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztZQUNsQyxJQUFJLGlCQUFpQixHQUFHLGlCQUFpQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsSUFBSSxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO1lBQ2pGLE1BQU0sSUFBSSwwQkFBVyxDQUNwQix5RkFBeUYsaUJBQWlCLEVBQUUsRUFDNUcseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztRQUNILENBQUM7SUFDRixDQUFDO0lBQ0QsTUFBTSwwQkFBMEIsR0FBRyxNQUFNLElBQUEsd0NBQTZCLEVBQUM7UUFDdEUsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLG1CQUFtQixDQUFDLEVBQUUsRUFBRTtRQUNyQyxJQUFJLEVBQUUsRUFBRSxHQUFHLElBQUksRUFBRTtLQUNqQixDQUFDLENBQUM7SUFDSCwyQkFBWSxDQUFDLElBQUksQ0FBQyw2Q0FBNkMsR0FBRywwQkFBMEIsQ0FBQyxFQUFFLEVBQUU7UUFDaEcsVUFBVSxFQUFFLDBCQUEwQixDQUFDLEVBQUU7UUFDekMsWUFBWSxFQUFFLDBCQUEwQixDQUFDLElBQUk7UUFDN0MsWUFBWSxFQUFFLHNCQUFzQjtRQUNwQyxTQUFTLEVBQUUsUUFBUTtRQUNuQixHQUFHLEVBQUU7WUFDSixjQUFjLEVBQUUsMEJBQTBCLENBQUMsY0FBYztZQUN6RCxRQUFRLEVBQUUsMEJBQTBCLENBQUMsUUFBUTtZQUM3QyxVQUFVLEVBQUUsMEJBQTBCLENBQUMsVUFBVTtZQUNqRCxRQUFRLEVBQUUsMEJBQTBCLENBQUMsUUFBUTtZQUM3QyxPQUFPLEVBQUUsMEJBQTBCLENBQUMsT0FBTztZQUMzQyxhQUFhLEVBQUUsMEJBQTBCLENBQUMsYUFBYTtTQUN2RDtLQUNELENBQUMsQ0FBQztJQUNILE9BQU8sMEJBQTBCLENBQUM7QUFDbkMsQ0FBQztBQTVHRCwwRUE0R0M7QUFFRDs7Ozs7Ozs7Ozs7O0dBWUc7QUFFSSxLQUFLLFVBQVUsMkJBQTJCLENBQ2hELG1CQUFtRixFQUNuRixJQUE0SCxFQUM1SCxXQUFvQztJQUVwQyxJQUFJLEdBQUc7UUFDTixLQUFLLEVBQUUsSUFBSSxDQUFDLEtBQUs7UUFDakIsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO1FBQ2pDLG1CQUFtQixFQUFFLElBQUksQ0FBQyxtQkFBbUI7UUFDN0MsWUFBWSxFQUFFLElBQUksQ0FBQyxZQUFZO1FBQy9CLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7UUFDakQsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO1FBQ2pDLGlCQUFpQixFQUFFLElBQUksQ0FBQyxpQkFBaUI7UUFDekMsR0FBRyxFQUFFLElBQUksQ0FBQyxHQUFHO1FBQ2IsTUFBTSxFQUFFLElBQUksQ0FBQyxNQUFNO1FBQ25CLGFBQWEsRUFBRSxJQUFJLENBQUMsYUFBYTtRQUNqQyxlQUFlLEVBQUUsSUFBSSxDQUFDLGVBQWU7UUFDckMsU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTO1FBQ3pCLGVBQWUsRUFBRSxJQUFJLENBQUMsZUFBZTtRQUNyQyxXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7UUFDN0IsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1FBQzdCLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtRQUMzQixtQkFBbUIsRUFBRSxJQUFJLENBQUMsbUJBQW1CO1FBQzdDLHVCQUF1QixFQUFFLElBQUksQ0FBQyx1QkFBdUI7UUFDckQsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO0tBQzdCLENBQUM7SUFDRixJQUFJLGdCQUFnQixHQUFHLEVBQUUsQ0FBQztJQUMxQixJQUFJLG9CQUFvQixHQUFHLEVBQUUsQ0FBQztJQUM5QixJQUFJLFFBQVEsR0FBRyxtQkFBbUIsRUFBRSxRQUFRLENBQUMsV0FBVyxFQUFFLENBQUM7SUFDM0QsSUFBSSxDQUFDO1FBQ0osSUFBSSxrQkFBa0IsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQztZQUNwQyxJQUFJLENBQUMsS0FBSyxHQUFHLEdBQUcsUUFBUSxpREFBaUQsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDO1FBQ3hGLENBQUM7UUFDRCxJQUNDLG1CQUFtQixDQUFDLFFBQVE7WUFDNUIsbUJBQW1CLENBQUMsUUFBUSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO2dCQUM5QyxPQUFPLENBQUMsQ0FBQyxLQUFLLEtBQUssSUFBSSxDQUFDLEtBQUssQ0FBQztZQUMvQixDQUFDLENBQUMsQ0FBQyxNQUFNLEdBQUcsQ0FBQztZQUViLE1BQU0sSUFBSSwwQkFBVyxDQUFDLHlFQUF5RSxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztRQUN4SSxJQUFJLGtCQUFrQixHQUFHLG1CQUFtQixDQUFDLFFBQVEsRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQztRQUNoRixJQUNDLENBQUMsSUFBSSxDQUFDLFVBQVUsS0FBSyxNQUFNLElBQUksa0JBQWtCLEVBQUUsUUFBUSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1lBQ3BFLENBQUMsSUFBSSxDQUFDLFVBQVUsS0FBSyxNQUFNLElBQUksa0JBQWtCLEVBQUUsUUFBUSxDQUFDLE1BQU0sQ0FBQyxDQUFDLEVBQ25FLENBQUM7WUFDRixNQUFNLElBQUksMEJBQVcsQ0FBQyxvRUFBb0UsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDbkksQ0FBQztRQUNELElBQUksVUFBVSxHQUFhLEVBQUUsQ0FBQztRQUU5QixJQUNDLElBQUksQ0FBQyxhQUFhO1lBQ2xCLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxPQUFPLElBQUksbUJBQW1CLENBQUMsT0FBTyxLQUFLLFFBQVEsQ0FBQztnQkFDdEYsbUJBQW1CLENBQUMsZ0JBQWdCLEtBQUssWUFBWSxDQUFDO2dCQUN0RCxDQUFDLENBQUMsbUJBQW1CLENBQUMsT0FBTyxLQUFLLFNBQVMsSUFBSSxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxDQUFDO29CQUN2RixtQkFBbUIsQ0FBQyw4QkFBOEIsS0FBSyxZQUFZLENBQUMsQ0FBQyxFQUN0RSxDQUFDO1lBQ0YsZ0JBQWdCO2dCQUNmLG1CQUFtQixDQUFDLGdCQUFnQjtvQkFDcEMsQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssT0FBTyxJQUFJLENBQUMsbUJBQW1CLENBQUMsT0FBTyxLQUFLLFFBQVEsSUFBSSxJQUFJLEVBQUUsYUFBYSxDQUFDLENBQUM7b0JBQzdHLENBQUMsQ0FBQyxtQkFBbUIsQ0FBQyxnQkFBZ0I7b0JBQ3RDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDUCxnQkFBZ0I7Z0JBQ2YsbUJBQW1CLENBQUMsOEJBQThCO29CQUNsRCxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxTQUFTLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxJQUFJLENBQUMsSUFBSSxFQUFFLGFBQWEsQ0FBQyxDQUFDO29CQUNoSCxDQUFDLENBQUMsbUJBQW1CLENBQUMsOEJBQThCO29CQUNwRCxDQUFDLENBQUMsZ0JBQWdCLENBQUM7WUFDckIsSUFBSSwyQkFBMkIsR0FBRyxnQkFBZ0IsQ0FBQyxPQUFPLENBQUMsb0JBQVcsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDO1lBQ2pHLFVBQVUsR0FBRyxDQUFDLEdBQUcsVUFBVSxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLEtBQUssQ0FBQyxtQkFBVSxDQUFDLEVBQUUsR0FBRyxDQUFDLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDLENBQUMsQ0FBQztZQUNsSCxJQUFJLE1BQU0sR0FBRyxJQUFJLENBQUMsYUFBYSxDQUFDO1lBQ2hDLElBQUksT0FBTyxHQUFHLElBQUEsNkJBQW9CLEVBQUMsTUFBTSxDQUFDLENBQUM7WUFFM0MsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxNQUFNLEVBQUUsRUFBRSxDQUFDLEVBQUUsQ0FBQztnQkFDekMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLENBQUMsTUFBTSxLQUFLLENBQUMsSUFBSSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDLE1BQU0sS0FBSyxDQUFDLENBQUMsSUFBSSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLE1BQU0sSUFBSSxDQUFDLEVBQUUsQ0FBQztvQkFDdkgsSUFBSSxNQUFNLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQztvQkFDdEIsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7d0JBQzdDLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDOzRCQUN4QyxPQUFPLENBQUMsQ0FBQyxDQUFDLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsTUFBTSxDQUFDLENBQUM7d0JBQ3JELENBQUM7b0JBQ0YsQ0FBQztvQkFDRCxPQUFPLE1BQU0sQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQzt3QkFDcEMsTUFBTSxHQUFHLE1BQU0sQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLE1BQU0sQ0FBQyxDQUFDO29CQUM3QyxDQUFDO2dCQUNGLENBQUM7WUFDRixDQUFDO1lBQ0QsTUFBTSxHQUFHLE1BQU0sQ0FBQyxPQUFPLENBQUMsU0FBUyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQ3ZDLElBQUksTUFBTSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUM7WUFDaEMsSUFBSSxnQkFBZ0IsR0FBd0IsRUFBRSxDQUFDO1lBQy9DLElBQUksMkJBQTJCLENBQUMsUUFBUSxDQUFDLGlCQUFpQixDQUFDLEVBQUUsQ0FBQztnQkFDN0QsZ0JBQWdCLEdBQUcsSUFBQSwrQkFBc0IsRUFBQywyQkFBMkIsRUFBRSxNQUFNLEVBQUUsbUJBQW1CLENBQUMsYUFBYSxJQUFJLE1BQU0sQ0FBQyxDQUFDO1lBQzdILENBQUM7aUJBQU0sQ0FBQztnQkFDUCxnQkFBZ0IsR0FBRyxJQUFBLHNDQUE2QixFQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsMkJBQTJCLENBQUMsRUFBRSxNQUFNLEVBQUUsb0JBQVcsRUFBRSxvQkFBVyxDQUFDLENBQUM7WUFDN0gsQ0FBQztZQUNELEtBQUssSUFBSSxHQUFHLElBQUksZ0JBQWdCLEVBQUUsQ0FBQztnQkFDbEMsSUFBSSxDQUFDLGdCQUFnQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxJQUFJLGdCQUFnQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDO29CQUNqRSxNQUFNLElBQUksMEJBQVcsQ0FBQyx5Q0FBeUMsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7Z0JBQ3hHLENBQUM7WUFDRixDQUFDO1FBQ0YsQ0FBQztRQUVELElBQ0MsSUFBSSxDQUFDLGlCQUFpQjtZQUN0QixDQUFDLENBQUMsQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssT0FBTyxJQUFJLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxRQUFRLENBQUM7Z0JBQ3RGLG1CQUFtQixDQUFDLG9CQUFvQixLQUFLLFlBQVksQ0FBQztnQkFDMUQsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxTQUFTLElBQUksbUJBQW1CLENBQUMsT0FBTyxLQUFLLFFBQVEsQ0FBQztvQkFDdkYsbUJBQW1CLENBQUMsa0NBQWtDLEtBQUssWUFBWSxDQUFDLENBQUMsRUFDMUUsQ0FBQztZQUNGLG9CQUFvQjtnQkFDbkIsbUJBQW1CLENBQUMsb0JBQW9CO29CQUN4QyxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxPQUFPLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxJQUFJLElBQUksRUFBRSxhQUFhLENBQUMsQ0FBQztvQkFDN0csQ0FBQyxDQUFDLG1CQUFtQixDQUFDLG9CQUFvQjtvQkFDMUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUNQLG9CQUFvQjtnQkFDbkIsbUJBQW1CLENBQUMsa0NBQWtDO29CQUN0RCxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxTQUFTLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxJQUFJLENBQUMsSUFBSSxFQUFFLGFBQWEsQ0FBQyxDQUFDO29CQUNoSCxDQUFDLENBQUMsbUJBQW1CLENBQUMsa0NBQWtDO29CQUN4RCxDQUFDLENBQUMsb0JBQW9CLENBQUM7WUFDekIsSUFBSSwyQkFBMkIsR0FBRyxvQkFBb0IsQ0FBQyxPQUFPLENBQUMsb0JBQVcsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDO1lBQ3JHLFVBQVUsR0FBRyxDQUFDLEdBQUcsVUFBVSxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsS0FBSyxDQUFDLG1CQUFVLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ3RILElBQUksTUFBTSxHQUFHLElBQUksQ0FBQyxpQkFBaUIsQ0FBQztZQUNwQyxJQUFJLE9BQU8sR0FBRyxJQUFBLDZCQUFvQixFQUFDLE1BQU0sQ0FBQyxDQUFDO1lBRTNDLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQ3pDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDLE1BQU0sS0FBSyxDQUFDLElBQUksT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsQ0FBQyxNQUFNLEtBQUssQ0FBQyxDQUFDLElBQUksT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxNQUFNLElBQUksQ0FBQyxFQUFFLENBQUM7b0JBQ3ZILElBQUksTUFBTSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUM7b0JBQ3RCLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO3dCQUM3QyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQzs0QkFDeEMsT0FBTyxDQUFDLENBQUMsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLE1BQU0sQ0FBQyxDQUFDO3dCQUNyRCxDQUFDO29CQUNGLENBQUM7b0JBQ0QsT0FBTyxNQUFNLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7d0JBQ3BDLE1BQU0sR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBRSxNQUFNLENBQUMsQ0FBQztvQkFDN0MsQ0FBQztnQkFDRixDQUFDO1lBQ0YsQ0FBQztZQUNELE1BQU0sR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLFNBQVMsRUFBRSxFQUFFLENBQUMsQ0FBQztZQUN2QyxJQUFJLE1BQU0sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDO1lBQ2hDLElBQUksZ0JBQWdCLEdBQXdCLEVBQUUsQ0FBQztZQUMvQyxJQUFJLDJCQUEyQixDQUFDLFFBQVEsQ0FBQyxpQkFBaUIsQ0FBQyxFQUFFLENBQUM7Z0JBQzdELGdCQUFnQixHQUFHLElBQUEsK0JBQXNCLEVBQUMsMkJBQTJCLEVBQUUsTUFBTSxFQUFFLG1CQUFtQixDQUFDLGFBQWEsSUFBSSxNQUFNLENBQUMsQ0FBQztZQUM3SCxDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsZ0JBQWdCLEdBQUcsSUFBQSxzQ0FBNkIsRUFBQyxJQUFJLENBQUMsS0FBSyxDQUFDLDJCQUEyQixDQUFDLEVBQUUsTUFBTSxFQUFFLG9CQUFXLEVBQUUsb0JBQVcsQ0FBQyxDQUFDO1lBQzdILENBQUM7WUFDRCxLQUFLLElBQUksR0FBRyxJQUFJLGdCQUFnQixFQUFFLENBQUM7Z0JBQ2xDLElBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxnQkFBZ0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQztvQkFDakUsTUFBTSxJQUFJLDBCQUFXLENBQUMseUNBQXlDLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO2dCQUN4RyxDQUFDO1lBQ0YsQ0FBQztRQUNGLENBQUM7UUFFRCxVQUFVLEdBQUcsQ0FBQyxHQUFHLElBQUksR0FBRyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUM7UUFDdEMsSUFBSSxJQUFJLENBQUMsWUFBWSxFQUFFLENBQUM7WUFDdkIsTUFBTSxRQUFRLEdBQUcsTUFBTSxJQUFBLCtCQUFvQixFQUFDLG1CQUFtQixDQUFDLFVBQVUsQ0FBQyxDQUFDO1lBQzVFLElBQUksQ0FBQyxRQUFRO2dCQUNaLE1BQU0sSUFBSSwwQkFBVyxDQUNwQix5RkFBeUYsRUFDekYseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztZQUNILE1BQU0sV0FBVyxHQUFHLElBQUksQ0FBQyxZQUFZLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBUSxFQUFFLEVBQUUsQ0FBQyxRQUFRLEVBQUUsWUFBWSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1lBQ2hHLElBQUksQ0FBQyxXQUFXLEVBQUUsQ0FBQztnQkFDbEIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHdGQUF3RixFQUN4Rix5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1lBQ0gsQ0FBQztZQUNELElBQUksVUFBVSxDQUFDLE1BQU0sRUFBRSxDQUFDO2dCQUN2QixJQUFJLFlBQVksR0FBRyxDQUFDLE1BQU0sSUFBQSxvQ0FBeUIsRUFBQyxJQUFJLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUN6RixJQUFJLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDLFNBQVMsRUFBRSxFQUFFLENBQUMsWUFBWSxDQUFDLElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRSxFQUFFLENBQUMsV0FBVyxFQUFFLElBQUksS0FBSyxTQUFTLENBQUMsQ0FBQyxFQUFFLENBQUM7b0JBQzNHLE1BQU0sSUFBSSwwQkFBVyxDQUNwQixzR0FBc0csRUFDdEcseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztnQkFDSCxDQUFDO1lBQ0YsQ0FBQztRQUNGLENBQUM7YUFBTSxJQUFJLFVBQVUsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7WUFDbEMsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHNHQUFzRyxFQUN0Ryx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1FBQ0gsQ0FBQztRQUVELE1BQU0sYUFBYSxHQUNsQixJQUFJLENBQUMsWUFBWSxFQUFFLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFO1lBQzVCLE9BQU8sRUFBRSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7UUFDbEIsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO1FBQ1YsSUFBSSxDQUFDLHFCQUFxQixHQUFHLG1CQUFtQixFQUFFLEVBQUUsQ0FBQztRQUVyRCxJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsb0NBQXlCLEVBQ3BEO1lBQ0MsSUFBSSxFQUFFO2dCQUNMLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSztnQkFDakIsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO2dCQUNqQyxtQkFBbUIsRUFBRSxJQUFJLENBQUMsbUJBQW1CO2dCQUM3QyxxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO2dCQUNqRCxhQUFhLEVBQUUsSUFBSSxDQUFDLGFBQWE7Z0JBQ2pDLGlCQUFpQixFQUFFLElBQUksQ0FBQyxpQkFBaUI7Z0JBQ3pDLEdBQUcsRUFBRSxJQUFJLENBQUMsR0FBRztnQkFDYixNQUFNLEVBQUUsSUFBSSxDQUFDLE1BQU07Z0JBQ25CLGFBQWEsRUFBRSxJQUFJLENBQUMsYUFBYTtnQkFDakMsZUFBZSxFQUFFLElBQUksQ0FBQyxlQUFlO2dCQUNyQyxTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7Z0JBQ3pCLGVBQWUsRUFBRSxJQUFJLENBQUMsZUFBZTtnQkFDckMsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO2dCQUM3QixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7Z0JBQzdCLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtnQkFDM0IsVUFBVSxFQUFFO29CQUNYLE9BQU8sRUFBRSxhQUFhO2lCQUN0QjthQUNEO1NBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FBQztRQUVGLDJCQUFZLENBQUMsSUFBSSxDQUFDLDJDQUEyQyxHQUFHLGVBQWUsQ0FBQyxFQUFFLEVBQUU7WUFDbkYsVUFBVSxFQUFFLGVBQWUsQ0FBQyxFQUFFO1lBQzlCLFlBQVksRUFBRSxlQUFlLENBQUMsS0FBSztZQUNuQyxZQUFZLEVBQUUsa0JBQWtCO1lBQ2hDLFNBQVMsRUFBRSxRQUFRO1lBQ25CLEdBQUcsRUFBRTtnQkFDSixjQUFjLEVBQUUsbUJBQW1CLENBQUMsY0FBYztnQkFDbEQsUUFBUSxFQUFFLG1CQUFtQixDQUFDLFFBQVE7Z0JBQ3RDLFVBQVUsRUFBRSxtQkFBbUIsQ0FBQyxVQUFVO2dCQUMxQyxRQUFRLEVBQUUsbUJBQW1CLENBQUMsUUFBUTtnQkFDdEMsS0FBSyxFQUFFLGVBQWUsQ0FBQyxLQUFLO2dCQUM1QixhQUFhLEVBQUUsZUFBZSxDQUFDLGFBQWE7Z0JBQzVDLFdBQVcsRUFBRSxlQUFlLENBQUMsV0FBVztnQkFDeEMsV0FBVyxFQUFFLGVBQWUsQ0FBQyxXQUFXO2dCQUN4QyxHQUFHLEVBQUUsZUFBZSxDQUFDLEdBQUc7YUFDeEI7U0FDRCxDQUFDLENBQUM7UUFFSCxPQUFPLGVBQWUsQ0FBQztJQUN4QixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUExT0Qsa0VBME9DO0FBRUQ7Ozs7Ozs7Ozs7OztHQVlHO0FBRUksS0FBSyxVQUFVLCtCQUErQixDQUNwRCxtQkFBbUYsRUFDbkYsSUFBZ0k7SUFFaEksSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsVUFBVSxLQUFLLE1BQU0sQ0FBQyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUM1RCxNQUFNLElBQUksMEJBQVcsQ0FDcEIsNkhBQTZILEVBQzdILHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7SUFDSCxDQUFDO0lBQ0QsSUFBSSxpQkFBaUIsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQy9DLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtRQUNyQixJQUFJLElBQUksR0FBRyxNQUFNLE9BQU8sQ0FBQyxVQUFVLENBQ2xDLElBQUksQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLENBQUMsRUFBRSxFQUFFO1lBQ3BCLENBQUMsR0FBRztnQkFDSCxLQUFLLEVBQUUsQ0FBQyxDQUFDLEtBQUs7Z0JBQ2QsYUFBYSxFQUFFLENBQUMsQ0FBQyxhQUFhO2dCQUM5QixtQkFBbUIsRUFBRSxDQUFDLENBQUMsbUJBQW1CO2dCQUMxQyxZQUFZLEVBQUUsQ0FBQyxDQUFDLFlBQVk7Z0JBQzVCLHFCQUFxQixFQUFFLENBQUMsQ0FBQyxxQkFBcUI7Z0JBQzlDLGFBQWEsRUFBRSxDQUFDLENBQUMsYUFBYTtnQkFDOUIsaUJBQWlCLEVBQUUsQ0FBQyxDQUFDLGlCQUFpQjtnQkFDdEMsR0FBRyxFQUFFLENBQUMsQ0FBQyxHQUFHO2dCQUNWLE1BQU0sRUFBRSxDQUFDLENBQUMsTUFBTTtnQkFDaEIsYUFBYSxFQUFFLENBQUMsQ0FBQyxhQUFhO2dCQUM5QixlQUFlLEVBQUUsQ0FBQyxDQUFDLGVBQWU7Z0JBQ2xDLFNBQVMsRUFBRSxDQUFDLENBQUMsU0FBUztnQkFDdEIsZUFBZSxFQUFFLENBQUMsQ0FBQyxlQUFlO2dCQUNsQyxXQUFXLEVBQUUsQ0FBQyxDQUFDLFdBQVc7Z0JBQzFCLFdBQVcsRUFBRSxDQUFDLENBQUMsV0FBVztnQkFDMUIsVUFBVSxFQUFFLENBQUMsQ0FBQyxVQUFVO2dCQUN4QixtQkFBbUIsRUFBRSxDQUFDLENBQUMsbUJBQW1CO2dCQUMxQyx1QkFBdUIsRUFBRSxDQUFDLENBQUMsdUJBQXVCO2dCQUNsRCxXQUFXLEVBQUUsQ0FBQyxDQUFDLFdBQVc7YUFDMUIsQ0FBQztZQUVGLElBQUksUUFBUSxHQUFHLG1CQUFtQixFQUFFLFFBQVEsQ0FBQyxXQUFXLEVBQUUsQ0FBQztZQUMzRCxJQUFJLENBQUM7Z0JBQ0osSUFBSSxrQkFBa0IsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQztvQkFDakMsQ0FBQyxDQUFDLEtBQUssR0FBRyxHQUFHLFFBQVEsaURBQWlELEdBQUcsQ0FBQyxDQUFDLEtBQUssQ0FBQztnQkFDbEYsQ0FBQztnQkFDRCxJQUNDLG1CQUFtQixDQUFDLFFBQVE7b0JBQzVCLG1CQUFtQixDQUFDLFFBQVEsQ0FBQyxNQUFNLENBQUMsQ0FBQyxPQUFZLEVBQUUsRUFBRTt3QkFDcEQsT0FBTyxDQUFDLENBQUMsS0FBSyxLQUFLLE9BQU8sQ0FBQyxLQUFLLENBQUM7b0JBQ2xDLENBQUMsQ0FBQyxDQUFDLE1BQU0sR0FBRyxDQUFDO29CQUViLE1BQU0sSUFBSSwwQkFBVyxDQUNwQix5RUFBeUUsRUFDekUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztnQkFDSCxJQUFJLGtCQUFrQixHQUFHLG1CQUFtQixDQUFDLFFBQVEsRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQztnQkFDaEYsSUFDQyxDQUFDLENBQUMsQ0FBQyxVQUFVLEtBQUssTUFBTSxJQUFJLGtCQUFrQixFQUFFLFFBQVEsQ0FBQyxNQUFNLENBQUMsQ0FBQztvQkFDakUsQ0FBQyxDQUFDLENBQUMsVUFBVSxLQUFLLE1BQU0sSUFBSSxrQkFBa0IsRUFBRSxRQUFRLENBQUMsTUFBTSxDQUFDLENBQUMsRUFDaEUsQ0FBQztvQkFDRixNQUFNLElBQUksMEJBQVcsQ0FDcEIsb0VBQW9FLEVBQ3BFLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7Z0JBQ0gsQ0FBQztnQkFDRCxJQUFJLFVBQVUsR0FBYSxFQUFFLENBQUM7Z0JBRTlCLElBQ0MsQ0FBQyxDQUFDLGFBQWE7b0JBQ2YsQ0FBQyxDQUFDLENBQUMsbUJBQW1CLENBQUMsT0FBTyxLQUFLLE9BQU8sSUFBSSxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxDQUFDO3dCQUN0RixtQkFBbUIsQ0FBQyxnQkFBZ0IsS0FBSyxZQUFZLENBQUM7d0JBQ3RELENBQUMsQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssU0FBUyxJQUFJLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxRQUFRLENBQUM7NEJBQ3ZGLG1CQUFtQixDQUFDLDhCQUE4QixLQUFLLFlBQVksQ0FBQyxDQUFDLEVBQ3RFLENBQUM7b0JBQ0YsSUFBSSxnQkFBZ0IsR0FDbkIsbUJBQW1CLENBQUMsZ0JBQWdCO3dCQUNwQyxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxPQUFPLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxJQUFJLENBQUMsRUFBRSxhQUFhLENBQUMsQ0FBQzt3QkFDMUcsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLGdCQUFnQjt3QkFDdEMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDUCxnQkFBZ0I7d0JBQ2YsbUJBQW1CLENBQUMsOEJBQThCOzRCQUNsRCxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxTQUFTLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxJQUFJLENBQUMsQ0FBQyxFQUFFLGFBQWEsQ0FBQyxDQUFDOzRCQUM3RyxDQUFDLENBQUMsbUJBQW1CLENBQUMsOEJBQThCOzRCQUNwRCxDQUFDLENBQUMsZ0JBQWdCLENBQUM7b0JBQ3JCLElBQUksMkJBQTJCLEdBQUcsZ0JBQWdCLENBQUMsT0FBTyxDQUFDLG9CQUFXLEVBQUUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQztvQkFDakcsVUFBVSxHQUFHLENBQUMsR0FBRyxVQUFVLEVBQUUsR0FBRyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsS0FBSyxDQUFDLG1CQUFVLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDO29CQUMvRyxJQUFJLE1BQU0sR0FBRyxDQUFDLENBQUMsYUFBYSxDQUFDO29CQUM3QixJQUFJLE9BQU8sR0FBRyxJQUFBLDZCQUFvQixFQUFDLE1BQU0sQ0FBQyxDQUFDO29CQUUzQyxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO3dCQUN6QyxJQUNDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsQ0FBQyxNQUFNLEtBQUssQ0FBQyxJQUFJLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLENBQUMsTUFBTSxLQUFLLENBQUMsQ0FBQzs0QkFDNUUsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxNQUFNLElBQUksQ0FBQyxFQUNoQyxDQUFDOzRCQUNGLElBQUksTUFBTSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUM7NEJBQ3RCLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO2dDQUM3QyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQ0FDeEMsT0FBTyxDQUFDLENBQUMsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLE1BQU0sQ0FBQyxDQUFDO2dDQUNyRCxDQUFDOzRCQUNGLENBQUM7NEJBQ0QsT0FBTyxNQUFNLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7Z0NBQ3BDLE1BQU0sR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBRSxNQUFNLENBQUMsQ0FBQzs0QkFDN0MsQ0FBQzt3QkFDRixDQUFDO29CQUNGLENBQUM7b0JBQ0QsTUFBTSxHQUFHLE1BQU0sQ0FBQyxPQUFPLENBQUMsU0FBUyxFQUFFLEVBQUUsQ0FBQyxDQUFDO29CQUN2QyxJQUFJLE1BQU0sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDO29CQUNoQyxJQUFJLGdCQUFnQixHQUF3QixFQUFFLENBQUM7b0JBQy9DLElBQUksMkJBQTJCLENBQUMsUUFBUSxDQUFDLGlCQUFpQixDQUFDLEVBQUUsQ0FBQzt3QkFDN0QsZ0JBQWdCLEdBQUcsSUFBQSwrQkFBc0IsRUFDeEMsMkJBQTJCLEVBQzNCLE1BQU0sRUFDTixtQkFBbUIsQ0FBQyxhQUFhLElBQUksTUFBTSxDQUMzQyxDQUFDO29CQUNILENBQUM7eUJBQU0sQ0FBQzt3QkFDUCxnQkFBZ0IsR0FBRyxJQUFBLHNDQUE2QixFQUMvQyxJQUFJLENBQUMsS0FBSyxDQUFDLDJCQUEyQixDQUFDLEVBQ3ZDLE1BQU0sRUFDTixvQkFBVyxFQUNYLG9CQUFXLENBQ1gsQ0FBQztvQkFDSCxDQUFDO29CQUNELEtBQUssSUFBSSxHQUFHLElBQUksZ0JBQWdCLEVBQUUsQ0FBQzt3QkFDbEMsSUFBSSxDQUFDLGdCQUFnQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxJQUFJLGdCQUFnQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDOzRCQUNqRSxNQUFNLElBQUksMEJBQVcsQ0FBQyx5Q0FBeUMsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7d0JBQ3hHLENBQUM7b0JBQ0YsQ0FBQztnQkFDRixDQUFDO2dCQUVELElBQ0MsQ0FBQyxDQUFDLGlCQUFpQjtvQkFDbkIsQ0FBQyxDQUFDLENBQUMsbUJBQW1CLENBQUMsT0FBTyxLQUFLLE9BQU8sSUFBSSxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxDQUFDO3dCQUN0RixtQkFBbUIsQ0FBQyxvQkFBb0IsS0FBSyxZQUFZLENBQUM7d0JBQzFELENBQUMsQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssU0FBUyxJQUFJLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxRQUFRLENBQUM7NEJBQ3ZGLG1CQUFtQixDQUFDLGtDQUFrQyxLQUFLLFlBQVksQ0FBQyxDQUFDLEVBQzFFLENBQUM7b0JBQ0YsSUFBSSxvQkFBb0IsR0FDdkIsbUJBQW1CLENBQUMsb0JBQW9CO3dCQUN4QyxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxPQUFPLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxJQUFJLENBQUMsRUFBRSxhQUFhLENBQUMsQ0FBQzt3QkFDMUcsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLG9CQUFvQjt3QkFDMUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDUCxvQkFBb0I7d0JBQ25CLG1CQUFtQixDQUFDLGtDQUFrQzs0QkFDdEQsQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssU0FBUyxJQUFJLENBQUMsbUJBQW1CLENBQUMsT0FBTyxLQUFLLFFBQVEsSUFBSSxDQUFDLENBQUMsRUFBRSxhQUFhLENBQUMsQ0FBQzs0QkFDN0csQ0FBQyxDQUFDLG1CQUFtQixDQUFDLGtDQUFrQzs0QkFDeEQsQ0FBQyxDQUFDLG9CQUFvQixDQUFDO29CQUN6QixJQUFJLDJCQUEyQixHQUFHLG9CQUFvQixDQUFDLE9BQU8sQ0FBQyxvQkFBVyxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7b0JBQ3JHLFVBQVUsR0FBRyxDQUFDLEdBQUcsVUFBVSxFQUFFLEdBQUcsQ0FBQyxDQUFDLENBQUMsaUJBQWlCLENBQUMsS0FBSyxDQUFDLG1CQUFVLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDO29CQUNuSCxJQUFJLE1BQU0sR0FBRyxDQUFDLENBQUMsaUJBQWlCLENBQUM7b0JBQ2pDLElBQUksT0FBTyxHQUFHLElBQUEsNkJBQW9CLEVBQUMsTUFBTSxDQUFDLENBQUM7b0JBRTNDLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7d0JBQ3pDLElBQ0MsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDLE1BQU0sS0FBSyxDQUFDLElBQUksT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsQ0FBQyxNQUFNLEtBQUssQ0FBQyxDQUFDOzRCQUM1RSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLE1BQU0sSUFBSSxDQUFDLEVBQ2hDLENBQUM7NEJBQ0YsSUFBSSxNQUFNLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQzs0QkFDdEIsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0NBQzdDLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29DQUN4QyxPQUFPLENBQUMsQ0FBQyxDQUFDLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsTUFBTSxDQUFDLENBQUM7Z0NBQ3JELENBQUM7NEJBQ0YsQ0FBQzs0QkFDRCxPQUFPLE1BQU0sQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztnQ0FDcEMsTUFBTSxHQUFHLE1BQU0sQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLE1BQU0sQ0FBQyxDQUFDOzRCQUM3QyxDQUFDO3dCQUNGLENBQUM7b0JBQ0YsQ0FBQztvQkFDRCxNQUFNLEdBQUcsTUFBTSxDQUFDLE9BQU8sQ0FBQyxTQUFTLEVBQUUsRUFBRSxDQUFDLENBQUM7b0JBQ3ZDLElBQUksTUFBTSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUM7b0JBQ2hDLElBQUksZ0JBQWdCLEdBQXdCLEVBQUUsQ0FBQztvQkFDL0MsSUFBSSwyQkFBMkIsQ0FBQyxRQUFRLENBQUMsaUJBQWlCLENBQUMsRUFBRSxDQUFDO3dCQUM3RCxnQkFBZ0IsR0FBRyxJQUFBLCtCQUFzQixFQUN4QywyQkFBMkIsRUFDM0IsTUFBTSxFQUNOLG1CQUFtQixDQUFDLGFBQWEsSUFBSSxNQUFNLENBQzNDLENBQUM7b0JBQ0gsQ0FBQzt5QkFBTSxDQUFDO3dCQUNQLGdCQUFnQixHQUFHLElBQUEsc0NBQTZCLEVBQy9DLElBQUksQ0FBQyxLQUFLLENBQUMsMkJBQTJCLENBQUMsRUFDdkMsTUFBTSxFQUNOLG9CQUFXLEVBQ1gsb0JBQVcsQ0FDWCxDQUFDO29CQUNILENBQUM7b0JBQ0QsS0FBSyxJQUFJLEdBQUcsSUFBSSxnQkFBZ0IsRUFBRSxDQUFDO3dCQUNsQyxJQUFJLENBQUMsZ0JBQWdCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksZ0JBQWdCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUM7NEJBQ2pFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLHlDQUF5QyxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQzt3QkFDeEcsQ0FBQztvQkFDRixDQUFDO2dCQUNGLENBQUM7Z0JBQ0QsVUFBVSxHQUFHLENBQUMsR0FBRyxJQUFJLEdBQUcsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDO2dCQUN0QyxJQUFJLENBQUMsQ0FBQyxZQUFZLEVBQUUsQ0FBQztvQkFDcEIsTUFBTSxRQUFRLEdBQUcsTUFBTSxJQUFBLCtCQUFvQixFQUFDLG1CQUFtQixDQUFDLFVBQVUsQ0FBQyxDQUFDO29CQUM1RSxJQUFJLENBQUMsUUFBUTt3QkFDWixNQUFNLElBQUksMEJBQVcsQ0FDcEIseUZBQXlGLEVBQ3pGLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7b0JBQ0gsTUFBTSxXQUFXLEdBQUcsQ0FBQyxDQUFDLFlBQVksQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFRLEVBQUUsRUFBRSxDQUFDLFFBQVEsRUFBRSxZQUFZLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7b0JBQzdGLElBQUksQ0FBQyxXQUFXLEVBQUUsQ0FBQzt3QkFDbEIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHdGQUF3RixFQUN4Rix5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO29CQUNILENBQUM7b0JBQ0QsSUFBSSxVQUFVLENBQUMsTUFBTSxFQUFFLENBQUM7d0JBQ3ZCLElBQUksWUFBWSxHQUFHLENBQUMsTUFBTSxJQUFBLG9DQUF5QixFQUFDLENBQUMsQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7d0JBQ3RGLElBQUksQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUUsQ0FBQyxZQUFZLENBQUMsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUUsQ0FBQyxXQUFXLEVBQUUsSUFBSSxLQUFLLFNBQVMsQ0FBQyxDQUFDLEVBQUUsQ0FBQzs0QkFDM0csTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHNHQUFzRyxFQUN0Ryx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO3dCQUNILENBQUM7b0JBQ0YsQ0FBQztnQkFDRixDQUFDO3FCQUFNLElBQUksVUFBVSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztvQkFDbEMsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHNHQUFzRyxFQUN0Ryx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO2dCQUNILENBQUM7Z0JBRUQsTUFBTSxhQUFhLEdBQ2xCLENBQUMsQ0FBQyxZQUFZLEVBQUUsR0FBRyxDQUFDLENBQUMsQ0FBUyxFQUFFLEVBQUU7b0JBQ2pDLE9BQU8sRUFBRSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQ2xCLENBQUMsQ0FBQyxJQUFJLEVBQUUsQ0FBQztnQkFDVixDQUFDLENBQUMscUJBQXFCLEdBQUcsbUJBQW1CLEVBQUUsRUFBRSxDQUFDO2dCQUNsRCxNQUFNLGVBQWUsR0FBRyxNQUFNLElBQUEsb0NBQXlCLEVBQ3REO29CQUNDLElBQUksRUFBRTt3QkFDTCxLQUFLLEVBQUUsQ0FBQyxDQUFDLEtBQUs7d0JBQ2QsYUFBYSxFQUFFLENBQUMsQ0FBQyxhQUFhO3dCQUM5QixtQkFBbUIsRUFBRSxDQUFDLENBQUMsbUJBQW1CO3dCQUMxQyxxQkFBcUIsRUFBRSxDQUFDLENBQUMscUJBQXFCO3dCQUM5QyxhQUFhLEVBQUUsQ0FBQyxDQUFDLGFBQWE7d0JBQzlCLGlCQUFpQixFQUFFLENBQUMsQ0FBQyxpQkFBaUI7d0JBQ3RDLEdBQUcsRUFBRSxDQUFDLENBQUMsR0FBRzt3QkFDVixNQUFNLEVBQUUsQ0FBQyxDQUFDLE1BQU07d0JBQ2hCLGFBQWEsRUFBRSxDQUFDLENBQUMsYUFBYTt3QkFDOUIsZUFBZSxFQUFFLENBQUMsQ0FBQyxlQUFlO3dCQUNsQyxTQUFTLEVBQUUsQ0FBQyxDQUFDLFNBQVM7d0JBQ3RCLGVBQWUsRUFBRSxDQUFDLENBQUMsZUFBZTt3QkFDbEMsV0FBVyxFQUFFLENBQUMsQ0FBQyxXQUFXO3dCQUMxQixXQUFXLEVBQUUsQ0FBQyxDQUFDLFdBQVc7d0JBQzFCLFVBQVUsRUFBRSxDQUFDLENBQUMsVUFBVTt3QkFDeEIsVUFBVSxFQUFFOzRCQUNYLE9BQU8sRUFBRSxhQUFhO3lCQUN0QjtxQkFDRDtpQkFDRCxFQUNELFdBQVcsQ0FDWCxDQUFDO2dCQUNGLDJCQUFZLENBQUMsSUFBSSxDQUFDLDJDQUEyQyxHQUFHLGVBQWUsQ0FBQyxFQUFFLEVBQUU7b0JBQ25GLFVBQVUsRUFBRSxlQUFlLENBQUMsRUFBRTtvQkFDOUIsWUFBWSxFQUFFLGVBQWUsQ0FBQyxLQUFLO29CQUNuQyxZQUFZLEVBQUUsa0JBQWtCO29CQUNoQyxTQUFTLEVBQUUsUUFBUTtvQkFDbkIsR0FBRyxFQUFFO3dCQUNKLGNBQWMsRUFBRSxtQkFBbUIsQ0FBQyxjQUFjO3dCQUNsRCxRQUFRLEVBQUUsbUJBQW1CLENBQUMsUUFBUTt3QkFDdEMsVUFBVSxFQUFFLG1CQUFtQixDQUFDLFVBQVU7d0JBQzFDLFFBQVEsRUFBRSxtQkFBbUIsQ0FBQyxRQUFRO3dCQUN0QyxLQUFLLEVBQUUsZUFBZSxDQUFDLEtBQUs7d0JBQzVCLGFBQWEsRUFBRSxlQUFlLENBQUMsYUFBYTt3QkFDNUMsV0FBVyxFQUFFLGVBQWUsQ0FBQyxXQUFXO3dCQUN4QyxXQUFXLEVBQUUsZUFBZSxDQUFDLFdBQVc7d0JBQ3hDLEdBQUcsRUFBRSxlQUFlLENBQUMsR0FBRztxQkFDeEI7aUJBQ0QsQ0FBQyxDQUFDO2dCQUNILE9BQU8sZUFBZSxDQUFDO1lBQ3hCLENBQUM7WUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO2dCQUNkLE1BQU0sR0FBRyxDQUFDO1lBQ1gsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUNGLENBQUM7UUFDRixPQUFPLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsRUFBRTtZQUNuQyxJQUFJLGVBQWUsQ0FBQyxNQUFNLEtBQUssVUFBVSxJQUFJLGVBQWUsQ0FBQyxNQUFNLEVBQUUsQ0FBQztnQkFDckUsZUFBZSxDQUFDLE1BQU0sR0FBRyxFQUFFLE9BQU8sRUFBRSxlQUFlLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxLQUFLLEVBQUUsZUFBZSxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUUsQ0FBQztZQUMzRyxDQUFDO1lBQ0QsT0FBTyxlQUFlLENBQUM7UUFDeEIsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDLEVBQ0QsRUFBRSxPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxLQUFLLEVBQUUsQ0FDakMsQ0FBQztJQUVGLGlCQUFpQixDQUFDLEdBQUcsQ0FBQyxDQUFDLGVBQWUsRUFBRSxFQUFFO1FBQ3pDLElBQUksZUFBZSxDQUFDLE1BQU0sS0FBSyxXQUFXLEVBQUUsQ0FBQztZQUM1QyxJQUFBLG1DQUF3QixFQUFDLEVBQUUsZUFBZSxFQUFFLGVBQWUsQ0FBQyxLQUFLLEVBQUUsRUFBRSxhQUFhLENBQUMsQ0FBQztRQUNyRixDQUFDO0lBQ0YsQ0FBQyxDQUFDLENBQUM7SUFFSCxPQUFPLGlCQUFpQixDQUFDO0FBQzFCLENBQUM7QUEvUkQsMEVBK1JDO0FBRUQ7Ozs7Ozs7Ozs7Ozs7R0FhRztBQUVJLEtBQUssVUFBVSwyQkFBMkIsQ0FDaEQsZUFBZ0MsRUFDaEMsbUJBQW1GLEVBQ25GLElBQWtJO0lBRWxJLElBQUksR0FBRztRQUNOLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSztRQUNqQixhQUFhLEVBQUUsSUFBSSxDQUFDLGFBQWEsS0FBSyxTQUFTLElBQUksSUFBSSxDQUFDLGFBQWEsS0FBSyxJQUFJLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLGFBQWE7UUFDMUcsbUJBQW1CLEVBQUUsSUFBSSxDQUFDLG1CQUFtQjtRQUM3QyxZQUFZLEVBQUUsSUFBSSxDQUFDLFlBQVk7UUFDL0IscUJBQXFCLEVBQUUsSUFBSSxDQUFDLHFCQUFxQjtRQUNqRCxhQUFhLEVBQUUsSUFBSSxDQUFDLGFBQWE7UUFDakMsaUJBQWlCLEVBQUUsSUFBSSxDQUFDLGlCQUFpQjtRQUN6QyxHQUFHLEVBQUUsSUFBSSxDQUFDLEdBQUc7UUFDYixNQUFNLEVBQUUsSUFBSSxDQUFDLE1BQU07UUFDbkIsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO1FBQ2pDLGVBQWUsRUFBRSxJQUFJLENBQUMsZUFBZTtRQUNyQyxTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7UUFDekIsZUFBZSxFQUFFLElBQUksQ0FBQyxlQUFlO1FBQ3JDLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVztRQUM3QixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7UUFDN0IsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO1FBQzNCLGVBQWUsRUFBRSxJQUFJLENBQUMsZUFBZTtRQUNyQyxtQkFBbUIsRUFBRSxJQUFJLENBQUMsbUJBQW1CO1FBQzdDLHVCQUF1QixFQUFFLElBQUksQ0FBQyx1QkFBdUI7UUFDckQsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO0tBQzdCLENBQUM7SUFFRixJQUFJLENBQUM7UUFDSixJQUFJLFlBQVksR0FBYSxDQUFDLEdBQUcsZUFBZSxFQUFFLFlBQVksQ0FBQyxDQUFDO1FBQ2hFLElBQUksQ0FBQyxDQUFDLElBQUksQ0FBQyxZQUFZLFlBQVksS0FBSyxDQUFDLEVBQUUsQ0FBQztZQUMzQyxJQUFJLElBQUksQ0FBQyxZQUFZLElBQUksSUFBSSxDQUFDLFlBQVksQ0FBQyxJQUFJLEVBQUUsQ0FBQztnQkFDakQsSUFBSSxDQUFDLFlBQVksQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBUyxFQUFFLEVBQUU7b0JBQzVDLElBQUksQ0FBQyxZQUFZLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7d0JBQy9CLFlBQVksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUM7b0JBQ3RCLENBQUM7Z0JBQ0YsQ0FBQyxDQUFDLENBQUM7WUFDSixDQUFDO1lBQ0QsSUFBSSxJQUFJLEVBQUUsWUFBWSxFQUFFLEdBQUcsRUFBRSxDQUFDO2dCQUM3QixJQUFJLENBQUMsWUFBWSxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFTLEVBQUUsRUFBRTtvQkFDM0MsSUFBSSxZQUFZLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7d0JBQzlCLElBQUksS0FBSyxHQUFHLFlBQVksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUM7d0JBQ3BDLFlBQVksQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUMsQ0FBQyxDQUFDO29CQUMvQixDQUFDO2dCQUNGLENBQUMsQ0FBQyxDQUFDO1lBQ0osQ0FBQztRQUNGLENBQUM7YUFBTSxDQUFDO1lBQ1AsWUFBWSxHQUFHLElBQUksQ0FBQyxZQUFZLENBQUM7UUFDbEMsQ0FBQztRQUNELElBQUksUUFBUSxHQUFHLG1CQUFtQixFQUFFLFFBQVEsQ0FBQyxXQUFXLEVBQUUsQ0FBQztRQUMzRCxJQUFJLElBQUksQ0FBQyxLQUFLLElBQUksa0JBQWtCLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUM7WUFDbEQsSUFBSSxDQUFDLEtBQUssR0FBRyxHQUFHLFFBQVEsaURBQWlELEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQztRQUN4RixDQUFDO1FBQ0QsSUFDQyxtQkFBbUIsQ0FBQyxRQUFRO1lBQzVCLG1CQUFtQixDQUFDLFFBQVEsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtnQkFDOUMsT0FBTyxDQUFDLENBQUMsS0FBSyxLQUFLLElBQUksQ0FBQyxLQUFLLENBQUM7WUFDL0IsQ0FBQyxDQUFDLENBQUMsTUFBTSxHQUFHLENBQUM7WUFFYixNQUFNLElBQUksMEJBQVcsQ0FBQyx5RUFBeUUsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDeEksSUFBSSxrQkFBa0IsR0FBRyxtQkFBbUIsQ0FBQyxRQUFRLEVBQUUsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxLQUFLLGVBQWUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQztRQUMzSCxJQUNDLENBQUMsSUFBSSxDQUFDLFVBQVUsS0FBSyxNQUFNLElBQUksa0JBQWtCLEVBQUUsUUFBUSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1lBQ3BFLENBQUMsSUFBSSxDQUFDLFVBQVUsS0FBSyxNQUFNLElBQUksa0JBQWtCLEVBQUUsUUFBUSxDQUFDLE1BQU0sQ0FBQyxDQUFDLEVBQ25FLENBQUM7WUFDRixNQUFNLElBQUksMEJBQVcsQ0FBQyxvRUFBb0UsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7UUFDbkksQ0FBQztRQUVELElBQUksVUFBVSxHQUFhLEVBQUUsQ0FBQztRQUM5QixJQUNDLElBQUksQ0FBQyxhQUFhO1lBQ2xCLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxPQUFPLElBQUksbUJBQW1CLENBQUMsT0FBTyxLQUFLLFFBQVEsQ0FBQztnQkFDdEYsbUJBQW1CLENBQUMsZ0JBQWdCLEtBQUssWUFBWSxDQUFDO2dCQUN0RCxDQUFDLENBQUMsbUJBQW1CLENBQUMsT0FBTyxLQUFLLFNBQVMsSUFBSSxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxDQUFDO29CQUN2RixtQkFBbUIsQ0FBQyw4QkFBOEIsS0FBSyxZQUFZLENBQUMsQ0FBQyxFQUN0RSxDQUFDO1lBQ0YsSUFBSSxnQkFBZ0IsR0FDbkIsbUJBQW1CLENBQUMsZ0JBQWdCO2dCQUNwQyxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxPQUFPLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxJQUFJLElBQUksRUFBRSxhQUFhLENBQUMsQ0FBQztnQkFDN0csQ0FBQyxDQUFDLG1CQUFtQixDQUFDLGdCQUFnQjtnQkFDdEMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUNQLGdCQUFnQjtnQkFDZixtQkFBbUIsQ0FBQyw4QkFBOEI7b0JBQ2xELENBQUMsbUJBQW1CLENBQUMsT0FBTyxLQUFLLFNBQVMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxRQUFRLElBQUksQ0FBQyxJQUFJLEVBQUUsYUFBYSxDQUFDLENBQUM7b0JBQ2hILENBQUMsQ0FBQyxtQkFBbUIsQ0FBQyw4QkFBOEI7b0JBQ3BELENBQUMsQ0FBQyxnQkFBZ0IsQ0FBQztZQUNyQixJQUFJLDJCQUEyQixHQUFHLGdCQUFnQixDQUFDLE9BQU8sQ0FBQyxvQkFBVyxFQUFFLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7WUFDakcsVUFBVSxHQUFHLENBQUMsR0FBRyxVQUFVLEVBQUUsR0FBRyxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUMsS0FBSyxDQUFDLG1CQUFVLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ2xILElBQUksTUFBTSxHQUFHLElBQUksQ0FBQyxhQUFhLENBQUM7WUFDaEMsSUFBSSxPQUFPLEdBQUcsSUFBQSw2QkFBb0IsRUFBQyxNQUFNLENBQUMsQ0FBQztZQUUzQyxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO2dCQUN6QyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsQ0FBQyxNQUFNLEtBQUssQ0FBQyxJQUFJLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLENBQUMsTUFBTSxLQUFLLENBQUMsQ0FBQyxJQUFJLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDO29CQUN4SCxJQUFJLE1BQU0sR0FBRyxJQUFJLENBQUMsR0FBRyxDQUFBO29CQUNyQixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxNQUFNLEVBQUUsRUFBRSxDQUFDLEVBQUUsQ0FBQzt3QkFDN0MsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7NEJBQ3hDLE9BQU8sQ0FBQyxDQUFDLENBQUMsR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBRSxNQUFNLENBQUMsQ0FBQzt3QkFDckQsQ0FBQztvQkFDRixDQUFDO29CQUNELE9BQU8sTUFBTSxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO3dCQUNwQyxNQUFNLEdBQUcsTUFBTSxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsTUFBTSxDQUFDLENBQUM7b0JBQzdDLENBQUM7Z0JBQ0YsQ0FBQztZQUNGLENBQUM7WUFDRCxNQUFNLEdBQUcsTUFBTSxDQUFDLE9BQU8sQ0FBQyxTQUFTLEVBQUUsRUFBRSxDQUFDLENBQUM7WUFDdkMsSUFBSSxNQUFNLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsQ0FBQztZQUNoQyxJQUFJLGdCQUFnQixHQUF3QixFQUFFLENBQUM7WUFDL0MsSUFBSSwyQkFBMkIsQ0FBQyxRQUFRLENBQUMsaUJBQWlCLENBQUMsRUFBRSxDQUFDO2dCQUM3RCxnQkFBZ0IsR0FBRyxJQUFBLCtCQUFzQixFQUFDLDJCQUEyQixFQUFFLE1BQU0sRUFBRSxtQkFBbUIsQ0FBQyxhQUFhLElBQUksTUFBTSxDQUFDLENBQUM7WUFDN0gsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLGdCQUFnQixHQUFHLElBQUEsc0NBQTZCLEVBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQywyQkFBMkIsQ0FBQyxFQUFFLE1BQU0sRUFBRSxvQkFBVyxFQUFFLG9CQUFXLENBQUMsQ0FBQztZQUM3SCxDQUFDO1lBQ0QsS0FBSyxJQUFJLEdBQUcsSUFBSSxnQkFBZ0IsRUFBRSxDQUFDO2dCQUNsQyxJQUFJLENBQUMsZ0JBQWdCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksZ0JBQWdCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUM7b0JBQ2pFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLHlDQUF5QyxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztnQkFDeEcsQ0FBQztZQUNGLENBQUM7UUFDRixDQUFDO1FBRUQsSUFDQyxJQUFJLENBQUMsaUJBQWlCO1lBQ3RCLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxPQUFPLElBQUksbUJBQW1CLENBQUMsT0FBTyxLQUFLLFFBQVEsQ0FBQztnQkFDdEYsbUJBQW1CLENBQUMsb0JBQW9CLEtBQUssWUFBWSxDQUFDO2dCQUMxRCxDQUFDLENBQUMsbUJBQW1CLENBQUMsT0FBTyxLQUFLLFNBQVMsSUFBSSxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxDQUFDO29CQUN2RixtQkFBbUIsQ0FBQyxrQ0FBa0MsS0FBSyxZQUFZLENBQUMsQ0FBQyxFQUMxRSxDQUFDO1lBQ0YsSUFBSSxvQkFBb0IsR0FDdkIsbUJBQW1CLENBQUMsb0JBQW9CO2dCQUN4QyxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxPQUFPLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxJQUFJLElBQUksRUFBRSxhQUFhLENBQUMsQ0FBQztnQkFDN0csQ0FBQyxDQUFDLG1CQUFtQixDQUFDLG9CQUFvQjtnQkFDMUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUNQLG9CQUFvQjtnQkFDbkIsbUJBQW1CLENBQUMsa0NBQWtDO29CQUN0RCxDQUFDLG1CQUFtQixDQUFDLE9BQU8sS0FBSyxTQUFTLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxPQUFPLEtBQUssUUFBUSxJQUFJLENBQUMsSUFBSSxFQUFFLGFBQWEsQ0FBQyxDQUFDO29CQUNoSCxDQUFDLENBQUMsbUJBQW1CLENBQUMsa0NBQWtDO29CQUN4RCxDQUFDLENBQUMsb0JBQW9CLENBQUM7WUFDekIsSUFBSSwyQkFBMkIsR0FBRyxvQkFBb0IsQ0FBQyxPQUFPLENBQUMsb0JBQVcsRUFBRSxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDO1lBQ3JHLFVBQVUsR0FBRyxDQUFDLEdBQUcsVUFBVSxFQUFFLEdBQUcsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsS0FBSyxDQUFDLG1CQUFVLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ3RILElBQUksTUFBTSxHQUFHLElBQUksQ0FBQyxpQkFBaUIsQ0FBQztZQUNwQyxJQUFJLE9BQU8sR0FBRyxJQUFBLDZCQUFvQixFQUFDLE1BQU0sQ0FBQyxDQUFDO1lBRTNDLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQ3pDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDLE1BQU0sS0FBSyxDQUFDLElBQUksT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsQ0FBQyxNQUFNLEtBQUssQ0FBQyxDQUFDLElBQUksT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxNQUFNLEtBQUssQ0FBQyxFQUFFLENBQUM7b0JBQ3hILElBQUksTUFBTSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUE7b0JBQ3JCLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO3dCQUM3QyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQzs0QkFDeEMsT0FBTyxDQUFDLENBQUMsQ0FBQyxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLE1BQU0sQ0FBQyxDQUFDO3dCQUNyRCxDQUFDO29CQUNGLENBQUM7b0JBQ0QsT0FBTyxNQUFNLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7d0JBQ3BDLE1BQU0sR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBRSxNQUFNLENBQUMsQ0FBQztvQkFDN0MsQ0FBQztnQkFDRixDQUFDO1lBQ0YsQ0FBQztZQUNELE1BQU0sR0FBRyxNQUFNLENBQUMsT0FBTyxDQUFDLFNBQVMsRUFBRSxFQUFFLENBQUMsQ0FBQztZQUN2QyxJQUFJLE1BQU0sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDO1lBQ2hDLElBQUksZ0JBQWdCLEdBQXdCLEVBQUUsQ0FBQztZQUMvQyxJQUFJLDJCQUEyQixDQUFDLFFBQVEsQ0FBQyxpQkFBaUIsQ0FBQyxFQUFFLENBQUM7Z0JBQzdELGdCQUFnQixHQUFHLElBQUEsK0JBQXNCLEVBQUMsMkJBQTJCLEVBQUUsTUFBTSxFQUFFLG1CQUFtQixDQUFDLGFBQWEsSUFBSSxNQUFNLENBQUMsQ0FBQztZQUM3SCxDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsZ0JBQWdCLEdBQUcsSUFBQSxzQ0FBNkIsRUFBQyxJQUFJLENBQUMsS0FBSyxDQUFDLDJCQUEyQixDQUFDLEVBQUUsTUFBTSxFQUFFLG9CQUFXLEVBQUUsb0JBQVcsQ0FBQyxDQUFDO1lBQzdILENBQUM7WUFDRCxLQUFLLElBQUksR0FBRyxJQUFJLGdCQUFnQixFQUFFLENBQUM7Z0JBQ2xDLElBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxnQkFBZ0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQztvQkFDakUsTUFBTSxJQUFJLDBCQUFXLENBQUMseUNBQXlDLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO2dCQUN4RyxDQUFDO1lBQ0YsQ0FBQztRQUNGLENBQUM7UUFFRCxJQUFJLFlBQVksSUFBSSxZQUFZLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1lBQzdDLE1BQU0sUUFBUSxHQUFHLE1BQU0sSUFBQSwrQkFBb0IsRUFBQyxtQkFBbUIsQ0FBQyxVQUFVLENBQUMsQ0FBQztZQUM1RSxJQUFJLENBQUMsUUFBUTtnQkFDWixNQUFNLElBQUksMEJBQVcsQ0FDcEIseUZBQXlGLEVBQ3pGLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7WUFDSCxNQUFNLFdBQVcsR0FBRyxZQUFZLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBUSxFQUFFLEVBQUUsQ0FBQyxRQUFRLEVBQUUsWUFBWSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1lBQzNGLElBQUksQ0FBQyxXQUFXLEVBQUUsQ0FBQztnQkFDbEIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHdGQUF3RixFQUN4Rix5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1lBQ0gsQ0FBQztZQUNELElBQUksVUFBVSxDQUFDLE1BQU0sRUFBRSxDQUFDO2dCQUN2QixJQUFJLFlBQVksR0FBRyxDQUFDLE1BQU0sSUFBQSxvQ0FBeUIsRUFBQyxZQUFZLENBQUMsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQ3BGLElBQUksQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUUsQ0FBQyxZQUFZLENBQUMsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUUsQ0FBQyxXQUFXLEVBQUUsSUFBSSxLQUFLLFNBQVMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDM0csTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHNHQUFzRyxFQUN0Ryx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO2dCQUNILENBQUM7WUFDRixDQUFDO1FBQ0YsQ0FBQzthQUFNLElBQUksVUFBVSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztZQUNsQyxNQUFNLElBQUksMEJBQVcsQ0FDcEIsc0dBQXNHLEVBQ3RHLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7UUFDSCxDQUFDO1FBQ0QsVUFBVSxHQUFHLENBQUMsR0FBRyxJQUFJLEdBQUcsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDO1FBQ3RDLElBQUksWUFBWSxJQUFJLFlBQVksQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7WUFDN0MsTUFBTSxRQUFRLEdBQUcsTUFBTSxJQUFBLCtCQUFvQixFQUFDLG1CQUFtQixDQUFDLFVBQVUsQ0FBQyxDQUFDO1lBQzVFLElBQUksQ0FBQyxRQUFRO2dCQUNaLE1BQU0sSUFBSSwwQkFBVyxDQUNwQix5RkFBeUYsRUFDekYseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztZQUNILE1BQU0sV0FBVyxHQUFHLFlBQVksQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFRLEVBQUUsRUFBRSxDQUFDLFFBQVEsRUFBRSxZQUFZLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7WUFDM0YsSUFBSSxDQUFDLFdBQVcsRUFBRSxDQUFDO2dCQUNsQixNQUFNLElBQUksMEJBQVcsQ0FDcEIsd0ZBQXdGLEVBQ3hGLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7WUFDSCxDQUFDO1lBQ0QsSUFBSSxVQUFVLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO2dCQUMzQixJQUFJLFlBQVksR0FBRyxDQUFDLE1BQU0sSUFBQSxvQ0FBeUIsRUFBQyxZQUFZLENBQUMsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQ3BGLElBQUksQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUUsQ0FBQyxZQUFZLENBQUMsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUUsQ0FBQyxXQUFXLEVBQUUsSUFBSSxLQUFLLFNBQVMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDM0csTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHNHQUFzRyxFQUN0Ryx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO2dCQUNILENBQUM7WUFDRixDQUFDO1FBQ0YsQ0FBQzthQUFNLElBQUksVUFBVSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztZQUNsQyxJQUFJLFlBQVksR0FBRyxDQUFDLE1BQU0sSUFBQSxvQ0FBeUIsRUFBQyxlQUFlLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3BHLElBQUksQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUUsQ0FBQyxZQUFZLENBQUMsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUUsQ0FBQyxXQUFXLEVBQUUsSUFBSSxLQUFLLFNBQVMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztnQkFDM0csTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHNHQUFzRyxFQUN0Ryx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1lBQ0gsQ0FBQztRQUNGLENBQUM7UUFFRCxJQUFJLElBQUksQ0FBQyxlQUFlLElBQUksSUFBSSxDQUFDLGVBQWUsS0FBSyxlQUFlLENBQUMsZUFBZSxFQUFFLENBQUM7WUFDdEYsSUFBSSxlQUFlLENBQUMsZUFBZSxFQUFFLENBQUM7Z0JBQ3JDLElBQUksYUFBYSxHQUFHLE1BQU0sSUFBQSwwQ0FBK0IsRUFBQyxlQUFlLENBQUMsZUFBZSxDQUFDLENBQUM7Z0JBQzNGLElBQUksYUFBYSxFQUFFLENBQUM7b0JBQ25CLDhGQUE4RjtvQkFDOUYsSUFDQyxhQUFhLENBQUMsS0FBSyxLQUFLLGVBQWUsQ0FBQyxFQUFFO3dCQUMxQyxhQUFhLENBQUMsSUFBSSxLQUFLLGVBQWUsQ0FBQyxFQUFFO3dCQUN6QyxhQUFhLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxlQUFlLENBQUMsRUFBRSxDQUFDLEVBQ2pELENBQUM7d0JBQ0Ysc0lBQXNJO3dCQUN0SSxNQUFNLElBQUksMEJBQVcsQ0FDcEIscUJBQXFCLGVBQWUsQ0FBQyxFQUFFLDRIQUE0SCxFQUNuSyx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO29CQUNILENBQUM7Z0JBQ0YsQ0FBQztZQUNGLENBQUM7UUFDRixDQUFDO1FBQ0QsTUFBTSxzQkFBc0IsR0FBRyxNQUFNLElBQUEsb0NBQXlCLEVBQUM7WUFDOUQsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLGVBQWUsQ0FBQyxFQUFFLEVBQUU7WUFDakMsSUFBSSxFQUFFO2dCQUNMLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSztnQkFDakIsbUJBQW1CLEVBQUUsSUFBSSxDQUFDLG1CQUFtQjtnQkFDN0MsWUFBWSxFQUFFLElBQUksQ0FBQyxZQUFZO2dCQUMvQixxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO2dCQUNqRCxhQUFhLEVBQUUsSUFBSSxDQUFDLGFBQWE7Z0JBQ2pDLGlCQUFpQixFQUFFLElBQUksQ0FBQyxpQkFBaUI7Z0JBQ3pDLEdBQUcsRUFBRSxJQUFJLENBQUMsR0FBRztnQkFDYixNQUFNLEVBQUUsSUFBSSxDQUFDLE1BQU07Z0JBQ25CLGFBQWEsRUFBRSxJQUFJLENBQUMsYUFBYTtnQkFDakMsZUFBZSxFQUFFLElBQUksQ0FBQyxlQUFlO2dCQUNyQyxTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7Z0JBQ3pCLGVBQWUsRUFBRSxJQUFJLENBQUMsZUFBZTtnQkFDckMsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO2dCQUM3QixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7Z0JBQzdCLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtnQkFDM0IsZUFBZSxFQUFFLElBQUksQ0FBQyxlQUFlO2FBQ3JDO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsMkJBQVksQ0FBQyxJQUFJLENBQUMseUNBQXlDLEdBQUcsc0JBQXNCLEVBQUUsRUFBRSxFQUFFO1lBQ3pGLFVBQVUsRUFBRSxzQkFBc0IsRUFBRSxFQUFFO1lBQ3RDLFlBQVksRUFBRSxzQkFBc0IsRUFBRSxLQUFLO1lBQzNDLFlBQVksRUFBRSxrQkFBa0I7WUFDaEMsU0FBUyxFQUFFLFFBQVE7WUFDbkIsR0FBRyxFQUFFO2dCQUNKLGNBQWMsRUFBRSxtQkFBbUIsRUFBRSxjQUFjO2dCQUNuRCxRQUFRLEVBQUUsbUJBQW1CLEVBQUUsUUFBUTtnQkFDdkMsVUFBVSxFQUFFLG1CQUFtQixFQUFFLFVBQVU7Z0JBQzNDLFFBQVEsRUFBRSxtQkFBbUIsRUFBRSxRQUFRO2dCQUN2QyxLQUFLLEVBQUUsc0JBQXNCLEVBQUUsS0FBSztnQkFDcEMsYUFBYSxFQUFFLHNCQUFzQixFQUFFLGFBQWE7Z0JBQ3BELFdBQVcsRUFBRSxzQkFBc0IsRUFBRSxXQUFXO2dCQUNoRCxXQUFXLEVBQUUsc0JBQXNCLEVBQUUsV0FBVztnQkFDaEQsR0FBRyxFQUFFLHNCQUFzQixFQUFFLEdBQUc7YUFDaEM7U0FDRCxDQUFDLENBQUM7UUFDSCxPQUFPLHNCQUFzQixDQUFDO0lBQy9CLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQXJTRCxrRUFxU0M7QUFFTSxLQUFLLFVBQVUsMkJBQTJCLENBQUMsZUFBZ0M7SUFDakYsSUFBSSxlQUFlLENBQUMsZUFBZSxFQUFFLENBQUM7UUFDckMsSUFBSSxhQUFhLEdBQUcsTUFBTSxJQUFBLDBDQUErQixFQUFDLGVBQWUsQ0FBQyxlQUFlLENBQUMsQ0FBQztRQUMzRixJQUFJLGFBQWEsRUFBRSxDQUFDO1lBQ25CLElBQUksYUFBYSxDQUFDLEtBQUssS0FBSyxlQUFlLENBQUMsRUFBRSxJQUFJLGFBQWEsQ0FBQyxJQUFJLEtBQUssZUFBZSxDQUFDLEVBQUUsRUFBRSxDQUFDO2dCQUM3RixNQUFNLElBQUksMEJBQVcsQ0FDcEIseUJBQXlCO29CQUN4QixlQUFlLENBQUMsRUFBRTtvQkFDbEIsMEpBQTBKLEVBQzNKLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7WUFDSCxDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsTUFBTSxJQUFBLHdDQUE2QixFQUFDO29CQUNuQyxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLGFBQWEsQ0FBQyxFQUFFO3FCQUNwQjtvQkFDRCxJQUFJLEVBQUU7d0JBQ0wsT0FBTyxFQUFFLGFBQWEsQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLEtBQUssZUFBZSxDQUFDLEVBQUUsQ0FBQztxQkFDdEU7aUJBQ0QsQ0FBQyxDQUFDO1lBQ0osQ0FBQztRQUNGLENBQUM7SUFDRixDQUFDO0lBQ0QsSUFBSSxzQkFBc0IsR0FBRyxNQUFNLElBQUEsb0NBQXlCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsZUFBZSxFQUFFLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQztJQUNyRywyQkFBWSxDQUFDLElBQUksQ0FBQyx5Q0FBeUMsR0FBRyxzQkFBc0IsRUFBRSxFQUFFLEVBQUU7UUFDekYsVUFBVSxFQUFFLHNCQUFzQixFQUFFLEVBQUU7UUFDdEMsWUFBWSxFQUFFLHNCQUFzQixFQUFFLEtBQUs7UUFDM0MsWUFBWSxFQUFFLGtCQUFrQjtRQUNoQyxTQUFTLEVBQUUsUUFBUTtRQUNuQixHQUFHLEVBQUU7WUFDSixjQUFjLEVBQUUsc0JBQXNCLEVBQUUsbUJBQW1CLEVBQUUsY0FBYztZQUMzRSxRQUFRLEVBQUUsc0JBQXNCLEVBQUUsbUJBQW1CLEVBQUUsUUFBUTtZQUMvRCxVQUFVLEVBQUUsc0JBQXNCLEVBQUUsbUJBQW1CLEVBQUUsVUFBVTtZQUNuRSxRQUFRLEVBQUUsc0JBQXNCLEVBQUUsbUJBQW1CLEVBQUUsUUFBUTtZQUMvRCxLQUFLLEVBQUUsc0JBQXNCLEVBQUUsS0FBSztZQUNwQyxhQUFhLEVBQUUsc0JBQXNCLEVBQUUsYUFBYTtZQUNwRCxXQUFXLEVBQUUsc0JBQXNCLEVBQUUsV0FBVztZQUNoRCxXQUFXLEVBQUUsc0JBQXNCLEVBQUUsV0FBVztZQUNoRCxHQUFHLEVBQUUsc0JBQXNCLEVBQUUsR0FBRztTQUNoQztLQUNELENBQUMsQ0FBQztJQUNILE9BQU8sc0JBQXNCLENBQUM7QUFDL0IsQ0FBQztBQTFDRCxrRUEwQ0M7QUFFTSxLQUFLLFVBQVUseUJBQXlCLENBQUMsSUFBNkI7SUFDNUUsSUFBSSxHQUFHO1FBQ04sS0FBSyxFQUFFLElBQUksQ0FBQyxLQUFLO1FBQ2pCLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtRQUNmLE9BQU8sRUFBRSxJQUFJLENBQUMsT0FBTztRQUNyQixPQUFPLEVBQUUsSUFBSSxDQUFDLE9BQU87S0FDckIsQ0FBQztJQUVGLElBQUksQ0FBQztRQUNKLElBQUksaUJBQWlCLEdBQUcsTUFBTSxJQUFBLDBDQUErQixFQUFDLENBQUMsR0FBRyxJQUFJLENBQUMsT0FBTyxFQUFFLElBQUksQ0FBQyxLQUFLLEVBQUUsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUM7UUFDeEcsSUFBSSxpQkFBaUIsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUN2QyxNQUFNLElBQUksMEJBQVcsQ0FDcEIsMEZBQTBGLEVBQzFGLHlCQUFVLENBQUMseUJBQXlCLENBQ3BDLENBQUM7UUFDSCxDQUFDO1FBQ0QsSUFBSSxpQkFBaUIsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUUsQ0FBQyxlQUFlLENBQUMsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7WUFDcEUsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLG9LQUFvSyxFQUNwSyx5QkFBVSxDQUFDLHlCQUF5QixDQUNwQyxDQUFDO1FBQ0gsQ0FBQztRQUNELElBQUksYUFBYSxHQUFHLE1BQU0sSUFBQSx3Q0FBNkIsRUFBQztZQUN2RCxJQUFJLEVBQUU7Z0JBQ0wsR0FBRyxJQUFJO2FBQ1A7U0FDRCxDQUFDLENBQUM7UUFDSCxNQUFNLElBQUEsd0NBQTZCLEVBQUM7WUFDbkMsS0FBSyxFQUFFO2dCQUNOLEVBQUUsRUFBRTtvQkFDSCxFQUFFLEVBQUUsaUJBQWlCLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUUsQ0FBQyxFQUFFLENBQUM7aUJBQ3hEO2FBQ0Q7WUFDRCxJQUFJLEVBQUU7Z0JBQ0wsZUFBZSxFQUFFLGFBQWEsQ0FBQyxFQUFFO2FBQ2pDO1NBQ0QsQ0FBQyxDQUFDO1FBRUgsMkJBQVksQ0FBQyxJQUFJLENBQUMsa0NBQWtDLEdBQUcsYUFBYSxFQUFFLEVBQUUsRUFBRTtZQUN6RSxVQUFVLEVBQUUsYUFBYSxFQUFFLEVBQUU7WUFDN0IsWUFBWSxFQUFFLHVCQUF1QjtZQUNyQyxTQUFTLEVBQUUsUUFBUTtTQUNuQixDQUFDLENBQUM7UUFFSCxPQUFPLGFBQWEsQ0FBQztJQUN0QixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUFoREQsOERBZ0RDO0FBRU0sS0FBSyxVQUFVLHlCQUF5QixDQUFDLGFBQWtDO0lBQ2pGLElBQUksQ0FBQztRQUNKLE1BQU0sRUFBRSxhQUFhLEVBQUUsb0JBQW9CLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3ZFLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixJQUFJLFFBQVEsR0FBRyxNQUFNLElBQUEsb0NBQXlCLEVBQUM7Z0JBQzlDLEtBQUssRUFBRTtvQkFDTixxQkFBcUIsRUFBRSxhQUFhLENBQUMsRUFBRTtvQkFDdkMsUUFBUSxFQUFFLElBQUk7aUJBQ2Q7YUFDRCxDQUFDLENBQUM7WUFFSCxJQUFJLFFBQVEsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQ3pCLE1BQU0sSUFBSSwwQkFBVyxDQUNwQiw2SEFBNkgsRUFDN0gseUJBQVUsQ0FBQyx5QkFBeUIsQ0FDcEMsQ0FBQztZQUNILENBQUM7WUFFRCxNQUFNLElBQUEsd0NBQTZCLEVBQ2xDO2dCQUNDLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUU7d0JBQ0gsRUFBRSxFQUFFLENBQUMsR0FBRyxhQUFhLENBQUMsT0FBTyxFQUFFLGFBQWEsQ0FBQyxLQUFLLEVBQUUsYUFBYSxDQUFDLElBQUksQ0FBQztxQkFDdkU7aUJBQ0Q7Z0JBQ0QsSUFBSSxFQUFFO29CQUNMLGVBQWUsRUFBRSxJQUFJO2lCQUNyQjthQUNELEVBQ0QsV0FBVyxDQUNYLENBQUM7WUFFRixNQUFNLElBQUEsc0NBQTJCLEVBQ2hDO2dCQUNDLEtBQUssRUFBRTtvQkFDTixxQkFBcUIsRUFBRSxhQUFhLENBQUMsRUFBRTtvQkFDdkMsUUFBUSxFQUFFLEtBQUs7aUJBQ2Y7YUFDRCxFQUNELFdBQVcsQ0FDWCxDQUFDO1lBRUYsTUFBTSxJQUFBLHdDQUE2QixFQUNsQztnQkFDQyx3SkFBd0o7Z0JBQ3hKLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsYUFBYSxDQUFDLEVBQUU7aUJBQ3BCO2FBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FBQztZQUNGLDJCQUFZLENBQUMsSUFBSSxDQUFDLGdDQUFnQyxHQUFHLGFBQWEsRUFBRSxFQUFFLEVBQUU7Z0JBQ3ZFLFVBQVUsRUFBRSxhQUFhLEVBQUUsRUFBRTtnQkFDN0IsWUFBWSxFQUFFLHVCQUF1QjtnQkFDckMsU0FBUyxFQUFFLFFBQVE7YUFDbkIsQ0FBQyxDQUFDO1lBQ0gsT0FBTztnQkFDTixhQUFhO2FBQ2IsQ0FBQztRQUNILENBQUMsRUFDRDtZQUNDLE9BQU8sRUFBRSxJQUFJO1lBQ2IsT0FBTyxFQUFFLEtBQUs7U0FDZCxDQUNELENBQUM7UUFFRixPQUFPLG9CQUFvQixDQUFDO0lBQzdCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQXRFRCw4REFzRUM7QUFFRDs7Ozs7Ozs7Ozs7O0dBWUc7QUFFSSxLQUFLLFVBQVUsNkJBQTZCLENBQUMsbUJBQXdDLEVBQUUsV0FBbUM7SUFDaEksSUFBSSxDQUFDO1FBQ0osSUFBSSxVQUFVLEdBQUcsTUFBTSxzQkFBc0IsQ0FBQyxtQkFBbUIsRUFBRSxXQUFXLENBQUMsQ0FBQztRQUNoRixJQUFJLFFBQVEsR0FBRyxtQkFBbUIsQ0FBQyxRQUFRLENBQUMsV0FBVyxFQUFFLENBQUM7UUFDMUQsSUFBSSxVQUFVLEVBQUUsQ0FBQztZQUNoQixNQUFNLFlBQVksR0FBbUIsRUFBRSxDQUFDO1lBQ3hDLFlBQVksQ0FBQyxJQUFJLENBQ2hCLElBQUEsb0NBQXlCLEVBQ3hCO2dCQUNDLElBQUksRUFBRTtvQkFDTCxLQUFLLEVBQUUsR0FBRyxRQUFRLHFEQUFxRDtvQkFDdkUsVUFBVSxFQUFFLE1BQU07b0JBQ2xCLFdBQVcsRUFBRSxXQUFXO29CQUN4QixXQUFXLEVBQUUsY0FBYztvQkFDM0IscUJBQXFCLEVBQUUsbUJBQW1CLENBQUMsRUFBRTtvQkFDN0MsR0FBRyxFQUFFLENBQUM7b0JBQ04sTUFBTSxFQUFFLElBQUk7b0JBQ1osYUFBYSxFQUNaLFFBQVEsS0FBSyxNQUFNO3dCQUNsQixDQUFDLENBQUMsb0dBQW9HO3dCQUN0RyxDQUFDLENBQUMsdUlBQXVJO29CQUMzSSxpQkFBaUIsRUFDaEIsUUFBUSxLQUFLLE1BQU07d0JBQ2xCLENBQUMsQ0FBQyxrQ0FBa0M7d0JBQ3BDLENBQUMsQ0FBQyxxRUFBcUU7aUJBQ3pFO2FBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FDRCxDQUFDO1lBRUYsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxvQ0FBeUIsRUFDeEI7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLEtBQUssRUFBRSxHQUFHLFFBQVEsMERBQTBEO29CQUM1RSxVQUFVLEVBQUUsV0FBVztvQkFDdkIsV0FBVyxFQUFFLFdBQVc7b0JBQ3hCLFdBQVcsRUFBRSxRQUFRO29CQUNyQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO29CQUM3QyxHQUFHLEVBQUUsQ0FBQztvQkFDTixNQUFNLEVBQUUsSUFBSTtvQkFDWixhQUFhLEVBQ1osUUFBUSxLQUFLLE1BQU07d0JBQ2xCLENBQUMsQ0FBQyx1Q0FBdUM7d0JBQ3pDLENBQUMsQ0FBQywwRUFBMEU7b0JBQzlFLGlCQUFpQixFQUNoQixRQUFRLEtBQUssTUFBTTt3QkFDbEIsQ0FBQyxDQUFDLHVDQUF1Qzt3QkFDekMsQ0FBQyxDQUFDLDBFQUEwRTtpQkFDOUU7YUFDRCxFQUNELFdBQVcsQ0FDWCxDQUNELENBQUM7WUFFRixZQUFZLENBQUMsSUFBSSxDQUNoQixJQUFBLG9DQUF5QixFQUN4QjtnQkFDQyxJQUFJLEVBQUU7b0JBQ0wsS0FBSyxFQUFFLEdBQUcsUUFBUSw0REFBNEQ7b0JBQzlFLFVBQVUsRUFBRSxLQUFLO29CQUNqQixXQUFXLEVBQUUsV0FBVztvQkFDeEIsV0FBVyxFQUFFLFFBQVE7b0JBQ3JCLHFCQUFxQixFQUFFLG1CQUFtQixDQUFDLEVBQUU7b0JBQzdDLFlBQVksRUFBRSxFQUFFO29CQUNoQixHQUFHLEVBQUUsQ0FBQztvQkFDTixNQUFNLEVBQUUsSUFBSTtvQkFDWixhQUFhLEVBQ1osUUFBUSxLQUFLLE1BQU07d0JBQ2xCLENBQUMsQ0FBQyx3Q0FBd0M7d0JBQzFDLENBQUMsQ0FBQywyRUFBMkU7b0JBQy9FLGlCQUFpQixFQUFFLEVBQUU7aUJBQ3JCO2FBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FDRCxDQUFDO1lBRUYsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxvQ0FBeUIsRUFDeEI7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLEtBQUssRUFBRSxHQUFHLFFBQVEsNkRBQTZEO29CQUMvRSxVQUFVLEVBQUUsS0FBSztvQkFDakIsV0FBVyxFQUFFLFNBQVM7b0JBQ3RCLFdBQVcsRUFBRSxRQUFRO29CQUNyQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO29CQUM3QyxHQUFHLEVBQUUsQ0FBQztvQkFDTixNQUFNLEVBQUUsSUFBSTtvQkFDWixhQUFhLEVBQ1osUUFBUSxLQUFLLE1BQU07d0JBQ2xCLENBQUMsQ0FBQyxpRkFBaUY7d0JBQ25GLENBQUMsQ0FBQyxvSEFBb0g7b0JBQ3hILGlCQUFpQixFQUFFLEVBQUU7aUJBQ3JCO2FBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FDRCxDQUFDO1lBRUYsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxvQ0FBeUIsRUFDeEI7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLEtBQUssRUFBRSxHQUFHLFFBQVEsK0RBQStEO29CQUNqRixVQUFVLEVBQUUsS0FBSztvQkFDakIsV0FBVyxFQUFFLFdBQVc7b0JBQ3hCLFdBQVcsRUFBRSxRQUFRO29CQUNyQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO29CQUM3QyxZQUFZLEVBQUUsRUFBRTtvQkFDaEIsR0FBRyxFQUFFLENBQUM7b0JBQ04sTUFBTSxFQUFFLElBQUk7b0JBQ1osYUFBYSxFQUNaLFFBQVEsS0FBSyxNQUFNO3dCQUNsQixDQUFDLENBQUMsOEJBQThCO3dCQUNoQyxDQUFDLENBQUMsaUVBQWlFO29CQUNyRSxpQkFBaUIsRUFBRSxFQUFFO2lCQUNyQjthQUNELEVBQ0QsV0FBVyxDQUNYLENBQ0QsQ0FBQztZQUNGLElBQUksV0FBVyxHQUFHLE1BQU0sY0FBSyxDQUFDLFNBQVMsQ0FBQyxTQUFTLENBQUM7Z0JBQ2pELEtBQUssRUFBRTtvQkFDTixJQUFJLEVBQUUsTUFBTTtvQkFDWixRQUFRLEVBQUUsbUJBQW1CLENBQUMsUUFBUTtpQkFDdEM7Z0JBQ0QsTUFBTSxFQUFFO29CQUNQLEVBQUUsRUFBRSxJQUFJO2lCQUNSO2FBQ0QsQ0FBQyxDQUFDO1lBQ0gsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxvQ0FBeUIsRUFDeEI7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLEtBQUssRUFBRSxHQUFHLFFBQVEsd0RBQXdEO29CQUMxRSxVQUFVLEVBQUUsU0FBUztvQkFDckIsV0FBVyxFQUFFLFNBQVM7b0JBQ3RCLFdBQVcsRUFBRSxjQUFjO29CQUMzQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO29CQUM3QyxZQUFZLEVBQUUsV0FBVyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxXQUFXLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUU7b0JBQ3RELEdBQUcsRUFBRSxDQUFDO29CQUNOLE1BQU0sRUFBRSxJQUFJO29CQUNaLGFBQWEsRUFDWixRQUFRLEtBQUssTUFBTTt3QkFDbEIsQ0FBQyxDQUFDLGdDQUFnQzt3QkFDbEMsQ0FBQyxDQUFDLG1FQUFtRTtvQkFDdkUsaUJBQWlCLEVBQUUsRUFBRTtpQkFDckI7YUFDRCxFQUNELFdBQVcsQ0FDWCxDQUNELENBQUM7WUFFRixZQUFZLENBQUMsSUFBSSxDQUNoQixJQUFBLG9DQUF5QixFQUN4QjtnQkFDQyxJQUFJLEVBQUU7b0JBQ0wsS0FBSyxFQUFFLEdBQUcsUUFBUSw2REFBNkQ7b0JBQy9FLFVBQVUsRUFBRSxNQUFNO29CQUNsQixXQUFXLEVBQUUsU0FBUztvQkFDdEIsV0FBVyxFQUFFLFlBQVk7b0JBQ3pCLHFCQUFxQixFQUFFLG1CQUFtQixDQUFDLEVBQUU7b0JBQzdDLEdBQUcsRUFBRSxDQUFDO29CQUNOLE1BQU0sRUFBRSxJQUFJO29CQUNaLGFBQWEsRUFDWixRQUFRLEtBQUssTUFBTTt3QkFDbEIsQ0FBQyxDQUFDLG1EQUFtRDt3QkFDckQsQ0FBQyxDQUFDLHNGQUFzRjtvQkFDMUYsaUJBQWlCLEVBQUUsRUFBRTtpQkFDckI7YUFDRCxFQUNELFdBQVcsQ0FDWCxDQUNELENBQUM7WUFFRixNQUFNLENBQ0wsaUJBQWlCLEVBQ2pCLHVCQUF1QixFQUN2Qix1QkFBdUIsRUFDdkIsd0JBQXdCLEVBQ3hCLDBCQUEwQixFQUMxQixvQkFBb0IsRUFDcEIsaUJBQWlCLEVBQ2pCLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO1lBRXBDLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQztnQkFDakIsSUFBQSw4QkFBbUIsRUFDbEI7b0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLFVBQVUsQ0FBQyxXQUFXLENBQUMsRUFBRSxFQUFFO29CQUN4QyxJQUFJLEVBQUUsRUFBRSxrQkFBa0IsRUFBRSxFQUFFLElBQUksRUFBRSxDQUFDLGlCQUFpQixDQUFDLEVBQUUsRUFBRSx1QkFBdUIsQ0FBQyxFQUFFLEVBQUUsaUJBQWlCLENBQUMsRUFBRSxDQUFDLEVBQUUsRUFBRTtpQkFDaEgsRUFDRCxXQUFXLENBQ1g7Z0JBQ0QsSUFBQSw4QkFBbUIsRUFDbEIsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsVUFBVSxDQUFDLE1BQU0sQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxrQkFBa0IsRUFBRSxFQUFFLElBQUksRUFBRSxDQUFDLHdCQUF3QixDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUUsRUFBRSxFQUM5RyxXQUFXLENBQ1g7Z0JBQ0QsSUFBQSw4QkFBbUIsRUFDbEIsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsVUFBVSxDQUFDLGtCQUFrQixDQUFDLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLGtCQUFrQixFQUFFLEVBQUUsSUFBSSxFQUFFLENBQUMsd0JBQXdCLENBQUMsRUFBRSxDQUFDLEVBQUUsRUFBRSxFQUFFLEVBQzFILFdBQVcsQ0FDWDtnQkFDRCxJQUFBLDhCQUFtQixFQUNsQjtvQkFDQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsVUFBVSxDQUFDLFNBQVMsQ0FBQyxFQUFFLEVBQUU7b0JBQ3RDLElBQUksRUFBRSxFQUFFLGtCQUFrQixFQUFFLEVBQUUsSUFBSSxFQUFFLENBQUMsb0JBQW9CLENBQUMsRUFBRSxFQUFFLGlCQUFpQixDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUU7aUJBQ3ZGLEVBQ0QsV0FBVyxDQUNYO2FBQ0QsQ0FBQyxDQUFDO1lBRUgsT0FBTztnQkFDTixpQkFBaUI7Z0JBQ2pCLHVCQUF1QjtnQkFDdkIsb0JBQW9CO2dCQUNwQix1QkFBdUI7Z0JBQ3ZCLHdCQUF3QjtnQkFDeEIsMEJBQTBCO2dCQUMxQixpQkFBaUI7YUFDakIsQ0FBQztRQUNILENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUFqT0Qsc0VBaU9DO0FBRUQ7Ozs7Ozs7Ozs7OztHQVlHO0FBRUksS0FBSyxVQUFVLHNCQUFzQixDQUFDLG1CQUF3QyxFQUFFLFdBQW1DO0lBQ3pILE1BQU0sWUFBWSxHQUFtQixFQUFFLENBQUM7SUFDeEMsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxpQ0FBc0IsRUFDckI7UUFDQyxLQUFLLEVBQUU7WUFDTixJQUFJLEVBQUUsUUFBUTtZQUNkLElBQUksRUFBRSxTQUFTO1lBQ2YsUUFBUSxFQUFFLG1CQUFtQixDQUFDLFFBQVE7WUFDdEMsV0FBVyxFQUFFLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixDQUFDLFVBQVUsRUFBRTtTQUNwRDtLQUNELEVBQ0QsV0FBVyxDQUNYLENBQ0QsQ0FBQztJQUNGLFlBQVksQ0FBQyxJQUFJLENBQ2hCLElBQUEsaUNBQXNCLEVBQ3JCLEVBQUUsS0FBSyxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxtQkFBbUIsQ0FBQyxRQUFRLEVBQUUsV0FBVyxFQUFFLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixDQUFDLFVBQVUsRUFBRSxFQUFFLEVBQUUsRUFDdkksV0FBVyxDQUNYLENBQ0QsQ0FBQztJQUNGLFlBQVksQ0FBQyxJQUFJLENBQ2hCLElBQUEsaUNBQXNCLEVBQ3JCO1FBQ0MsS0FBSyxFQUFFO1lBQ04sSUFBSSxFQUFFLG9CQUFvQjtZQUMxQixJQUFJLEVBQUUsUUFBUTtZQUNkLFFBQVEsRUFBRSxtQkFBbUIsQ0FBQyxRQUFRO1lBQ3RDLFdBQVcsRUFBRSxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsQ0FBQyxVQUFVLEVBQUU7U0FDcEQ7S0FDRCxFQUNELFdBQVcsQ0FDWCxDQUNELENBQUM7SUFDRixZQUFZLENBQUMsSUFBSSxDQUNoQixJQUFBLGlDQUFzQixFQUNyQjtRQUNDLEtBQUssRUFBRTtZQUNOLElBQUksRUFBRSxRQUFRO1lBQ2QsSUFBSSxFQUFFLFFBQVE7WUFDZCxRQUFRLEVBQUUsbUJBQW1CLENBQUMsUUFBUTtZQUN0QyxXQUFXLEVBQUUsRUFBRSxHQUFHLEVBQUUsbUJBQW1CLENBQUMsVUFBVSxFQUFFO1NBQ3BEO0tBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FDRCxDQUFDO0lBQ0YsSUFBSSxDQUFDLFdBQVcsRUFBRSxTQUFTLEVBQUUsa0JBQWtCLEVBQUUsTUFBTSxDQUFDLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO0lBQzNGLElBQUksQ0FBQyxXQUFXLElBQUksQ0FBQyxTQUFTLElBQUksQ0FBQyxrQkFBa0IsSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDO1FBQ2xFLE9BQU8sSUFBSSxDQUFDO0lBQ2IsQ0FBQztJQUNELE9BQU8sRUFBRSxXQUFXLEVBQUUsa0JBQWtCLEVBQUUsU0FBUyxFQUFFLE1BQU0sRUFBRSxDQUFDO0FBQy9ELENBQUM7QUFwREQsd0RBb0RDO0FBRUQsU0FBUyxrQkFBa0IsQ0FBQyxLQUFhO0lBQ3hDLE1BQU0sU0FBUyxHQUFHLE1BQU0sQ0FBQyxNQUFNLENBQUMsb0JBQU0sQ0FBQyxZQUFZLENBQUMsQ0FBQztJQUNyRCxLQUFLLElBQUksUUFBUSxJQUFJLFNBQVMsRUFBRSxDQUFDO1FBQ2hDLElBQ0MsS0FBSyxDQUFDLFVBQVUsQ0FBQyxHQUFHLFFBQVEsQ0FBQyxXQUFXLEVBQUUsc0JBQXNCLENBQUM7WUFDakUsS0FBSyxDQUFDLFVBQVUsQ0FBQyxHQUFHLFFBQVEsQ0FBQyxXQUFXLEVBQUUsc0JBQXNCLENBQUM7WUFDakUsS0FBSyxDQUFDLFVBQVUsQ0FBQyxHQUFHLFFBQVEsQ0FBQyxXQUFXLEVBQUUsaURBQWlELENBQUM7WUFDNUYsS0FBSyxDQUFDLFVBQVUsQ0FBQyxHQUFHLFFBQVEsQ0FBQyxXQUFXLEVBQUUsa0RBQWtELENBQUMsRUFDNUYsQ0FBQztZQUNGLE9BQU8sS0FBSyxDQUFDO1FBQ2QsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLElBQUksQ0FBQztBQUNiLENBQUMifQ==