"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateBaseParameters = exports.generateBaseMessagingPolicies = exports.handleSessionConfigDelete = exports.handleSessionConfigCreate = exports.handleMessagingPolicyDelete = exports.handleMessagingPolicyUpdate = exports.handleMessagingPolicyCreateMany = exports.handleMessagingPolicyCreate = exports.handleCommunicationPolicyUpdate = exports.handleCommunicationPolicyCreateMany = exports.handleCommunicationPolicyCreate = void 0;
const action_1 = require("./action");
const services_1 = require("../../data/services");
const srvc_sessionConfig_1 = require("../../data/services/srvc-sessionConfig");
const prisma_1 = require("../../data/prisma");
const srvc_mgSession_1 = require("../../data/services/srvc-mgSession");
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
                throw new Error("Invalid Item Type Id, This Item Type does not exist.");
            }
            if ((!data.centric || data.centric === "TOPIC" || data.centric === "HYBRID")) {
                if (!data.messageStructure)
                    throw new Error(`Provide message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`);
                if (!data.confMessageStructure)
                    throw new Error(`Provide confirmation message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`);
            }
            if ((data.centric === "PAYLOAD" || data.centric === "HYBRID")) {
                if (!data.payloadCentricMessageStructure)
                    throw new Error(`Provide message structure for centric type ${data.centric}.`);
                if (!data.payloadCentricConfMessageStructure)
                    throw new Error(`Provide confirmation message structure for centric type ${data.centric}.`);
            }
            if (data.protocol === "HTTP") {
                data.messageStructure = "@{payload}";
                data.confMessageStructure = "@{payload}";
            }
            else if ((data.confMessageStructure && !data.confMessageStructure.match("@{transactionId}")) || (data.payloadCentricConfMessageStructure && !data.payloadCentricConfMessageStructure.match("@{transactionId}"))) {
                throw new Error("There is no @{transactionId} kept in confirmation message structure.");
            }
            const communicationPolicy = await (0, services_1.srvcCommunicationPolicyCreate)({ data: { ...data, organizationId: organizationId, vendorId: itemType.vendorId, version: 1.0 } }, transaction);
            if (communicationPolicy.isFirmwareControlled) {
                baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
            }
            return {
                communicationPolicy,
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
 * @name handleCommunicationPolicyCreate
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
                    throw new Error("Invalid Item Type Id, This Item Type does not exist.");
                }
                if ((!e.centric || e.centric === "TOPIC" || e.centric === "HYBRID")) {
                    if (!e.messageStructure)
                        throw new Error(`Provide message structure for centric type ${e.centric ? e.centric : "TOPIC"}.`);
                    if (!e.confMessageStructure)
                        throw new Error(`Provide confirmation message structure for centric type ${e.centric ? e.centric : "TOPIC"}.`);
                }
                if ((e.centric === "PAYLOAD" || e.centric === "HYBRID")) {
                    if (!e.payloadCentricMessageStructure)
                        throw new Error(`Provide message structure for centric type ${e.centric}.`);
                    if (!e.payloadCentricConfMessageStructure)
                        throw new Error(`Provide confirmation message structure for centric type ${e.centric}.`);
                }
                if (e.protocol === "HTTP") {
                    e.messageStructure = "@{payload}";
                    e.confMessageStructure = "@{payload}";
                }
                else if ((e.confMessageStructure && !e.confMessageStructure.match("@{transactionId}")) || (e.payloadCentricConfMessageStructure && !e.payloadCentricConfMessageStructure.match("@{transactionId}"))) {
                    throw new Error("There is no @{transactionId} kept in confirmation message structure.");
                }
                const communicationPolicy = await (0, services_1.srvcCommunicationPolicyCreate)({ data: { ...e, vendorId: itemType.vendorId, organizationId: organizationId, version: 1.0 } }, transaction);
                let baseMessagingPolicies;
                if (communicationPolicy.isFirmwareControlled) {
                    baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
                }
                return {
                    communicationPolicy,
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
        communicationPolicies.map((communicationPolicy) => {
            if (communicationPolicy.status === "fulfilled") {
                (0, services_1.srvcCommunicationPolicyCache)({
                    communicationPolicy: communicationPolicy.value.communicationPolicy,
                    baseMessagingPolicies: communicationPolicy.value.baseMessagingPolicies,
                }, "CREATE_MANY");
            }
        });
        return communicationPolicies;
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
            throw new Error("Invalid Item Type Id, This Item Type does not exist.");
        }
        if ((!data.centric || data.centric === "TOPIC" || data.centric === "HYBRID")) {
            if (!data.messageStructure)
                throw new Error(`Provide message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`);
            if (!data.confMessageStructure)
                throw new Error(`Provide confirmation message structure for centric type ${data.centric ? data.centric : "TOPIC"}.`);
        }
        if ((data.centric === "PAYLOAD" || data.centric === "HYBRID")) {
            if (!data.payloadCentricMessageStructure)
                throw new Error(`Provide message structure for centric type ${data.centric}.`);
            if (!data.payloadCentricConfMessageStructure)
                throw new Error(`Provide confirmation message structure for centric type ${data.centric}.`);
        }
        if (communicationPolicy) {
            //! change
            data.messageStructure = "@{payload}";
            data.confMessageStructure = "@{payload}";
        }
        else if ((data.confMessageStructure && !data.confMessageStructure.match("@{transactionId}")) || (data.payloadCentricConfMessageStructure && !data.payloadCentricConfMessageStructure.match("@{transactionId}"))) {
            throw new Error("There is no @{transactionId} kept in confirmation message structure.");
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
            throw new Error(`Item Type does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`);
        }
    }
    const updatedCommunicationPolicy = await (0, services_1.srvcCommunicationPolicyUpdate)({
        where: { id: communicationPolicy.id },
        data: { ...data },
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
    let protocol = communicationPolicy?.protocol.toLowerCase();
    try {
        if (!data.topic.startsWith(`${protocol}/device/@{deviceId}/`) && !data.topic.startsWith(`${protocol}/group/@{groupName}/`) && !data.topic.startsWith(`${protocol}/device/@{operation.removeQuotes(@{deviceId})}/`) && !data.topic.startsWith(`${protocol}/device/@{operation.removeQuotes(@{groupName})}/`)) {
            data.topic = `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/` + data.topic;
        }
        if (communicationPolicy.Messages &&
            communicationPolicy.Messages.filter((e) => {
                return e.topic === data.topic;
            }).length > 0)
            throw new Error("Communication Policy already has this Messaging Policy Topic Registered");
        let messagePolicyTypes = communicationPolicy.Messages?.map((e) => e.policyType);
        if ((data.policyType === "SYNC" && messagePolicyTypes?.includes("SYNC")) ||
            (data.policyType === "BOOT" && messagePolicyTypes?.includes("BOOT"))) {
            throw new Error("Messaging Policy Type already exists in this Communication Policy.");
        }
        let parameters = [];
        if (data.payloadFormat && (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") && communicationPolicy.messageStructure !== "@{payload}") || ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") && communicationPolicy.payloadCentricMessageStructure !== "@{payload}"))) {
            let messageStructure = (communicationPolicy.messageStructure && (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))) ? communicationPolicy.messageStructure : "";
            messageStructure = (communicationPolicy.payloadCentricMessageStructure && (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))) ? communicationPolicy.payloadCentricMessageStructure : messageStructure;
            let communicationPolicyTemplate = messageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
            let string = data.payloadFormat;
            let matches = (0, action_1.extractNestedStrings)(string);
            for (let i = 0; i < matches.length; ++i) {
                if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length >= 2) {
                    let result = i + "";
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
                    throw new Error("Invalid payload structure has been sent");
                }
            }
        }
        if (data.confPayloadFormat && (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") && communicationPolicy.confMessageStructure !== "@{payload}") || ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") && communicationPolicy.payloadCentricConfMessageStructure !== "@{payload}"))) {
            let confMessageStructure = (communicationPolicy.confMessageStructure && (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))) ? communicationPolicy.confMessageStructure : "";
            confMessageStructure = (communicationPolicy.payloadCentricConfMessageStructure && (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))) ? communicationPolicy.payloadCentricConfMessageStructure : confMessageStructure;
            let communicationPolicyTemplate = confMessageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
            let string = data.confPayloadFormat;
            let matches = (0, action_1.extractNestedStrings)(string);
            for (let i = 0; i < matches.length; ++i) {
                if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length >= 2) {
                    let result = i + "";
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
                    throw new Error("Invalid payload structure has been sent");
                }
            }
        }
        // if (data.payloadFormat) {
        // 	let payloadMessage = "";
        // 	if (communicationPolicy.messageStructure !== "@{payload}") {
        // 		let messagingPolicyPayloadTemplate = JSON.parse(
        // 			data.payloadFormat.replace(paramRegex, (match) => `"${match}"`).replace(deviceRegex, (match) => `"${match}"`)
        // 		);
        // 		let communicationPolicyTemplate = communicationPolicy.messageStructure
        // 			.replace(paramRegex, (match) => `"${match}"`)
        // 			.replace(deviceRegex, (match) => `"${match}"`);
        // 		let extractedPayload: any = undefined;
        // 		if (communicationPolicyTemplate.includes('..."@{payload}"')) {
        // 			extractedPayload = processSpreadOfPayload(
        // 				communicationPolicyTemplate,
        // 				messagingPolicyPayloadTemplate,
        // 				communicationPolicy.messageFormat || "JSON"
        // 			);
        // 		} else {
        // 			extractedPayload = extractDataFromObjectTemplate(
        // 				JSON.parse(communicationPolicyTemplate),
        // 				messagingPolicyPayloadTemplate,
        // 				deviceRegex,
        // 				extractData
        // 			);
        // 		}
        // 		for (let key in extractedPayload) {
        // 			if (!extractedPayload[key][1]) {
        // 				throw new Error("Invalid payload structure has been sent");
        // 			}
        // 		}
        // 		payloadMessage = JSON.stringify(extractedPayload["payload"][1])
        // 			.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
        // 			.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1));
        // 	} else {
        // 		payloadMessage = data.payloadFormat;
        // 	}
        // 	if (payloadMessage.match("@{transactionId}")) {
        // 		throw new Error(
        // 			"@{transactionId} cannot be used in messaging policy @{payload}. If you want to use it, then add it in communicationPolicy messageStructure."
        // 		);
        // 	}
        // 	let matched = payloadMessage.match(/\$\{([^}]+)\}/g);
        // 	if (matched && matched.length > 0) {
        // 		if (!data.parameterIds) {
        // 			throw new Error("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.");
        // 		}
        // 		parameters = matched.map((e) => e.slice(2, -1));
        // 	}
        // }
        // if (data.confPayloadFormat) {
        // 	let payloadMessage = "";
        // 	if (communicationPolicy.confMessageStructure !== "@{payload}") {
        // 		let conf = quotePayloadTemplateValues(data.confPayloadFormat).result;
        // 		let messagingPolicyPayloadTemplate = JSON.parse(quotePayloadTemplateValues(data.confPayloadFormat).result);
        // 		let communicationPolicyTemplate = communicationPolicy.confMessageStructure
        // 			.replace(paramRegex, (match) => `"${match}"`)
        // 			.replace(deviceRegex, (match) => `"${match}"`);
        // 		let extractedPayload: any = undefined;
        // 		if (communicationPolicyTemplate.includes('..."@{payload}"')) {
        // 			extractedPayload = processSpreadOfPayload(
        // 				communicationPolicyTemplate,
        // 				messagingPolicyPayloadTemplate,
        // 				communicationPolicy.messageFormat || "JSON"
        // 			);
        // 		} else {
        // 			extractedPayload = extractDataFromObjectTemplate(
        // 				JSON.parse(communicationPolicyTemplate),
        // 				messagingPolicyPayloadTemplate,
        // 				deviceRegex,
        // 				extractData
        // 			);
        // 		}
        // 		for (let key in extractedPayload) {
        // 			if (!extractedPayload[key][1]) {
        // 				throw new Error("Invalid payload structure has been sent");
        // 			}
        // 		}
        // 		payloadMessage = JSON.stringify(extractedPayload["payload"][1])
        // 			.replace(paramWithQuotesRegex, (match) => match.slice(1, -1))
        // 			.replace(deviceWithQuotesRegex, (match) => match.slice(1, -1));
        // 	} else {
        // 		payloadMessage = data.confPayloadFormat;
        // 	}
        // 	if (payloadMessage.match("@{transactionId}")) {
        // 		throw new Error(
        // 			"@{transactionId} cannot be used in messaging policy @{payload}. If you want to use it, then add it outside the @{payload} space."
        // 		);
        // 	}
        // 	let matched = payloadMessage.match(/\$\{([^}]+)\}/g);
        // 	if (matched && matched.length > 0) {
        // 		parameters = matched.map((e) => e.slice(2, -1));
        // 	}
        // }
        parameters = [...new Set(parameters)];
        if (data.parameterIds) {
            const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
            if (!itemType)
                throw new Error("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.");
            const allIncluded = data.parameterIds.every((val) => itemType?.parameterIds.includes(val));
            if (!allIncluded) {
                throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
            }
            if (parameters.length) {
                let dbParameters = (await (0, services_1.srvcParameterReadManyById)(data.parameterIds)).filter((e) => e);
                if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === parameter))) {
                    throw new Error("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.");
                }
            }
        }
        else if (parameters.length > 0) {
            throw new Error("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.");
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
        throw new Error("There are more than 1 messaging policy that has SYNC policy type. You are only allowed to send a maximum of 1 SYNC Message.");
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
                if (!e.topic.startsWith(`${protocol}/device/@{deviceId}/`) && !e.topic.startsWith(`${protocol}/group/@{groupName}/`) && !e.topic.startsWith(`${protocol}/device/@{operation.removeQuotes(@{deviceId})}/`) && !e.topic.startsWith(`${protocol}/device/@{operation.removeQuotes(@{groupName})}/`)) {
                    e.topic = `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/` + e.topic;
                }
                if (communicationPolicy.Messages &&
                    communicationPolicy.Messages.filter((message) => {
                        return e.topic === message.topic;
                    }).length > 0)
                    throw new Error("Communication Policy already has this Messaging Policy Topic Registered");
                let messagePolicyTypes = communicationPolicy.Messages?.map((e) => e.policyType);
                if ((e.policyType === "SYNC" && messagePolicyTypes?.includes("SYNC")) ||
                    (e.policyType === "BOOT" && messagePolicyTypes?.includes("BOOT"))) {
                    throw new Error("Messaging Policy Type already exists in this Communication Policy.");
                }
                let parameters = [];
                if (e.payloadFormat && (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") && communicationPolicy.messageStructure !== "@{payload}") || ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") && communicationPolicy.payloadCentricMessageStructure !== "@{payload}"))) {
                    let messageStructure = (communicationPolicy.messageStructure && (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && e?.isTopicUnique))) ? communicationPolicy.messageStructure : "";
                    messageStructure = (communicationPolicy.payloadCentricMessageStructure && (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !e?.isTopicUnique))) ? communicationPolicy.payloadCentricMessageStructure : messageStructure;
                    let communicationPolicyTemplate = messageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
                    let string = e.payloadFormat;
                    let matches = (0, action_1.extractNestedStrings)(string);
                    for (let i = 0; i < matches.length; ++i) {
                        if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) &&
                            matches[i].split("}").length >= 2) {
                            let result = i + "";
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
                            throw new Error("Invalid payload structure has been sent");
                        }
                    }
                }
                if (e.confPayloadFormat && (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") && communicationPolicy.confMessageStructure !== "@{payload}") || ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") && communicationPolicy.payloadCentricConfMessageStructure !== "@{payload}"))) {
                    let confMessageStructure = (communicationPolicy.confMessageStructure && (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && e?.isTopicUnique))) ? communicationPolicy.confMessageStructure : "";
                    confMessageStructure = (communicationPolicy.payloadCentricConfMessageStructure && (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !e?.isTopicUnique))) ? communicationPolicy.payloadCentricConfMessageStructure : confMessageStructure;
                    let communicationPolicyTemplate = confMessageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
                    let string = e.confPayloadFormat;
                    let matches = (0, action_1.extractNestedStrings)(string);
                    for (let i = 0; i < matches.length; ++i) {
                        if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) &&
                            matches[i].split("}").length >= 2) {
                            let result = i + "";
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
                            throw new Error("Invalid payload structure has been sent");
                        }
                    }
                }
                parameters = [...new Set(parameters)];
                if (e.parameterIds) {
                    const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
                    if (!itemType)
                        throw new Error("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.");
                    const allIncluded = e.parameterIds.every((val) => itemType?.parameterIds.includes(val));
                    if (!allIncluded) {
                        throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
                    }
                    if (parameters.length) {
                        let dbParameters = (await (0, services_1.srvcParameterReadManyById)(e.parameterIds)).filter((e) => e);
                        if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === parameter))) {
                            throw new Error("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.");
                        }
                    }
                }
                else if (parameters.length > 0) {
                    throw new Error("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.");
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
        isTopicUnique: (data.isTopicUnique === undefined || data.isTopicUnique === null) ? true : data.isTopicUnique,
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
        if (!data.topic.startsWith(`${protocol}/device/@{deviceId}/`) && !data.topic.startsWith(`${protocol}/group/@{groupName}/`) && !data.topic.startsWith(`${protocol}/device/@{operation.removeQuotes(@{deviceId})}/`) && !data.topic.startsWith(`${protocol}/device/@{operation.removeQuotes(@{groupName})}/`)) {
            data.topic = `${protocol}/device/@{operation.removeQuotes(@{deviceId})}/` + data.topic;
        }
        if (communicationPolicy.Messages &&
            communicationPolicy.Messages.filter((e) => {
                return e.topic === data.topic;
            }).length > 0)
            throw new Error("Communication Policy already has this Messaging Policy Topic Registered");
        let messagePolicyTypes = communicationPolicy.Messages?.filter((e) => e.id !== messagingPolicy.id).map((e) => e.policyType);
        if ((data.policyType === "SYNC" && messagePolicyTypes?.includes("SYNC")) ||
            (data.policyType === "BOOT" && messagePolicyTypes?.includes("BOOT"))) {
            throw new Error("Messaging Policy Type already exists in this Communication Policy.");
        }
        let parameters = [];
        if (data.payloadFormat && (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") && communicationPolicy.messageStructure !== "@{payload}") || ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") && communicationPolicy.payloadCentricMessageStructure !== "@{payload}"))) {
            let messageStructure = (communicationPolicy.messageStructure && (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))) ? communicationPolicy.messageStructure : "";
            messageStructure = (communicationPolicy.payloadCentricMessageStructure && (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))) ? communicationPolicy.payloadCentricMessageStructure : messageStructure;
            let communicationPolicyTemplate = messageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
            let string = data.payloadFormat;
            let matches = (0, action_1.extractNestedStrings)(string);
            for (let i = 0; i < matches.length; ++i) {
                if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length === 2) {
                    let result = i + "";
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
                    throw new Error("Invalid payload structure has been sent");
                }
            }
        }
        if (data.confPayloadFormat && (((communicationPolicy.centric === "TOPIC" || communicationPolicy.centric === "HYBRID") && communicationPolicy.confMessageStructure !== "@{payload}") || ((communicationPolicy.centric === "PAYLOAD" || communicationPolicy.centric === "HYBRID") && communicationPolicy.payloadCentricConfMessageStructure !== "@{payload}"))) {
            let confMessageStructure = (communicationPolicy.confMessageStructure && (communicationPolicy.centric === "TOPIC" || (communicationPolicy.centric === "HYBRID" && data?.isTopicUnique))) ? communicationPolicy.confMessageStructure : "";
            confMessageStructure = (communicationPolicy.payloadCentricConfMessageStructure && (communicationPolicy.centric === "PAYLOAD" || (communicationPolicy.centric === "HYBRID" && !data?.isTopicUnique))) ? communicationPolicy.payloadCentricConfMessageStructure : confMessageStructure;
            let communicationPolicyTemplate = confMessageStructure.replace(action_1.deviceRegex, (match) => `"${match}"`);
            let string = data.confPayloadFormat;
            let matches = (0, action_1.extractNestedStrings)(string);
            for (let i = 0; i < matches.length; ++i) {
                if ((matches[i].split("@{").length === 2 || matches[i].split("${").length === 2) && matches[i].split("}").length === 2) {
                    let result = i + "";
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
                    throw new Error("Invalid payload structure has been sent");
                }
            }
        }
        if (parameterIds && parameterIds.length > 0) {
            const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
            if (!itemType)
                throw new Error("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.");
            const allIncluded = parameterIds.every((val) => itemType?.parameterIds.includes(val));
            if (!allIncluded) {
                throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
            }
            if (parameters.length) {
                let dbParameters = (await (0, services_1.srvcParameterReadManyById)(parameterIds)).filter((e) => e);
                if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === parameter))) {
                    throw new Error("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.");
                }
            }
        }
        else if (parameters.length > 0) {
            throw new Error("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.");
        }
        parameters = [...new Set(parameters)];
        if (parameterIds && parameterIds.length > 0) {
            const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
            if (!itemType)
                throw new Error("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.");
            const allIncluded = parameterIds.every((val) => itemType?.parameterIds.includes(val));
            if (!allIncluded) {
                throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
            }
            if (parameters.length > 0) {
                let dbParameters = (await (0, services_1.srvcParameterReadManyById)(parameterIds)).filter((e) => e);
                if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === parameter))) {
                    throw new Error("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.");
                }
            }
        }
        else if (parameters.length > 0) {
            let dbParameters = (await (0, services_1.srvcParameterReadManyById)(messagingPolicy.parameterIds)).filter((e) => e);
            if (!parameters.every((parameter) => dbParameters.find((dbParameter) => dbParameter?.name === parameter))) {
                throw new Error("PayloadFormat contains illegal parameters. If you wish to use them, add those parameters to payload.");
            }
        }
        if (data.sessionConfigId && data.sessionConfigId !== messagingPolicy.sessionConfigId) {
            if (messagingPolicy.sessionConfigId) {
                let sessionConfig = await (0, srvc_sessionConfig_1.srvcSessionConfigReadById)(messagingPolicy.sessionConfigId);
                if (sessionConfig) {
                    //! This check is to see if the messaging policy actually belongs to the sessionConfig or not.
                    if (sessionConfig.start === messagingPolicy.id ||
                        sessionConfig.stop === messagingPolicy.id ||
                        sessionConfig.update.includes(messagingPolicy.id)) {
                        //! If update logic for sessionConfig is incorrect, implement transaction and then remove id from session config update using that Id.
                        throw new Error(`Messaging Policy: ${messagingPolicy.id} is part of a session config's messaging policy. Either change the messaging policy or delete the session config document.`);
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
        return updatedMessagingPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.handleMessagingPolicyUpdate = handleMessagingPolicyUpdate;
async function handleMessagingPolicyDelete(messagingPolicy) {
    if (messagingPolicy.sessionConfigId) {
        let sessionConfig = await (0, srvc_sessionConfig_1.srvcSessionConfigReadById)(messagingPolicy.sessionConfigId);
        if (sessionConfig) {
            if (sessionConfig.start === messagingPolicy.id || sessionConfig.stop === messagingPolicy.id) {
                throw new Error("This Messaging Policy [" +
                    messagingPolicy.id +
                    "] belongs to a Start/Stop message of a sessionConfig. To delete this messaging policy, remove the messaging policy from the sessionConfig it belongs to.");
            }
            else {
                await (0, srvc_sessionConfig_1.srvcSessionConfigUpdate)({
                    where: {
                        id: sessionConfig.id,
                    },
                    data: {
                        update: sessionConfig.update.filter((e) => e !== messagingPolicy.id),
                    },
                });
            }
        }
    }
    let deletedMessagingPolicy = await (0, services_1.srvcMessagingPolicyDelete)({ where: { id: messagingPolicy?.id } });
    return deletedMessagingPolicy;
}
exports.handleMessagingPolicyDelete = handleMessagingPolicyDelete;
async function handleSessionConfigCreate(data) {
    data = {
        start: data.start,
        stop: data.stop,
        timeout: data.timeout,
        update: data.update,
    };
    try {
        let messagingPolicies = await (0, services_1.srvcMessagingPolicyReadManyById)([...data.update, data.start, data.stop]);
        if (messagingPolicies.find((e) => !e)) {
            throw new Error("Session Config: There are one or many messaging policy ids that don't exist in database!");
        }
        if (messagingPolicies.filter((e) => e.sessionConfigId).length > 0) {
            throw new Error("Session Config: There are one or more messaging policies that belong to a sessionConfig. Either change the messaging policy or delete the session config document.");
        }
        let sessionConfig = await (0, srvc_sessionConfig_1.srvcSessionConfigCreate)({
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
            let sessions = await transaction.session.findMany({
                where: {
                    sessionConfigId: sessionConfig.id,
                    isActive: true,
                },
            });
            if (sessions.length > 0) {
                throw new Error("Session Config: There are one or many active sessions using this sessionConfig. Cannot delete until they end their session!");
            }
            await (0, services_1.srvcMessagingPolicyUpdateMany)({
                where: {
                    id: {
                        in: [...sessionConfig.update, sessionConfig.start, sessionConfig.stop],
                    },
                },
                data: {
                    sessionConfigId: null,
                },
            }, transaction);
            await (0, srvc_mgSession_1.srvcSessionDeleteMany)({
                where: {
                    sessionConfigId: sessionConfig.id,
                    isActive: false,
                },
            }, transaction);
            await (0, srvc_sessionConfig_1.srvcSessionConfigDelete)({
                //! If all sessions are not deleted, prisma will throw an error when I try deleting sessionConfig. Later try processing that error into another message.
                where: {
                    id: sessionConfig.id,
                },
            }, transaction);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWNvbW11bmljYXRpb25Qb2xpY3kudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EscUNBVWtCO0FBQ2xCLGtEQWdCNkI7QUFDN0IsK0VBS2dEO0FBR2hELDhDQUEwQztBQUMxQyx1RUFBMkU7QUFnRTNFOzs7Ozs7Ozs7OztHQVdHO0FBRUksS0FBSyxVQUFVLCtCQUErQixDQUFDLElBQW1DLEVBQUUsY0FBc0I7SUFDaEgsSUFBSSxDQUFDO1FBQ0osSUFBSSxHQUFHO1lBQ04sb0JBQW9CLEVBQUUsSUFBSSxDQUFDLG9CQUFvQjtZQUMvQyxVQUFVLEVBQUUsSUFBSSxDQUFDLFVBQVU7WUFDM0IsSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJO1lBQ2YsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLGFBQWEsRUFBRSxJQUFJLENBQUMsYUFBYTtZQUNqQyxnQkFBZ0IsRUFBRSxJQUFJLENBQUMsZ0JBQWdCO1lBQ3ZDLG9CQUFvQixFQUFFLElBQUksQ0FBQyxvQkFBb0I7WUFDL0Msa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtZQUMzQyw4QkFBOEIsRUFBRSxJQUFJLENBQUMsOEJBQThCO1lBQ25FLGtDQUFrQyxFQUFFLElBQUksQ0FBQyxrQ0FBa0M7WUFDM0Usb0JBQW9CLEVBQUUsSUFBSSxDQUFDLG9CQUFvQixJQUFJLEVBQUU7WUFDckQsT0FBTyxFQUFFLElBQUksQ0FBQyxPQUFPLElBQUksT0FBTztTQUNoQyxDQUFDO1FBQ0YsTUFBTSxFQUFFLG1CQUFtQixFQUFFLHFCQUFxQixFQUFFLFFBQVEsRUFBRSxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDeEYsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLElBQUkscUJBQXFCLENBQUM7WUFDMUIsTUFBTSxRQUFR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