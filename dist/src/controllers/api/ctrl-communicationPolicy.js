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
            defaultConfMessage: data.defaultConfMessage
        };
        const { communicationPolicy, baseMessagingPolicies, itemType } = await prisma_1.mongo.$transaction(async (transaction) => {
            const itemType = await (0, services_1.srvcItemTypeReadById)(data.itemTypeId);
            if (!itemType) {
                throw new Error("Invalid Item Type Id, This Item Type does not exist.");
            }
            const communicationPolicy = await (0, services_1.srvcCommunicationPolicyCreate)({ data: { ...data, organizationId: organizationId, vendorId: itemType.vendorId, version: 1.0 } }, transaction);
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
                };
                const itemType = await (0, services_1.srvcItemTypeReadById)(e.itemTypeId);
                if (!itemType) {
                    throw new Error("Invalid Item Type Id, This Item Type does not exist.");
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
                    payloadFormat: '{"componentIds": @{componentIds}, "deviceId": @{deviceId}, "topics": @{topics}, "publicKey": @{publicKey}}',
                    confPayloadFormat: '{"sync": ${status}}',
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
                    payloadFormat: '{"lock": ${status}}',
                    confPayloadFormat: '{"lock": ${status}}',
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
                    payloadFormat: '{"actionId": @{actionId}}',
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
                    payloadFormat: '{"otaRequestActionId": ${otaRequestActionId}, "secret": ${secret}}',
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
                    payloadFormat: '{"url": @{url}}',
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
                }
            });
            promiseArray.push((0, services_1.srvcMessagingPolicyCreate)({
                data: {
                    topic: `${protocol}/device/@{deviceId}/publish`,
                    policyType: "EXECUTE",
                    commandType: "PUBLISH",
                    messageType: "NOTIFICATION",
                    communicationPolicyId: communicationPolicy.id,
                    parameterIds: parameterId?.id ? [parameterId?.id] : [],
                    QOS: 1,
                    retain: true,
                    payloadFormat: '{"data": ${data}}',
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
                    payloadFormat: '{"boot": ${status}, "data": ${data}}',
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWNvbW11bmljYXRpb25Qb2xpY3kudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBYTZCO0FBRzdCLDhDQUEwQztBQXNDMUM7Ozs7Ozs7Ozs7O0dBV0c7QUFFSSxLQUFLLFVBQVUsK0JBQStCLENBQUMsSUFBbUMsRUFBRSxjQUFzQjtJQUNoSCxJQUFJLENBQUM7UUFDSixJQUFJLEdBQUc7WUFDTixvQkFBb0IsRUFBRSxJQUFJLENBQUMsb0JBQW9CO1lBQy9DLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtZQUMzQixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7WUFDZixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO1lBQ2pDLGdCQUFnQixFQUFFLElBQUksQ0FBQyxnQkFBZ0I7WUFDdkMsb0JBQW9CLEVBQUUsSUFBSSxDQUFDLG9CQUFvQjtZQUMvQyxrQkFBa0IsRUFBRSxJQUFJLENBQUMsa0JBQWtCO1NBQzNDLENBQUM7UUFDRixNQUFNLEVBQUUsbUJBQW1CLEVBQUUscUJBQXFCLEVBQUUsUUFBUSxFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUN4RixLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsTUFBTSxRQUFRLEdBQUcsTUFBTSxJQUFBLCtCQUFvQixFQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsQ0FBQztZQUM3RCxJQUFJLENBQUMsUUFBUSxFQUFFLENBQUM7Z0JBQ2YsTUFBTSxJQUFJLEtBQUssQ0FBQyxzREFBc0QsQ0FBQyxDQUFDO1lBQ3pFLENBQUM7WUFDRCxNQUFNLG1CQUFtQixHQUFHLE1BQU0sSUFBQSx3Q0FBNkIsRUFDOUQsRUFBRSxJQUFJLEVBQUUsRUFBRSxHQUFHLElBQUksRUFBRSxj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