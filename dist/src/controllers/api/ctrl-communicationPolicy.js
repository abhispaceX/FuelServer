"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateBaseParameters = exports.generateBaseMessagingPolicies = exports.handleMessagingPolicyUpdate = exports.handleMessagingPolicyCreateMany = exports.handleMessagingPolicyCreate = exports.handleCommunicationPolicyUpdate = exports.handleCommunicationPolicyCreateMany = exports.handleCommunicationPolicyCreate = void 0;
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
async function handleCommunicationPolicyCreate(data) {
    try {
        data = {
            isFirmwareControlled: data.isFirmwareControlled,
            itemTypeId: data.itemTypeId,
            name: data.name,
            protocol: data.protocol,
            messageFormat: data.messageFormat,
            messageStructure: data.messageStructure,
            defaultConfMessage: data.defaultConfMessage,
        };
        const { communicationPolicy, baseMessagingPolicies } = await prisma_1.mongo.$transaction(async (transaction) => {
            const _itemType = await (0, services_1.srvcItemTypeReadById)(data.itemTypeId);
            if (!_itemType) {
                throw new Error("Invalid Item Type Id, This Item Type does not exist.");
            }
            const communicationPolicy = await (0, services_1.srvcCommunicationPolicyCreate)({ data: { ...data, version: 1.0 } }, transaction);
            let baseMessagingPolicies;
            if (communicationPolicy.isFirmwareControlled) {
                baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
            }
            return {
                communicationPolicy,
                baseMessagingPolicies,
            };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        (0, services_1.srvcCommunicationPolicyCache)({ communicationPolicy: communicationPolicy, baseMessagingPolicies: baseMessagingPolicies }, "CREATE");
        return { communicationPolicy, baseMessagingPolicies };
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
async function handleCommunicationPolicyCreateMany(data) {
    try {
        let communicationPolicies = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(data.map(async (e) => {
                e = {
                    isFirmwareControlled: e.isFirmwareControlled,
                    itemTypeId: e.itemTypeId,
                    name: e.name,
                    protocol: e.protocol,
                };
                const _itemType = await (0, services_1.srvcItemTypeReadById)(e.itemTypeId);
                if (!_itemType) {
                    throw new Error("Invalid Item Type Id, This Item Type does not exist.");
                }
                const communicationPolicy = await (0, services_1.srvcCommunicationPolicyCreate)({ data: { ...e, version: 1.0 } }, transaction);
                let baseMessagingPolicies;
                if (communicationPolicy.isFirmwareControlled) {
                    baseMessagingPolicies = await generateBaseMessagingPolicies(communicationPolicy, transaction);
                }
                return {
                    communicationPolicy,
                    baseMessagingPolicies,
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
                if (e.parameterIds)
                    communicationPolicyParameterIds = [...communicationPolicyParameterIds, ...e.parameterIds];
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
async function handleMessagingPolicyUpdate(messagingPolicyId, communicationPolicy, data) {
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
        const updatedMessagingPolicy = await (0, services_1.srvcMessagingPolicyUpdate)({
            where: { id: messagingPolicyId, communicationPolicyId: communicationPolicy?.id },
            data: { ...data },
        });
        return updatedMessagingPolicy;
    }
    catch (err) {
        throw err;
    }
}
exports.handleMessagingPolicyUpdate = handleMessagingPolicyUpdate;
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
    promiseArray.push((0, services_1.srvcParameterReadFirst)({ where: { name: "status", type: "BOOLEAN", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } }, transaction));
    promiseArray.push((0, services_1.srvcParameterReadFirst)({ where: { name: "data", type: "JSON", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } }, transaction));
    promiseArray.push((0, services_1.srvcParameterReadFirst)({ where: { name: "otaActionIdRequest", type: "STRING", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } }, transaction));
    promiseArray.push((0, services_1.srvcParameterReadFirst)({ where: { name: "secret", type: "STRING", vendorId: "WAVEFUEL", itemTypeIds: { has: communicationPolicy.itemTypeId } } }, transaction));
    let [statusParam, dataParam, otaRequestActionId, secret] = await Promise.all(promiseArray);
    if (!statusParam || !dataParam || !otaRequestActionId || !secret) {
        return null;
    }
    return { statusParam, otaRequestActionId, dataParam, secret };
}
exports.generateBaseParameters = generateBaseParameters;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWNvbW11bmljYXRpb25Qb2xpY3kudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBa0I2QjtBQUc3Qiw4Q0FBMEM7QUE2QjFDOzs7Ozs7Ozs7OztHQVdHO0FBRUksS0FBSyxVQUFVLCtCQUErQixDQUFDLElBQW1DO0lBQ3hGLElBQUk7UUFDSCxJQUFJLEdBQUc7WUFDTixvQkFBb0IsRUFBRSxJQUFJLENBQUMsb0JBQW9CO1lBQy9DLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVTtZQUMzQixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7WUFDZixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsYUFBYSxFQUFFLElBQUksQ0FBQyxhQUFhO1lBQ2pDLGdCQUFnQixFQUFFLElBQUksQ0FBQyxnQkFBZ0I7WUFDdkMsa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtTQUMzQyxDQUFDO1FBQ0YsTUFBTSxFQUFFLG1CQUFtQixFQUFFLHFCQUFxQixFQUFFLEdBQTZELE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDeEksS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLE1BQU0sU0FBUyxHQUFHLE1BQU0sSUFBQSwrQkFBb0IsRUFBQyxJQUFJLENBQUMsVUFBVSxDQUFDLENBQUM7WUFDOUQsSUFBSSxDQUFDLFNBQVMsRUFBRTtnQkFDZixNQUFNLElBQUksS0FBSyxDQUFDLHNEQUFzRCxDQUFDLENBQUM7YUFDeEU7WUFDRCxNQUFNLG1CQUFtQixHQUFHLE1BQU0sSUFBQSx3Q0FBNkIsRUFBQyxFQUFFLElBQUksRUFBRSxFQUFFLEdBQUcsSUFBSSxFQUFFLE9BQU8sRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUFFLFdBQVcsQ0FBQyxDQUFDO1lBQ2xILElBQUkscUJBQXFCLENBQUM7WUFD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