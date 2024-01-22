"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateBaseParameters = exports.generateBaseMessagingPolicies = exports.handleSessionConfigDelete = exports.handleSessionConfigCreate = exports.handleMessagingPolicyUpdate = exports.handleMessagingPolicyCreateMany = exports.handleMessagingPolicyCreate = exports.handleCommunicationPolicyUpdate = exports.handleCommunicationPolicyCreateMany = exports.handleCommunicationPolicyCreate = void 0;
const services_1 = require("../../data/services");
const prisma_1 = require("../../data/prisma");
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
async function handleCommunicationPolicyCreate(data, req) {
    try {
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
        data = {
            isFirmwareControlled: data.isFirmwareControlled,
            itemTypeId: data.itemTypeId,
            name: data.name,
            protocol: data.protocol,
            messageFormat: data.messageFormat,
            messageStructure: data.messageStructure,
            confMessageStructure: data.confMessageStructure,
            defaultConfMessage: data.defaultConfMessage,
        };
        const { communicationPolicy, baseMessagingPolicies, itemType } = await prisma_1.mongo.$transaction(async (transaction) => {
            const itemType = await (0, services_1.srvcItemTypeReadById)(data.itemTypeId);
            if (!itemType) {
                throw new Error("Invalid Item Type Id, This Item Type does not exist.");
            }
            const communicationPolicy = await (0, services_1.srvcCommunicationPolicyCreate)({ data: { ...data, organizationId: req.organization.id, vendorId: itemType.vendorId, version: 1.0 } }, transaction);
            let baseMessagingPolicies;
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
async function handleCommunicationPolicyCreateMany(data, req) {
    try {
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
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
                };
                const itemType = await (0, services_1.srvcItemTypeReadById)(e.itemTypeId);
                if (!itemType) {
                    throw new Error("Invalid Item Type Id, This Item Type does not exist.");
                }
                const communicationPolicy = await (0, services_1.srvcCommunicationPolicyCreate)({ data: { ...e, vendorId: itemType.vendorId, organizationId: req.organization.id, version: 1.0 } }, transaction);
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
    };
    if (data.itemTypeId) {
        const itemType = await (0, services_1.srvcItemTypeReadById)(data.itemTypeId);
        if (!itemType) {
            throw new Error("Invalid Item Type Id, This Item Type does not exist.");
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
    };
    let protocol = communicationPolicy?.protocol.toLowerCase();
    try {
        if (!data.topic.startsWith(`${protocol}/device/@{deviceId}/`)) {
            data.topic = `${protocol}/device/@{deviceId}/` + data.topic;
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
        if (data.parameterIds) {
            const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
            if (!itemType)
                throw new Error("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.");
            const allIncluded = data.parameterIds.every((val) => itemType?.parameterIds.includes(val));
            if (!allIncluded) {
                throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
            }
        }
        const modParameters = data.parameterIds?.map((e) => {
            return { id: e };
        }) || [];
        data.communicationPolicyId = communicationPolicy?.id;
        const messagingPolicy = await (0, services_1.srvcMessagingPolicyCreate)({
            data: {
                topic: data.topic,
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
    let messagingPolicies = await prisma_1.mongo.$transaction(async (transaction) => {
        let resp = await Promise.allSettled(data.map(async (e) => {
            e = {
                topic: e.topic,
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
            };
            let protocol = communicationPolicy?.protocol.toLowerCase();
            try {
                if (!e.topic.startsWith(`${protocol}/device/@{deviceId}/`)) {
                    e.topic = `${protocol}/device/@{deviceId}/` + e.topic;
                }
                if (communicationPolicy.Messages &&
                    communicationPolicy.Messages.filter((message) => {
                        return e.topic === message.topic;
                    }).length > 0)
                    throw new Error("Communication Policy already has this Messaging Policy Topic Registered");
                if (e.policyType === "SYNC") {
                    throw new Error("Sync Messaging Type already exists in this communication Policy.");
                }
                if (e.parameterIds) {
                    const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
                    if (!itemType)
                        throw new Error("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.");
                    const allIncluded = e.parameterIds.every((val) => itemType?.parameterIds.includes(val));
                    if (!allIncluded) {
                        throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
                    }
                }
                const modParameters = e.parameterIds?.map((e) => {
                    return { id: e };
                }) || [];
                e.communicationPolicyId = communicationPolicy?.id;
                const messagingPolicy = await (0, services_1.srvcMessagingPolicyCreate)({
                    data: {
                        topic: e.topic,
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
    };
    try {
        let protocol = communicationPolicy?.protocol.toLowerCase();
        if (data.topic && !data.topic.startsWith(`${protocol}/device/@{deviceId}/`)) {
            data.topic = `${protocol}/device/@{deviceId}/` + data.topic;
        }
        if (communicationPolicy.Messages &&
            communicationPolicy.Messages.filter((e) => {
                return e.topic === data.topic;
            }).length > 0)
            throw new Error("Communication Policy already has this Messaging Policy Topic Registered");
        if (data.policyType === "SYNC") {
            throw new Error("Sync Messaging Type already exists in this communication Policy.");
        }
        if (data.parameterIds) {
            const itemType = await (0, services_1.srvcItemTypeReadById)(communicationPolicy.itemTypeId);
            if (!itemType)
                throw new Error("Invalid ItemTypeId, ItemTypeId associated with the Communication Policy does not exist.");
            const allIncluded = data.parameterIds.every((val) => itemType?.parameterIds.includes(val));
            if (!allIncluded) {
                throw new Error("Invalid Parameters, Parameter is not associated with this Item Type or does not exist.");
            }
        }
        if (data.sessionConfigId !== messagingPolicy.sessionConfigId) {
            if (messagingPolicy.sessionConfigId) {
                let sessionConfig = await prisma_1.mongo.sessionConfig.findFirst({
                    where: {
                        id: messagingPolicy.sessionConfigId,
                    },
                });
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
            where: { id: messagingPolicy.id, communicationPolicyId: communicationPolicy?.id },
            data: { ...data },
        });
        return updatedMessagingPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.handleMessagingPolicyUpdate = handleMessagingPolicyUpdate;
async function handleSessionConfigCreate(sessionConfig, data) {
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
        // if (messagingPolicies.filter((e) => e!.sessionConfigId).length > 0) {
        // 	throw new Error(
        // 		"Session Config: There are one or more messaging policies that belong to a sessionConfig. Either change the messaging policy or delete the session config document."
        // 	);
        // }
        let sessionConfig = await prisma_1.mongo.sessionConfig.create({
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
            await transaction.messagingPolicy.updateMany({
                where: {
                    id: {
                        in: [...sessionConfig.update, sessionConfig.start, sessionConfig.stop],
                    },
                },
                data: {
                    sessionConfigId: null,
                },
            });
            await transaction.session.deleteMany({
                where: {
                    sessionConfigId: sessionConfig.id,
                    isActive: false,
                }
            });
            await transaction.sessionConfig.delete({
                where: {
                    id: sessionConfig.id,
                },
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
                    topic: `${protocol}/device/@{deviceId}/sync`,
                    policyType: "SYNC",
                    commandType: "SUBSCRIBE",
                    messageType: "AUTHENTICATE",
                    communicationPolicyId: communicationPolicy.id,
                    QOS: 3,
                    retain: true,
                    payloadFormat: "{componentIds: @{componentIds}, deviceId: @{deviceId}, topics: @{topics}, publicKey: @{publicKey}}",
                    confPayloadFormat: "{sync: ${status}}",
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{deviceId}/lock`,
                    policyType: "EXECUTE",
                    commandType: "SUBSCRIBE",
                    messageType: "LOCK_UNLOCK",
                    communicationPolicyId: communicationPolicy.id,
                    QOS: 3,
                    retain: true,
                    payloadFormat: "{lock: ${status}}",
                    confPayloadFormat: "{lock: ${status}}",
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{deviceId}/ota/request`,
                    policyType: "EXECUTE",
                    commandType: "SUBSCRIBE",
                    messageType: "UPDATE",
                    communicationPolicyId: communicationPolicy.id,
                    parameterIds: [],
                    QOS: 3,
                    retain: true,
                    payloadFormat: "{actionId: @{actionId}}",
                    confPayloadFormat: "",
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{deviceId}/ota/validate`,
                    policyType: "EXECUTE",
                    commandType: "PUBLISH",
                    messageType: "UPDATE",
                    communicationPolicyId: communicationPolicy.id,
                    QOS: 3,
                    retain: true,
                    payloadFormat: "{otaRequestActionId: ${otaRequestActionId}, secret: ${secret}}",
                    confPayloadFormat: "",
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{deviceId}/ota/initialize`,
                    policyType: "EXECUTE",
                    commandType: "SUBSCRIBE",
                    messageType: "UPDATE",
                    communicationPolicyId: communicationPolicy.id,
                    parameterIds: [],
                    QOS: 3,
                    retain: true,
                    payloadFormat: "{url: @{url}}",
                    confPayloadFormat: "",
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{deviceId}/publish`,
                    policyType: "EXECUTE",
                    commandType: "PUBLISH",
                    messageType: "NOTIFICATION",
                    communicationPolicyId: communicationPolicy.id,
                    QOS: 1,
                    retain: true,
                    payloadFormat: "{data: ${data}}",
                    confPayloadFormat: "",
                },
            }, transaction));
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{deviceId}/publish/boot`,
                    policyType: "BOOT",
                    commandType: "PUBLISH",
                    messageType: "CONNECTION",
                    communicationPolicyId: communicationPolicy.id,
                    QOS: 1,
                    retain: true,
                    payloadFormat: "{boot: ${status}, data: ${data}}",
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWNvbW11bmljYXRpb25Qb2xpY3kudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBcUI2QjtBQUc3Qiw4Q0FBMEM7QUFzQzFDOzs7Ozs7Ozs7OztHQVdHO0FBRUksS0FBSyxVQUFVLCtCQUErQixDQUFDLElBQW1DLEVBQUUsR0FBUTtJQUNsRyxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsR0FBRyxDQUFDLFlBQVk7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHFEQUFxRCxDQUFDLENBQUM7UUFDOUYsSUFBSSxHQUFHO1lBQ04sb0JBQW9CLEVBQUUsSUFBSSxDQUFDLG9CQUFvQjtZQUMvQyxVQUFVLEVBQUUsSUFBSSxDQUFDLFVBQVU7WUFDM0IsSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJO1lBQ2YsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLGFBQWEsRUFBRSxJQUFJLENBQUMsYUFBYTtZQUNqQyxnQkFBZ0IsRUFBRSxJQUFJLENBQUMsZ0JBQWdCO1lBQ3ZDLG9CQUFvQixFQUFFLElBQUksQ0FBQyxvQkFBb0I7WUFDL0Msa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtTQUMzQyxDQUFDO1FBQ0YsTUFBTSxFQUFFLG1CQUFtQixFQUFFLHFCQUFxQixFQUFFLFFBQVEsRUFBRSxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDeEYsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLE1BQU0sUUFBUSxHQUFHLE1BQU0sSUFBQSwrQkFBb0IsRUFBQyxJQUFJLENBQUMsVUFBVSxDQUFDLENBQUM7WUFDN0QsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDO2dCQUNmLE1BQU0sSUFBSSxLQUFLLENBQUMsc0RBQXNELENBQUMsQ0FBQztZQUN6RSxDQUFDO1lBQ0QsTUFBTSxtQkFBbUIsR0FBRyxNQUFNLElBQUEsd0NBQTZCLEVBQzlELEVBQUUsSUFBSSxFQUFFLEVBQUUsR0FBRyxJQUFJLEVBQUUsY0FBYyxFQUFFLEdBQUcsQ0FBQyxZQUFZLENBQUMsRUFBRSxFQUFFLFFBQVEsRUFBRSxRQUFRLENBQUMsUUFBUSxFQUFFLE9BQU8sRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUNyRyxXQUFXLENBQ1gsQ0FBQztZQUNGLElBQUkscUJBQXFCLENBQUM7WUFDMUIsSUFBSSxtQkFBbUIsQ0FBQyxvQkFBb0IsRUFBRSxDQUFDO2dCQUM5QyxxQkFBcUIsR0FBRyxNQUFNLDZCQUE2QixDQUFDLG1CQUFtQixFQUFFLFdBQVcsQ0FBQyxDQUFDO1lBQy9GLENBQUM7WUFDRCxPQUFPO2dCQUNOLG1CQUFtQjtnQkFDbkIscUJBQXFCO2dCQUNyQixRQUFRO2FBQ1IsQ0FBQztRQUNILENBQUMsRUFDRDtZQUNDLE9BQU8sRUFBRSxJQUFJO1lBQ2IsT0FBTyxFQUFFLEtBQUs7U0FDZCxDQUNELENBQUM7UUFFRixJQUFBLHVDQUE0QixFQUFDLEVBQUUsbUJBQW1CLEVBQUUsbUJBQW1CLEVBQUUscUJBQXFCLEVBQUUscUJBQXFCLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FBQztRQUVuSSxPQUFPLEVBQUUsbUJBQW1CLEVBQUUscUJBQXFCLEVBQUUsUUFBUSxFQUFFLENBQUM7SUFDakUsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBN0NELDBFQTZDQztBQUVEOzs7Ozs7Ozs7OztHQVdHO0FBRUksS0FBSyxVQUFVLG1DQUFtQyxDQUFDLElBQXFDLEVBQUUsR0FBUTtJQUN4RyxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsR0FBRyxDQUFDLFlBQVk7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHFEQUFxRCxDQUFDLENBQUM7UUFDOUYsSUFBSSxxQkFBcUIsR0FBVSxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQzFELEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixJQUFJLElBQUksR0FBRyxNQUFNLE9BQU8sQ0FBQyxVQUFVLENBQ2xDLElBQUksQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLENBQU0sRUFBRSxFQUFFO2dCQUN6QixDQUFDLEdBQUc7b0JBQ0gsb0JBQW9CLEVBQUUsQ0FBQyxDQUFDLG9CQUFvQjtvQkFDNUMsVUFBVSxFQUFFLENBQUMsQ0FBQyxVQUFVO29CQUN4QixJQUFJLEVBQUUsQ0FBQyxDQUFDLElBQUk7b0JBQ1osUUFBUSxFQUFFLENBQUMsQ0FBQyxRQUFRO29CQUNwQixhQUFhLEVBQUUsQ0FBQyxDQUFDLGFBQWE7b0JBQzlCLGdCQUFnQixFQUFFLENBQUMsQ0FBQyxnQkFBZ0I7b0JBQ3BDLG9CQUFvQixFQUFFLENBQUMsQ0FBQyxvQkFBb0I7b0JBQzVDLGtCQUFrQixFQUFFLENBQUMsQ0FBQyxrQkFBa0I7aUJBQ3hDLENBQUM7Z0JBQ0YsTUFBTSxRQUFRLEdBQUcsTUFBTSxJQUFBLCtCQUFvQixFQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQztnQkFDMUQsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDO29CQUNmLE1BQU0sSUFBSSxLQUFLLENBQUMsc0RBQXNELENBQUMsQ0FBQztnQkFDekUsQ0FBQztnQkFDRCxNQUFNLG1CQUFtQixHQUFHLE1BQU0sSUFBQSx3Q0FBNkIsRUFDOUQsRUFBRSxJQUFJLEVBQUUsRUFBRSxHQUFHLENBQUMsRUFBRSxRQUFRLEVBQUUsUUFBUSxDQUFDLFFBQVEsRUFBRSxjQUFjLEVBQUUsR0FBRyxDQUFDLFlBQVksQ0FBQyxFQUFFLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQ2xHLFdBQVcsQ0FDWCxDQUFDO2dCQUNGLElBQUkscUJBQXFCLENBQUM7Z0JBQzFCLElBQUksbUJBQW1CLENBQUMsb0JBQW9CLEVBQUUsQ0FBQztvQkFDOUMscUJBQXFCLEdBQUcsTUFBTSw2QkFBNkIsQ0FBQyxtQkFBbUIsRUFBRSxXQUFXLENBQUMsQ0FBQztnQkFDL0YsQ0FBQztnQkFDRCxPQUFPO29CQUNOLG1CQUFtQjtvQkFDbkIscUJBQXFCO29CQUNyQixRQUFRO2lCQUNSLENBQUM7WUFDSCxDQUFDLENBQUMsQ0FDRixDQUFDO1lBQ0YsT0FBTyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsUUFBUSxFQUFFLEVBQUU7Z0JBQzVCLElBQUksUUFBUSxDQUFDLE1BQU0sS0FBSyxVQUFVLElBQUksUUFBUSxDQUFDLE1BQU0sRUFBRSxDQUFDO29CQUN2RCxRQUFRLENBQUMsTUFBTSxHQUFHLEVBQUUsT0FBTyxFQUFFLFFBQVEsQ0FBQyxNQUFNLENBQUMsT0FBTyxFQUFFLEtBQUssRUFBRSxRQUFRLENBQUMsTUFBTSxDQUFDLEtBQUssRUFBRSxDQUFDO2dCQUN0RixDQUFDO2dCQUNELE9BQU8sUUFBUSxDQUFDO1lBQ2pCLENBQUMsQ0FBQyxDQUFDO1FBQ0osQ0FBQyxFQUNELEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFLENBQ2pDLENBQUM7UUFFRixxQkFBcUIsQ0FBQyxHQUFHLENBQUMsQ0FBQyxtQkFBd0IsRUFBRSxFQUFFO1lBQ3RELElBQUksbUJBQW1CLENBQUMsTUFBTSxLQUFLLFdBQVcsRUFBRSxDQUFDO2dCQUNoRCxJQUFBLHVDQUE0QixFQUMzQjtvQkFDQyxtQkFBbUIsRUFBRSxtQkFBbUIsQ0FBQyxLQUFLLENBQUMsbUJBQW1CO29CQUNsRSxxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxLQUFLLENBQUMscUJBQXFCO2lCQUN0RSxFQUNELGFBQWEsQ0FDYixDQUFDO1lBQ0gsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO1FBQ0gsT0FBTyxxQkFBcUIsQ0FBQztJQUM5QixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUE3REQsa0ZBNkRDO0FBRUQ7Ozs7Ozs7Ozs7OztHQVlHO0FBRUksS0FBSyxVQUFVLCtCQUErQixDQUNwRCxtQkFBMkUsRUFDM0UsSUFBbUM7SUFFbkMsSUFBSSxHQUFHO1FBQ04sb0JBQW9CLEVBQUUsSUFBSSxDQUFDLG9CQUFvQjtRQUMvQyxVQUFVLEVBQUUsSUFBSSxDQUFDLFVBQVU7UUFDM0IsSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJO1FBQ2YsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1FBQ3ZCLGFBQWEsRUFBRSxJQUFJLENBQUMsYUFBYTtRQUNqQyxvQkFBb0IsRUFBRSxJQUFJLENBQUMsb0JBQW9CO1FBQy9DLGdCQUFnQixFQUFFLElBQUksQ0FBQyxnQkFBZ0I7UUFDdkMsa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtLQUMzQyxDQUFDO0lBRUYsSUFBSSxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDckIsTUFBTSxRQUFRLEdBQUcsTUFBTSxJQUFBLCtCQUFvQixFQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsQ0FBQztRQUM3RCxJQUFJLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDZixNQUFNLElBQUksS0FBSyxDQUFDLHNEQUFzRCxDQUFDLENBQUM7UUFDekUsQ0FBQztRQUNELGlHQUFpRztRQUNqRyxJQUFJLCtCQUErQixHQUFhLEVBQUUsQ0FBQztRQUNuRCxJQUFJLG1CQUFtQixFQUFFLFFBQVEsRUFBRSxDQUFDO1lBQ25DLG1CQUFtQixFQUFFLFFBQVEsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtnQkFDaEQsSUFBSSxDQUFDLENBQUMsWUFBWSxFQUFFLENBQUM7b0JBQ3BCLCtCQUErQixHQUFHLENBQUMsR0FBRywrQkFBK0IsRUFBRSxHQUFHLENBQUMsQ0FBQyxZQUFZLENBQUMsQ0FBQztnQkFDM0YsQ0FBQztZQUNGLENBQUMsQ0FBQyxDQUFDO1FBQ0osQ0FBQztRQUNELCtCQUErQixHQUFHLENBQUMsR0FBRyxJQUFJLEdBQUcsQ0FBQywrQkFBK0IsQ0FBQyxDQUFDLENBQUM7UUFDaEYsTUFBTSxvQkFBb0IsR0FBRyxLQUFLLEVBQUUsY0FBd0IsRUFBRSxhQUF1QixFQUFFLEVBQUU7WUFDeEYsSUFBSSxpQkFBaUIsR0FBZ0IsRUFBRSxDQUFDO1lBQ3hDLEtBQUssSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxhQUFhLENBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxFQUFFLENBQUM7Z0JBQy9DLElBQUksQ0FBQyxjQUFjLENBQUMsUUFBUSxDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7b0JBQ2hELElBQUksU0FBUyxHQUFHLE1BQU0sSUFBQSxnQ0FBcUIsRUFBQyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztvQkFDOUQsSUFBSSxTQUFTO3dCQUFFLGlCQUFpQixDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztnQkFDbEQsQ0FBQztZQUNGLENBQUM7WUFDRCxPQUFPLGlCQUFpQixDQUFDO1FBQzFCLENBQUMsQ0FBQztRQUNGLElBQUksaUJBQWlCLEdBQWdCLE1BQU0sb0JBQW9CLENBQUMsUUFBUSxDQUFDLFlBQVksRUFBRSwrQkFBK0IsQ0FBQyxDQUFDO1FBQ3hILElBQUksaUJBQWlCLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1lBQ2xDLElBQUksaUJBQWlCLEdBQUcsaUJBQWlCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxJQUFJLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUM7WUFDakYsTUFBTSxJQUFJLEtBQUssQ0FBQyx5RkFBeUYsaUJBQWlCLEVBQUUsQ0FBQyxDQUFDO1FBQy9ILENBQUM7SUFDRixDQUFDO0lBQ0QsTUFBTSwwQkFBMEIsR0FBRyxNQUFNLElBQUEsd0NBQTZCLEVBQUM7UUFDdEUsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLG1CQUFtQixDQUFDLEVBQUUsRUFBRTtRQUNyQyxJQUFJLEVBQUUsRUFBRSxHQUFHLElBQUksRUFBRTtLQUNqQixDQUFDLENBQUM7SUFDSCxPQUFPLDBCQUEwQixDQUFDO0FBQ25DLENBQUM7QUFuREQsMEVBbURDO0FBRUQ7Ozs7Ozs7Ozs7OztHQVlHO0FBRUksS0FBSyxVQUFVLDJCQUEyQixDQUNoRCxtQkFBMkUsRUFDM0UsSUFBK0IsRUFDL0IsV0FBb0M7SUFFcEMsSUFBSSxHQUFHO1FBQ04sS0FBSyxFQUFFLElBQUksQ0FBQyxLQUFLO1FBQ2pCLFlBQVksRUFBRSxJQUFJLENBQUMsWUFBWTtRQUMvQixxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO1FBQ2pELGFBQWEsRUFBRSxJQUFJLENBQUMsYUFBYTtRQUNqQyxpQkFBaUIsRUFBRSxJQUFJLENBQUMsaUJBQWlCO1FBQ3pDLEdBQUcsRUFBRSxJQUFJLENBQUMsR0FBRztRQUNiLE1BQU0sRUFBRSxJQUFJLENBQUMsTUFBTTtRQUNuQixhQUFhLEVBQUUsSUFBSSxDQUFDLGFBQWE7UUFDakMsZUFBZSxFQUFFLElBQUksQ0FBQyxlQUFlO1FBQ3JDLFNBQVMsRUFBRSxJQUFJLENBQUMsU0FBUztRQUN6QixlQUFlLEVBQUUsSUFBSSxDQUFDLGVBQWU7UUFDckMsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1FBQzdCLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVztRQUM3QixVQUFVLEVBQUUsSUFBSSxDQUFDLFVBQVU7S0FDM0IsQ0FBQztJQUVGLElBQUksUUFBUSxHQUFHLG1CQUFtQixFQUFFLFFBQVEsQ0FBQyxXQUFXLEVBQUUsQ0FBQztJQUMzRCxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsR0FBRyxRQUFRLHNCQUFzQixDQUFDLEVBQUUsQ0FBQztZQUMvRCxJQUFJLENBQUMsS0FBSyxHQUFHLEdBQUcsUUFBUSxzQkFBc0IsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDO1FBQzdELENBQUM7UUFDRCxJQUNDLG1CQUFtQixDQUFDLFFBQVE7WUFDNUIsbUJBQW1CLENBQUMsUUFBUSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO2dCQUM5QyxPQUFPLENBQUMsQ0FBQyxLQUFLLEtBQUssSUFBSSxDQUFDLEtBQUssQ0FBQztZQUMvQixDQUFDLENBQUMsQ0FBQyxNQUFNLEdBQUcsQ0FBQztZQUViLE1BQU0sSUFBSSxLQUFLLENBQUMseUVBQXlFLENBQUMsQ0FBQztRQUM1RixJQUFJLGtCQUFrQixHQUFHLG1CQUFtQixDQUFDLFFBQVEsRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQztRQUNoRixJQUNDLENBQUMsSUFBSSxDQUFDLFVBQVUsS0FBSyxNQUFNLElBQUksa0JBQWtCLEVBQUUsUUFBUSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1lBQ3BFLENBQUMsSUFBSSxDQUFDLFVBQVUsS0FBSyxNQUFNLElBQUksa0JBQWtCLEVBQUUsUUFBUSxDQUFDLE1BQU0sQ0FBQyxDQUFDLEVBQ25FLENBQUM7WUFDRixNQUFNLElBQUksS0FBSyxDQUFDLG9FQUFvRSxDQUFDLENBQUM7UUFDdkYsQ0FBQztRQUNELElBQUksSUFBSSxDQUFDLFlBQVksRUFBRSxDQUFDO1lBQ3ZCLE1BQU0sUUFBUSxHQUFHLE1BQU0sSUFBQSwrQkFBb0IsRUFBQyxtQkFBbUIsQ0FBQyxVQUFVLENBQUMsQ0FBQztZQUM1RSxJQUFJLENBQUMsUUFBUTtnQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHlGQUF5RixDQUFDLENBQUM7WUFDMUgsTUFBTSxXQUFXLEdBQUcsSUFBSSxDQUFDLFlBQVksQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFRLEVBQUUsRUFBRSxDQUFDLFFBQVEsRUFBRSxZQUFZLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7WUFDaEcsSUFBSSxDQUFDLFdBQVcsRUFBRSxDQUFDO2dCQUNsQixNQUFNLElBQUksS0FBSyxDQUFDLHdGQUF3RixDQUFDLENBQUM7WUFDM0csQ0FBQztRQUNGLENBQUM7UUFDRCxNQUFNLGFBQWEsR0FDbEIsSUFBSSxDQUFDLFlBQVksRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTtZQUM1QixPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUMsRUFBRSxDQUFDO1FBQ2xCLENBQUMsQ0FBQyxJQUFJLEVBQUUsQ0FBQztRQUNWLElBQUksQ0FBQyxxQkFBcUIsR0FBRyxtQkFBbUIsRUFBRSxFQUFFLENBQUM7UUFDckQsTUFBTSxlQUFlLEdBQUcsTUFBTSxJQUFBLG9DQUF5QixFQUN0RDtZQUNDLElBQUksRUFBRTtnQkFDTCxLQUFLLEVBQUUsSUFBSSxDQUFDLEtBQUs7Z0JBQ2pCLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7Z0JBQ2pELGFBQWEsRUFBRSxJQUFJLENBQUMsYUFBYTtnQkFDakMsaUJBQWlCLEVBQUUsSUFBSSxDQUFDLGlCQUFpQjtnQkFDekMsR0FBRyxFQUFFLElBQUksQ0FBQyxHQUFHO2dCQUNiLE1BQU0sRUFBRSxJQUFJLENBQUMsTUFBTTtnQkFDbkIsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO2dCQUNqQyxlQUFlLEVBQUUsSUFBSSxDQUFDLGVBQWU7Z0JBQ3JDLFNBQVMsRUFBRSxJQUFJLENBQUMsU0FBUztnQkFDekIsZUFBZSxFQUFFLElBQUksQ0FBQyxlQUFlO2dCQUNyQyxXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7Z0JBQzdCLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVztnQkFDN0IsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO2dCQUMzQixVQUFVLEVBQUU7b0JBQ1gsT0FBTyxFQUFFLGFBQWE7aUJBQ3RCO2FBQ0Q7U0FDRCxFQUNELFdBQVcsQ0FDWCxDQUFDO1FBRUYsT0FBTyxlQUFlLENBQUM7SUFDeEIsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBbEZELGtFQWtGQztBQUVEOzs7Ozs7Ozs7Ozs7R0FZRztBQUVJLEtBQUssVUFBVSwrQkFBK0IsQ0FDcEQsbUJBQTJFLEVBQzNFLElBQWlDO0lBRWpDLElBQUksaUJBQWlCLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUMvQyxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7UUFDckIsSUFBSSxJQUFJLEdBQUcsTUFBTSxPQUFPLENBQUMsVUFBVSxDQUNsQyxJQUFJLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxDQUFNLEVBQUUsRUFBRTtZQUN6QixDQUFDLEdBQUc7Z0JBQ0gsS0FBSyxFQUFFLENBQUMsQ0FBQyxLQUFLO2dCQUNkLFlBQVksRUFBRSxDQUFDLENBQUMsWUFBWTtnQkFDNUIscUJBQXFCLEVBQUUsQ0FBQyxDQUFDLHFCQUFxQjtnQkFDOUMsYUFBYSxFQUFFLENBQUMsQ0FBQyxhQUFhO2dCQUM5QixpQkFBaUIsRUFBRSxDQUFDLENBQUMsaUJBQWlCO2dCQUN0QyxHQUFHLEVBQUUsQ0FBQyxDQUFDLEdBQUc7Z0JBQ1YsTUFBTSxFQUFFLENBQUMsQ0FBQyxNQUFNO2dCQUNoQixhQUFhLEVBQUUsQ0FBQyxDQUFDLGFBQWE7Z0JBQzlCLGVBQWUsRUFBRSxDQUFDLENBQUMsZUFBZTtnQkFDbEMsU0FBUyxFQUFFLENBQUMsQ0FBQyxTQUFTO2dCQUN0QixlQUFlLEVBQUUsQ0FBQyxDQUFDLGVBQWU7Z0JBQ2xDLFdBQVcsRUFBRSxDQUFDLENBQUMsV0FBVztnQkFDMUIsV0FBVyxFQUFFLENBQUMsQ0FBQyxXQUFXO2dCQUMxQixVQUFVLEVBQUUsQ0FBQyxDQUFDLFVBQVU7YUFDeEIsQ0FBQztZQUVGLElBQUksUUFBUSxHQUFHLG1CQUFtQixFQUFFLFFBQVEsQ0FBQyxXQUFXLEVBQUUsQ0FBQztZQUMzRCxJQUFJLENBQUM7Z0JBQ0osSUFBSSxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLEdBQUcsUUFBUSxzQkFBc0IsQ0FBQyxFQUFFLENBQUM7b0JBQzVELENBQUMsQ0FBQyxLQUFLLEdBQUcsR0FBRyxRQUFRLHNCQUFzQixHQUFHLENBQUMsQ0FBQyxLQUFLLENBQUM7Z0JBQ3ZELENBQUM7Z0JBQ0QsSUFDQyxtQkFBbUIsQ0FBQyxRQUFRO29CQUM1QixtQkFBbUIsQ0FBQyxRQUFRLENBQUMsTUFBTSxDQUFDLENBQUMsT0FBWSxFQUFFLEVBQUU7d0JBQ3BELE9BQU8sQ0FBQyxDQUFDLEtBQUssS0FBSyxPQUFPLENBQUMsS0FBSyxDQUFDO29CQUNsQyxDQUFDLENBQUMsQ0FBQyxNQUFNLEdBQUcsQ0FBQztvQkFFYixNQUFNLElBQUksS0FBSyxDQUFDLHlFQUF5RSxDQUFDLENBQUM7Z0JBQzVGLElBQUksQ0FBQyxDQUFDLFVBQVUsS0FBSyxNQUFNLEVBQUUsQ0FBQztvQkFDN0IsTUFBTSxJQUFJLEtBQUssQ0FBQyxrRUFBa0UsQ0FBQyxDQUFDO2dCQUNyRixDQUFDO2dCQUNELElBQUksQ0FBQyxDQUFDLFlBQVksRUFBRSxDQUFDO29CQUNwQixNQUFNLFFBQVEsR0FBRyxNQUFNLElBQUEsK0JBQW9CLEVBQUMsbUJBQW1CLENBQUMsVUFBVSxDQUFDLENBQUM7b0JBQzVFLElBQUksQ0FBQyxRQUFRO3dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMseUZBQXlGLENBQUMsQ0FBQztvQkFDMUgsTUFBTSxXQUFXLEdBQUcsQ0FBQyxDQUFDLFlBQVksQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFRLEVBQUUsRUFBRSxDQUFDLFFBQVEsRUFBRSxZQUFZLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7b0JBQzdGLElBQUksQ0FBQyxXQUFXLEVBQUUsQ0FBQzt3QkFDbEIsTUFBTSxJQUFJLEtBQUssQ0FBQyx3RkFBd0YsQ0FBQyxDQUFDO29CQUMzRyxDQUFDO2dCQUNGLENBQUM7Z0JBQ0QsTUFBTSxhQUFhLEdBQ2xCLENBQUMsQ0FBQyxZQUFZLEVBQUUsR0FBRyxDQUFDLENBQUMsQ0FBUyxFQUFFLEVBQUU7b0JBQ2pDLE9BQU8sRUFBRSxFQUFFLEVBQUUsQ0FBQyxFQUFFLENBQUM7Z0JBQ2xCLENBQUMsQ0FBQyxJQUFJLEVBQUUsQ0FBQztnQkFDVixDQUFDLENBQUMscUJBQXFCLEdBQUcsbUJBQW1CLEVBQUUsRUFBRSxDQUFDO2dCQUNsRCxNQUFNLGVBQWUsR0FBRyxNQUFNLElBQUEsb0NBQXlCLEVBQ3REO29CQUNDLElBQUksRUFBRTt3QkFDTCxLQUFLLEVBQUUsQ0FBQyxDQUFDLEtBQUs7d0JBQ2QscUJBQXFCLEVBQUUsQ0FBQyxDQUFDLHFCQUFxQjt3QkFDOUMsYUFBYSxFQUFFLENBQUMsQ0FBQyxhQUFhO3dCQUM5QixpQkFBaUIsRUFBRSxDQUFDLENBQUMsaUJBQWlCO3dCQUN0QyxHQUFHLEVBQUUsQ0FBQyxDQUFDLEdBQUc7d0JBQ1YsTUFBTSxFQUFFLENBQUMsQ0FBQyxNQUFNO3dCQUNoQixhQUFhLEVBQUUsQ0FBQyxDQUFDLGFBQWE7d0JBQzlCLGVBQWUsRUFBRSxDQUFDLENBQUMsZUFBZTt3QkFDbEMsU0FBUyxFQUFFLENBQUMsQ0FBQyxTQUFTO3dCQUN0QixlQUFlLEVBQUUsQ0FBQyxDQUFDLGVBQWU7d0JBQ2xDLFdBQVcsRUFBRSxDQUFDLENBQUMsV0FBVzt3QkFDMUIsV0FBVyxFQUFFLENBQUMsQ0FBQyxXQUFXO3dCQUMxQixVQUFVLEVBQUUsQ0FBQyxDQUFDLFVBQVU7d0JBQ3hCLFVBQVUsRUFBRTs0QkFDWCxPQUFPLEVBQUUsYUFBYTt5QkFDdEI7cUJBQ0Q7aUJBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FBQztnQkFDRixPQUFPLGVBQWUsQ0FBQztZQUN4QixDQUFDO1lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztnQkFDZCxNQUFNLEdBQUcsQ0FBQztZQUNYLENBQUM7UUFDRixDQUFDLENBQUMsQ0FDRixDQUFDO1FBQ0YsT0FBTyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsZUFBZSxFQUFFLEVBQUU7WUFDbkMsSUFBSSxlQUFlLENBQUMsTUFBTSxLQUFLLFVBQVUsSUFBSSxlQUFlLENBQUMsTUFBTSxFQUFFLENBQUM7Z0JBQ3JFLGVBQWUsQ0FBQyxNQUFNLEdBQUcsRUFBRSxPQUFPLEVBQUUsZUFBZSxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsS0FBSyxFQUFFLGVBQWUsQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUM7WUFDM0csQ0FBQztZQUNELE9BQU8sZUFBZSxDQUFDO1FBQ3hCLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQyxFQUNELEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFLENBQ2pDLENBQUM7SUFFRixpQkFBaUIsQ0FBQyxHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsRUFBRTtRQUN6QyxJQUFJLGVBQWUsQ0FBQyxNQUFNLEtBQUssV0FBVyxFQUFFLENBQUM7WUFDNUMsSUFBQSxtQ0FBd0IsRUFBQyxFQUFFLGVBQWUsRUFBRSxlQUFlLENBQUMsS0FBSyxFQUFFLEVBQUUsYUFBYSxDQUFDLENBQUM7UUFDckYsQ0FBQztJQUNGLENBQUMsQ0FBQyxDQUFDO0lBRUgsT0FBTyxpQkFBaUIsQ0FBQztBQUMxQixDQUFDO0FBbkdELDBFQW1HQztBQUVEOzs7Ozs7Ozs7Ozs7O0dBYUc7QUFFSSxLQUFLLFVBQVUsMkJBQTJCLENBQ2hELGVBQWdDLEVBQ2hDLG1CQUEyRSxFQUMzRSxJQUErQjtJQUUvQixJQUFJLEdBQUc7UUFDTixLQUFLLEVBQUUsSUFBSSxDQUFDLEtBQUs7UUFDakIsWUFBWSxFQUFFLElBQUksQ0FBQyxZQUFZO1FBQy9CLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7UUFDakQsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO1FBQ2pDLGlCQUFpQixFQUFFLElBQUksQ0FBQyxpQkFBaUI7UUFDekMsR0FBRyxFQUFFLElBQUksQ0FBQyxHQUFHO1FBQ2IsTUFBTSxFQUFFLElBQUksQ0FBQyxNQUFNO1FBQ25CLGFBQWEsRUFBRSxJQUFJLENBQUMsYUFBYTtRQUNqQyxlQUFlLEVBQUUsSUFBSSxDQUFDLGVBQWU7UUFDckMsU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTO1FBQ3pCLGVBQWUsRUFBRSxJQUFJLENBQUMsZUFBZTtRQUNyQyxXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7UUFDN0IsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1FBQzdCLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtRQUMzQixlQUFlLEVBQUUsSUFBSSxDQUFDLGVBQWU7S0FDckMsQ0FBQztJQUVGLElBQUksQ0FBQztRQUNKLElBQUksUUFBUSxHQUFHLG1CQUFtQixFQUFFLFFBQVEsQ0FBQyxXQUFXLEVBQUUsQ0FBQztRQUMzRCxJQUFJLElBQUksQ0FBQyxLQUFLLElBQUksQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQyxHQUFHLFFBQVEsc0JBQXNCLENBQUMsRUFBRSxDQUFDO1lBQzdFLElBQUksQ0FBQyxLQUFLLEdBQUcsR0FBRyxRQUFRLHNCQUFzQixHQUFHLElBQUksQ0FBQyxLQUFLLENBQUM7UUFDN0QsQ0FBQztRQUNELElBQ0MsbUJBQW1CLENBQUMsUUFBUTtZQUM1QixtQkFBbUIsQ0FBQyxRQUFRLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7Z0JBQzlDLE9BQU8sQ0FBQyxDQUFDLEtBQUssS0FBSyxJQUFJLENBQUMsS0FBSyxDQUFDO1lBQy9CLENBQUMsQ0FBQyxDQUFDLE1BQU0sR0FBRyxDQUFDO1lBRWIsTUFBTSxJQUFJLEtBQUssQ0FBQyx5RUFBeUUsQ0FBQyxDQUFDO1FBQzVGLElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxNQUFNLEVBQUUsQ0FBQztZQUNoQyxNQUFNLElBQUksS0FBSyxDQUFDLGtFQUFrRSxDQUFDLENBQUM7UUFDckYsQ0FBQztRQUNELElBQUksSUFBSSxDQUFDLFlBQVksRUFBRSxDQUFDO1lBQ3ZCLE1BQU0sUUFBUSxHQUFHLE1BQU0sSUFBQSwrQkFBb0IsRUFBQyxtQkFBbUIsQ0FBQyxVQUFVLENBQUMsQ0FBQztZQUM1RSxJQUFJLENBQUMsUUFBUTtnQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHlGQUF5RixDQUFDLENBQUM7WUFDMUgsTUFBTSxXQUFXLEdBQUcsSUFBSSxDQUFDLFlBQVksQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFRLEVBQUUsRUFBRSxDQUFDLFFBQVEsRUFBRSxZQUFZLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7WUFDaEcsSUFBSSxDQUFDLFdBQVcsRUFBRSxDQUFDO2dCQUNsQixNQUFNLElBQUksS0FBSyxDQUFDLHdGQUF3RixDQUFDLENBQUM7WUFDM0csQ0FBQztRQUNGLENBQUM7UUFDRCxJQUFJLElBQUksQ0FBQyxlQUFlLEtBQUssZUFBZSxDQUFDLGVBQWUsRUFBRSxDQUFDO1lBQzlELElBQUksZUFBZSxDQUFDLGVBQWUsRUFBRSxDQUFDO2dCQUNyQyxJQUFJLGFBQWEsR0FBRyxNQUFNLGNBQUssQ0FBQyxhQUFhLENBQUMsU0FBUyxDQUFDO29CQUN2RCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLGVBQWUsQ0FBQyxlQUFlO3FCQUNuQztpQkFDRCxDQUFDLENBQUM7Z0JBQ0gsSUFBSSxhQUFhLEVBQUUsQ0FBQztvQkFDbkIsOEZBQThGO29CQUM5RixJQUNDLGFBQWEsQ0FBQyxLQUFLLEtBQUssZUFBZSxDQUFDLEVBQUU7d0JBQzFDLGFBQWEsQ0FBQyxJQUFJLEtBQUssZUFBZSxDQUFDLEVBQUU7d0JBQ3pDLGFBQWEsQ0FBQyxNQUFNLENBQUMsUUFBUSxDQUFDLGVBQWUsQ0FBQyxFQUFFLENBQUMsRUFDaEQsQ0FBQzt3QkFDRixzSUFBc0k7d0JBQ3RJLE1BQU0sSUFBSSxLQUFLLENBQ2QscUJBQXFCLGVBQWUsQ0FBQyxFQUFFLDRIQUE0SCxDQUNuSyxDQUFDO29CQUNILENBQUM7Z0JBQ0YsQ0FBQztZQUNGLENBQUM7UUFDRixDQUFDO1FBQ0QsTUFBTSxzQkFBc0IsR0FBRyxNQUFNLElBQUEsb0NBQXlCLEVBQUM7WUFDOUQsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLGVBQWUsQ0FBQyxFQUFFLEVBQUUscUJBQXFCLEVBQUUsbUJBQW1CLEVBQUUsRUFBRSxFQUFFO1lBQ2pGLElBQUksRUFBRSxFQUFFLEdBQUcsSUFBSSxFQUFFO1NBQ2pCLENBQUMsQ0FBQztRQUNILE9BQU8sc0JBQXNCLENBQUM7SUFDL0IsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBNUVELGtFQTRFQztBQUVNLEtBQUssVUFBVSx5QkFBeUIsQ0FBQyxhQUE0QixFQUFFLElBQTZCO0lBQzFHLElBQUksR0FBRztRQUNOLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSztRQUNqQixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7UUFDZixPQUFPLEVBQUUsSUFBSSxDQUFDLE9BQU87UUFDckIsTUFBTSxFQUFFLElBQUksQ0FBQyxNQUFNO0tBQ25CLENBQUM7SUFFRixJQUFJLENBQUM7UUFDSixJQUFJLGlCQUFpQixHQUFHLE1BQU0sSUFBQSwwQ0FBK0IsRUFBQyxDQUFDLEdBQUcsSUFBSSxDQUFDLE1BQU0sRUFBRSxJQUFJLENBQUMsS0FBSyxFQUFFLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO1FBQ3ZHLElBQUksaUJBQWlCLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDdkMsTUFBTSxJQUFJLEtBQUssQ0FBQywwRkFBMEYsQ0FBQyxDQUFDO1FBQzdHLENBQUM7UUFDRCx3RUFBd0U7UUFDeEUsb0JBQW9CO1FBQ3BCLHlLQUF5SztRQUN6SyxNQUFNO1FBQ04sSUFBSTtRQUNKLElBQUksYUFBYSxHQUFHLE1BQU0sY0FBSyxDQUFDLGFBQWEsQ0FBQyxNQUFNLENBQUM7WUFDcEQsSUFBSSxFQUFFO2dCQUNMLEdBQUcsSUFBSTthQUNQO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsTUFBTSxJQUFBLHdDQUE2QixFQUFDO1lBQ25DLEtBQUssRUFBRTtnQkFDTixFQUFFLEVBQUU7b0JBQ0gsRUFBRSxFQUFFLGlCQUFpQixDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFFLENBQUMsRUFBRSxDQUFDO2lCQUN4RDthQUNEO1lBQ0QsSUFBSSxFQUFFO2dCQUNMLGVBQWUsRUFBRSxhQUFhLENBQUMsRUFBRTthQUNqQztTQUNELENBQUMsQ0FBQztRQUVILE9BQU8sYUFBYSxDQUFDO0lBQ3RCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQXRDRCw4REFzQ0M7QUFFTSxLQUFLLFVBQVUseUJBQXlCLENBQUMsYUFBNEI7SUFDM0UsSUFBSSxDQUFDO1FBQ0osTUFBTSxFQUFFLGFBQWEsRUFBRSxvQkFBb0IsRUFBRSxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDdkUsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLElBQUksUUFBUSxHQUFHLE1BQU0sV0FBVyxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUM7Z0JBQ2pELEtBQUssRUFBRTtvQkFDTixlQUFlLEVBQUUsYUFBYSxDQUFDLEVBQUU7b0JBQ2pDLFFBQVEsRUFBRSxJQUFJO2lCQUNkO2FBQ0QsQ0FBQyxDQUFDO1lBRUgsSUFBSSxRQUFRLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO2dCQUN6QixNQUFNLElBQUksS0FBSyxDQUNkLDZIQUE2SCxDQUM3SCxDQUFDO1lBQ0gsQ0FBQztZQUVELE1BQU0sV0FBVyxDQUFDLGVBQWUsQ0FBQyxVQUFVLENBQUM7Z0JBQzVDLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUU7d0JBQ0gsRUFBRSxFQUFFLENBQUMsR0FBRyxhQUFhLENBQUMsTUFBTSxFQUFFLGFBQWEsQ0FBQyxLQUFLLEVBQUUsYUFBYSxDQUFDLElBQUksQ0FBQztxQkFDdEU7aUJBQ0Q7Z0JBQ0QsSUFBSSxFQUFFO29CQUNMLGVBQWUsRUFBRSxJQUFJO2lCQUNyQjthQUNELENBQUMsQ0FBQztZQUVILE1BQU0sV0FBVyxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUM7Z0JBQ3BDLEtBQUssRUFBRTtvQkFDTixlQUFlLEVBQUUsYUFBYSxDQUFDLEVBQUU7b0JBQ2pDLFFBQVEsRUFBRSxLQUFLO2lCQUNmO2FBQ0QsQ0FBQyxDQUFBO1lBRUYsTUFBTSxXQUFXLENBQUMsYUFBYSxDQUFDLE1BQU0sQ0FBQztnQkFDdEMsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxhQUFhLENBQUMsRUFBRTtpQkFDcEI7YUFDRCxDQUFDLENBQUM7WUFDSCxPQUFPO2dCQUNOLGFBQWE7YUFDYixDQUFDO1FBQ0gsQ0FBQyxFQUNEO1lBQ0MsT0FBTyxFQUFFLElBQUk7WUFDYixPQUFPLEVBQUUsS0FBSztTQUNkLENBQ0QsQ0FBQztRQUVGLE9BQU8sb0JBQW9CLENBQUM7SUFDN0IsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBdERELDhEQXNEQztBQUVEOzs7Ozs7Ozs7Ozs7R0FZRztBQUVJLEtBQUssVUFBVSw2QkFBNkIsQ0FBQyxtQkFBd0MsRUFBRSxXQUFtQztJQUNoSSxJQUFJLENBQUM7UUFDSixJQUFJLFVBQVUsR0FBRyxNQUFNLHNCQUFzQixDQUFDLG1CQUFtQixFQUFFLFdBQVcsQ0FBQyxDQUFDO1FBQ2hGLElBQUksUUFBUSxHQUFHLG1CQUFtQixDQUFDLFFBQVEsQ0FBQyxXQUFXLEVBQUUsQ0FBQztRQUMxRCxJQUFJLFVBQVUsRUFBRSxDQUFDO1lBQ2hCLE1BQU0sWUFBWSxHQUFtQixFQUFFLENBQUM7WUFDeEMsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxvQ0FBeUIsRUFDeEI7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLEtBQUssRUFBRSxHQUFHLFFBQVEsMEJBQTBCO29CQUM1QyxVQUFVLEVBQUUsTUFBTTtvQkFDbEIsV0FBVyxFQUFFLFdBQVc7b0JBQ3hCLFdBQVcsRUFBRSxjQUFjO29CQUMzQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO29CQUM3QyxHQUFHLEVBQUUsQ0FBQztvQkFDTixNQUFNLEVBQUUsSUFBSTtvQkFDWixhQUFhLEVBQUUsb0dBQW9HO29CQUNuSCxpQkFBaUIsRUFBRSxtQkFBbUI7aUJBQ3RDO2FBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FDRCxDQUFDO1lBRUYsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxvQ0FBeUIsRUFDeEI7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLEtBQUssRUFBRSxHQUFHLFFBQVEsMEJBQTBCO29CQUM1QyxVQUFVLEVBQUUsU0FBUztvQkFDckIsV0FBVyxFQUFFLFdBQVc7b0JBQ3hCLFdBQVcsRUFBRSxhQUFhO29CQUMxQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO29CQUM3QyxHQUFHLEVBQUUsQ0FBQztvQkFDTixNQUFNLEVBQUUsSUFBSTtvQkFDWixhQUFhLEVBQUUsbUJBQW1CO29CQUNsQyxpQkFBaUIsRUFBRSxtQkFBbUI7aUJBQ3RDO2FBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FDRCxDQUFDO1lBRUYsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxvQ0FBeUIsRUFDeEI7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLEtBQUssRUFBRSxHQUFHLFFBQVEsaUNBQWlDO29CQUNuRCxVQUFVLEVBQUUsU0FBUztvQkFDckIsV0FBVyxFQUFFLFdBQVc7b0JBQ3hCLFdBQVcsRUFBRSxRQUFRO29CQUNyQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO29CQUM3QyxZQUFZLEVBQUUsRUFBRTtvQkFDaEIsR0FBRyxFQUFFLENBQUM7b0JBQ04sTUFBTSxFQUFFLElBQUk7b0JBQ1osYUFBYSxFQUFFLHlCQUF5QjtvQkFDeEMsaUJBQWlCLEVBQUUsRUFBRTtpQkFDckI7YUFDRCxFQUNELFdBQVcsQ0FDWCxDQUNELENBQUM7WUFFRixZQUFZLENBQUMsSUFBSSxDQUNoQixJQUFBLG9DQUF5QixFQUN4QjtnQkFDQyxJQUFJLEVBQUU7b0JBQ0wsS0FBSyxFQUFFLEdBQUcsUUFBUSxrQ0FBa0M7b0JBQ3BELFVBQVUsRUFBRSxTQUFTO29CQUNyQixXQUFXLEVBQUUsU0FBUztvQkFDdEIsV0FBVyxFQUFFLFFBQVE7b0JBQ3JCLHFCQUFxQixFQUFFLG1CQUFtQixDQUFDLEVBQUU7b0JBQzdDLEdBQUcsRUFBRSxDQUFDO29CQUNOLE1BQU0sRUFBRSxJQUFJO29CQUNaLGFBQWEsRUFBRSxnRUFBZ0U7b0JBQy9FLGlCQUFpQixFQUFFLEVBQUU7aUJBQ3JCO2FBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FDRCxDQUFDO1lBRUYsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxvQ0FBeUIsRUFDeEI7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLEtBQUssRUFBRSxHQUFHLFFBQVEsb0NBQW9DO29CQUN0RCxVQUFVLEVBQUUsU0FBUztvQkFDckIsV0FBVyxFQUFFLFdBQVc7b0JBQ3hCLFdBQVcsRUFBRSxRQUFRO29CQUNyQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO29CQUM3QyxZQUFZLEVBQUUsRUFBRTtvQkFDaEIsR0FBRyxFQUFFLENBQUM7b0JBQ04sTUFBTSxFQUFFLElBQUk7b0JBQ1osYUFBYSxFQUFFLGVBQWU7b0JBQzlCLGlCQUFpQixFQUFFLEVBQUU7aUJBQ3JCO2FBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FDRCxDQUFDO1lBRUYsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxvQ0FBeUIsRUFDeEI7Z0JBQ0MsSUFBSSxFQUFFO29CQUNMLEtBQUssRUFBRSxHQUFHLFFBQVEsNkJBQTZCO29CQUMvQyxVQUFVLEVBQUUsU0FBUztvQkFDckIsV0FBVyxFQUFFLFNBQVM7b0JBQ3RCLFdBQVcsRUFBRSxjQUFjO29CQUMzQixxQkFBcUIsRUFBRSxtQkFBbUIsQ0FBQyxFQUFFO29CQUM3QyxHQUFHLEVBQUUsQ0FBQztvQkFDTixNQUFNLEVBQUUsSUFBSTtvQkFDWixhQUFhLEVBQUUsaUJBQWlCO29CQUNoQyxpQkFBaUIsRUFBRSxFQUFFO2lCQUNyQjthQUNELEVBQ0QsV0FBVyxDQUNYLENBQ0QsQ0FBQztZQUVGLFlBQVksQ0FBQyxJQUFJLENBQ2hCLElBQUEsb0NBQXlCLEVBQ3hCO2dCQUNDLElBQUksRUFBRTtvQkFDTCxLQUFLLEVBQUUsR0FBRyxRQUFRLGtDQUFrQztvQkFDcEQsVUFBVSxFQUFFLE1BQU07b0JBQ2xCLFdBQVcsRUFBRSxTQUFTO29CQUN0QixXQUFXLEVBQUUsWUFBWTtvQkFDekIscUJBQXFCLEVBQUUsbUJBQW1CLENBQUMsRUFBRTtvQkFDN0MsR0FBRyxFQUFFLENBQUM7b0JBQ04sTUFBTSxFQUFFLElBQUk7b0JBQ1osYUFBYSxFQUFFLGtDQUFrQztvQkFDakQsaUJBQWlCLEVBQUUsRUFBRTtpQkFDckI7YUFDRCxFQUNELFdBQVcsQ0FDWCxDQUNELENBQUM7WUFFRixNQUFNLENBQ0wsaUJBQWlCLEVBQ2pCLHVCQUF1QixFQUN2Qix1QkFBdUIsRUFDdkIsd0JBQXdCLEVBQ3hCLDBCQUEwQixFQUMxQixvQkFBb0IsRUFDcEIsaUJBQWlCLEVBQ2pCLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO1lBRXBDLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQztnQkFDakIsSUFBQSw4QkFBbUIsRUFDbEI7b0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLFVBQVUsQ0FBQyxXQUFXLENBQUMsRUFBRSxFQUFFO29CQUN4QyxJQUFJLEVBQUUsRUFBRSxrQkFBa0IsRUFBRSxFQUFFLElBQUksRUFBRSxDQUFDLGlCQUFpQixDQUFDLEVBQUUsRUFBRSx1QkFBdUIsQ0FBQyxFQUFFLEVBQUUsaUJBQWlCLENBQUMsRUFBRSxDQUFDLEVBQUUsRUFBRTtpQkFDaEgsRUFDRCxXQUFXLENBQ1g7Z0JBQ0QsSUFBQSw4QkFBbUIsRUFDbEIsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsVUFBVSxDQUFDLE1BQU0sQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxrQkFBa0IsRUFBRSxFQUFFLElBQUksRUFBRSxDQUFDLHdCQUF3QixDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUUsRUFBRSxFQUM5RyxXQUFXLENBQ1g7Z0JBQ0QsSUFBQSw4QkFBbUIsRUFDbEIsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsVUFBVSxDQUFDLGtCQUFrQixDQUFDLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLGtCQUFrQixFQUFFLEVBQUUsSUFBSSxFQUFFLENBQUMsd0JBQXdCLENBQUMsRUFBRSxDQUFDLEVBQUUsRUFBRSxFQUFFLEVBQzFILFdBQVcsQ0FDWDtnQkFDRCxJQUFBLDhCQUFtQixFQUNsQjtvQkFDQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsVUFBVSxDQUFDLFNBQVMsQ0FBQyxFQUFFLEVBQUU7b0JBQ3RDLElBQUksRUFBRSxFQUFFLGtCQUFrQixFQUFFLEVBQUUsSUFBSSxFQUFFLENBQUMsb0JBQW9CLENBQUMsRUFBRSxFQUFFLGlCQUFpQixDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUU7aUJBQ3ZGLEVBQ0QsV0FBVyxDQUNYO2FBQ0QsQ0FBQyxDQUFDO1lBRUgsT0FBTztnQkFDTixpQkFBaUI7Z0JBQ2pCLHVCQUF1QjtnQkFDdkIsb0JBQW9CO2dCQUNwQix1QkFBdUI7Z0JBQ3ZCLHdCQUF3QjtnQkFDeEIsMEJBQTBCO2dCQUMxQixpQkFBaUI7YUFDakIsQ0FBQztRQUNILENBQUM7SUFDRixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUE3TEQsc0VBNkxDO0FBRUQ7Ozs7Ozs7Ozs7OztHQVlHO0FBRUksS0FBSyxVQUFVLHNCQUFzQixDQUFDLG1CQUF3QyxFQUFFLFdBQW1DO0lBQ3pILE1BQU0sWUFBWSxHQUFtQixFQUFFLENBQUM7SUFDeEMsWUFBWSxDQUFDLElBQUksQ0FDaEIsSUFBQSxpQ0FBc0IsRUFDckI7UUFDQyxLQUFLLEVBQUU7WUFDTixJQUFJLEVBQUUsUUFBUTtZQUNkLElBQUksRUFBRSxTQUFTO1lBQ2YsUUFBUSxFQUFFLG1CQUFtQixDQUFDLFFBQVE7WUFDdEMsV0FBVyxFQUFFLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixDQUFDLFVBQVUsRUFBRTtTQUNwRDtLQUNELEVBQ0QsV0FBVyxDQUNYLENBQ0QsQ0FBQztJQUNGLFlBQVksQ0FBQyxJQUFJLENBQ2hCLElBQUEsaUNBQXNCLEVBQ3JCLEVBQUUsS0FBSyxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxtQkFBbUIsQ0FBQyxRQUFRLEVBQUUsV0FBVyxFQUFFLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixDQUFDLFVBQVUsRUFBRSxFQUFFLEVBQUUsRUFDdkksV0FBVyxDQUNYLENBQ0QsQ0FBQztJQUNGLFlBQVksQ0FBQyxJQUFJLENBQ2hCLElBQUEsaUNBQXNCLEVBQ3JCO1FBQ0MsS0FBSyxFQUFFO1lBQ04sSUFBSSxFQUFFLG9CQUFvQjtZQUMxQixJQUFJLEVBQUUsUUFBUTtZQUNkLFFBQVEsRUFBRSxtQkFBbUIsQ0FBQyxRQUFRO1lBQ3RDLFdBQVcsRUFBRSxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsQ0FBQyxVQUFVLEVBQUU7U0FDcEQ7S0FDRCxFQUNELFdBQVcsQ0FDWCxDQUNELENBQUM7SUFDRixZQUFZLENBQUMsSUFBSSxDQUNoQixJQUFBLGlDQUFzQixFQUNyQjtRQUNDLEtBQUssRUFBRTtZQUNOLElBQUksRUFBRSxRQUFRO1lBQ2QsSUFBSSxFQUFFLFFBQVE7WUFDZCxRQUFRLEVBQUUsbUJBQW1CLENBQUMsUUFBUTtZQUN0QyxXQUFXLEVBQUUsRUFBRSxHQUFHLEVBQUUsbUJBQW1CLENBQUMsVUFBVSxFQUFFO1NBQ3BEO0tBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FDRCxDQUFDO0lBQ0YsSUFBSSxDQUFDLFdBQVcsRUFBRSxTQUFTLEVBQUUsa0JBQWtCLEVBQUUsTUFBTSxDQUFDLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFlBQVksQ0FBQyxDQUFDO0lBQzNGLElBQUksQ0FBQyxXQUFXLElBQUksQ0FBQyxTQUFTLElBQUksQ0FBQyxrQkFBa0IsSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDO1FBQ2xFLE9BQU8sSUFBSSxDQUFDO0lBQ2IsQ0FBQztJQUNELE9BQU8sRUFBRSxXQUFXLEVBQUUsa0JBQWtCLEVBQUUsU0FBUyxFQUFFLE1BQU0sRUFBRSxDQUFDO0FBQy9ELENBQUM7QUFwREQsd0RBb0RDIn0=