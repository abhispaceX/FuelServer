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
//!CREATING MSGPOLICY VERIFY CAREFULLY
async function handleMessagingPolicyCreate(communicationPolicy, data, transaction) {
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
                isTopicUnique: (data.isTopicUnique === undefined || data.isTopicUnique === null) ? true : data.isTopicUnique,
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
                isTopicUnique: (e.isTopicUnique === undefined || e.isTopicUnique === null) ? true : e.isTopicUnique,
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
                            matches[i].split("}").length === 2) {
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
                            matches[i].split("}").length === 2) {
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