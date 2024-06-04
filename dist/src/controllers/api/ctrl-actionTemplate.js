"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleActionTemplateParameterUpdate = exports.handleActionTemplateParameterCreateMany = exports.handleActionTemplateParameterCreate = exports.handleActionTemplateTrigger = exports.handleActionTemplateDelete = exports.handleActionTemplateUpdateMany = exports.handleActionTemplateUpdate = exports.handleActionTemplateCreateMany = exports.handleActionTemplateCreate = exports.isParameterTypeCheck = void 0;
const services_1 = require("../../data/services");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const srvc_actionTemplate_1 = require("../../data/services/srvc-actionTemplate");
const srvc_actionTemplateParameter_1 = require("../../data/services/srvc-actionTemplateParameter");
const action_1 = require("./action");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
function isParameterTypeCheck(parameter, value) {
    if (!parameter ||
        !((parameter.type === "STRING" && typeof value === "string") ||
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
            (parameter.type === "ARRAY" && Array.isArray(value)))) {
        return false;
    }
    else {
        return true;
    }
}
exports.isParameterTypeCheck = isParameterTypeCheck;
async function handleActionTemplateCreate(data) {
    try {
        data = {
            name: data.name,
            utterences: data.utterences,
            messagingPolicyId: data.messagingPolicyId,
            itemId: data.itemId,
            actionTemplateParameters: data.actionTemplateParameters,
            actionTemplateType: data.actionTemplateType,
        };
        const { actionTemplate } = await prisma_1.mongo.$transaction(async (transaction) => {
            const messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(data.messagingPolicyId, transaction);
            if (!messagingPolicy)
                throw new errorHandler_1.ServerError("Invalid Messaging Policy Id.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            const item = await (0, services_1.srvcItemReadById)(data.itemId, transaction);
            if (!item)
                throw new errorHandler_1.ServerError("Invalid Item Id.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
                throw new errorHandler_1.ServerError("ItemId and MessagiingPolicyId does not belong to same Communication Policy", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            if (data.actionTemplateParameters && data.actionTemplateParameters.length > 0) {
                data.actionTemplateParameters.map((actionTemplateParameter) => {
                    if (!messagingPolicy.parameterIds.includes(actionTemplateParameter.parameterId)) {
                        throw new errorHandler_1.ServerError("Parameter Ids are not in Messaging Policy's Parameters", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    }
                });
            }
            let actionTemplateData = {
                name: data.name,
                utterences: data.utterences,
                messagingPolicyId: data.messagingPolicyId,
                itemId: data.itemId,
                actionTemplateType: data.actionTemplateType,
            };
            let actionTemplate = await (0, srvc_actionTemplate_1.srvcActionTemplateCreate)({
                data: actionTemplateData,
            }, transaction);
            if (data.actionTemplateParameters && data.actionTemplateParameters.length > 0) {
                await Promise.all(data.actionTemplateParameters.map(async (actionTemplateParameter) => {
                    try {
                        let parameter = await (0, services_1.srvcParameterReadById)(actionTemplateParameter.parameterId, transaction);
                        if (!parameter)
                            throw new errorHandler_1.ServerError("No Parameter found of provided ParameterId: " + actionTemplateParameter.parameterId, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                        if (actionTemplateParameter.isParamsPredefined &&
                            (actionTemplateParameter.value === undefined || actionTemplateParameter.value === null))
                            throw new errorHandler_1.ServerError("Provide Parameter Value", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                        let value = {};
                        if (actionTemplateParameter.isParamsPredefined &&
                            actionTemplateParameter.value !== undefined &&
                            actionTemplateParameter.value !== null) {
                            if (!isParameterTypeCheck(parameter, actionTemplateParameter.value))
                                throw new errorHandler_1.ServerError("Invalid Parameter Value Sent", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                            value[parameter.type] = actionTemplateParameter.value;
                        }
                        let parameterValue = parameter.value;
                        await (0, srvc_actionTemplateParameter_1.srvcActionTemplateParameterCreate)({
                            data: {
                                name: actionTemplateParameter.name || parameter.name,
                                type: parameter.type,
                                value: actionTemplateParameter.isParamsPredefined &&
                                    actionTemplateParameter.value !== undefined &&
                                    actionTemplateParameter.value !== null
                                    ? value
                                    : parameterValue,
                                actionTemplateId: actionTemplate.id,
                                parameterId: parameter.id,
                                isParamsPredefined: actionTemplateParameter.isParamsPredefined,
                            },
                        }, transaction);
                    }
                    catch (err) {
                        (0, errorHandler_1.handleError)({ err, shouldThrow: true });
                    }
                }));
            }
            return { actionTemplate };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        (0, srvc_actionTemplate_1.srvcActionTemplateCache)({ item: actionTemplate.Item, actionTemplate: actionTemplate, messagingPolicy: actionTemplate.MessagingPolicy }, "CREATE");
        serverLogger_1.serverLogger.info(`ActionTemplate Successfully Generated: ${actionTemplate.id}`, {
            documentId: actionTemplate.id,
            documentName: actionTemplate.name,
            documentType: "ACTION_TEMPLATE",
            operation: "CREATE",
            ref: {
                itemId: actionTemplate?.itemId,
                messagingPolicyId: actionTemplate?.messagingPolicyId,
                actionTemplateType: actionTemplate?.actionTemplateType,
            },
        });
        return { actionTemplate };
    }
    catch (err) {
        throw err;
    }
}
exports.handleActionTemplateCreate = handleActionTemplateCreate;
async function handleActionTemplateCreateMany(data) {
    try {
        let actionTemplates = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(data.map(async (data) => {
                data = {
                    name: data.name,
                    utterences: data.utterences,
                    messagingPolicyId: data.messagingPolicyId,
                    itemId: data.itemId,
                    actionTemplateParameters: data.actionTemplateParameters,
                    actionTemplateType: data.actionTemplateType,
                };
                const messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(data.messagingPolicyId);
                if (!messagingPolicy)
                    throw new errorHandler_1.ServerError("Invalid Messaging Policy Id.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                const item = await (0, services_1.srvcItemReadById)(data.itemId);
                if (!item)
                    throw new errorHandler_1.ServerError("Invalid Item Id.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
                    throw new errorHandler_1.ServerError("ItemId and MessagiingPolicyId does not belong to same Communication Policy", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (data.actionTemplateParameters && data.actionTemplateParameters.length > 0) {
                    data.actionTemplateParameters.map((actionTemplateParameter) => {
                        if (!messagingPolicy.parameterIds.includes(actionTemplateParameter.parameterId)) {
                            throw new errorHandler_1.ServerError("Parameter Ids are not in Messaging Policy's Parameters", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                        }
                    });
                }
                let actionTemplateData = {
                    name: data.name,
                    utterences: data.utterences,
                    messagingPolicyId: data.messagingPolicyId,
                    itemId: data.itemId,
                    actionTemplateType: data.actionTemplateType,
                };
                let actionTemplate = await (0, srvc_actionTemplate_1.srvcActionTemplateCreate)({
                    data: actionTemplateData,
                }, transaction);
                if (data.actionTemplateParameters && data.actionTemplateParameters.length > 0) {
                    await Promise.allSettled(data.actionTemplateParameters.map(async (actionTemplateParameter) => {
                        try {
                            let parameter = await (0, services_1.srvcParameterReadById)(actionTemplateParameter.parameterId);
                            if (!parameter)
                                throw new errorHandler_1.ServerError("No Parameter found of provided ParameterId: " + actionTemplateParameter.parameterId, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                            if (actionTemplateParameter.isParamsPredefined &&
                                (actionTemplateParameter.value === undefined || actionTemplateParameter.value === null))
                                throw new errorHandler_1.ServerError("Provide Parameter Value", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                            let value = {};
                            if (actionTemplateParameter.isParamsPredefined &&
                                actionTemplateParameter.value !== undefined &&
                                actionTemplateParameter.value !== null) {
                                if (!isParameterTypeCheck(parameter, actionTemplateParameter.value))
                                    throw new errorHandler_1.ServerError("Invalid Parameter Value Sent", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                                value[parameter.type] = actionTemplateParameter.value;
                            }
                            let parameterValue = parameter.value;
                            await (0, srvc_actionTemplateParameter_1.srvcActionTemplateParameterCreate)({
                                data: {
                                    name: actionTemplateParameter.name || parameter.name,
                                    type: parameter.type,
                                    value: actionTemplateParameter.isParamsPredefined &&
                                        actionTemplateParameter.value !== undefined &&
                                        actionTemplateParameter.value !== null
                                        ? value
                                        : parameterValue,
                                    actionTemplateId: actionTemplate.id,
                                    parameterId: parameter.id,
                                    isParamsPredefined: actionTemplateParameter.isParamsPredefined,
                                },
                            }, transaction);
                        }
                        catch (err) {
                            (0, errorHandler_1.handleError)({ err, shouldThrow: true });
                        }
                    }));
                }
                serverLogger_1.serverLogger.info(`ActionTemplate Successfully Generated: ${actionTemplate.id}`, {
                    documentId: actionTemplate.id,
                    documentName: actionTemplate.name,
                    documentType: "ACTION_TEMPLATE",
                    operation: "CREATE",
                    ref: {
                        itemId: actionTemplate?.itemId,
                        messagingPolicyId: actionTemplate?.messagingPolicyId,
                        actionTemplateType: actionTemplate?.actionTemplateType,
                    },
                });
                return { actionTemplate };
            }));
            return resp.map((actionTemplate) => {
                if (actionTemplate.status === "rejected" && actionTemplate.reason) {
                    actionTemplate.reason = { message: actionTemplate.reason.message, stack: actionTemplate.reason.stack };
                }
                return actionTemplate;
            });
        }, { maxWait: 3000, timeout: 10000 });
        actionTemplates.map((actionTemplate) => {
            if (actionTemplate.status === "fulfilled") {
                (0, srvc_actionTemplate_1.srvcActionTemplateCache)({
                    item: actionTemplate.value.actionTemplate.Item,
                    actionTemplate: actionTemplate.value.actionTemplate,
                    messagingPolicy: actionTemplate.value.actionTemplate.MessagingPolicy,
                }, "CREATE_MANY");
            }
        });
        return actionTemplates;
    }
    catch (err) {
        throw err;
    }
}
exports.handleActionTemplateCreateMany = handleActionTemplateCreateMany;
async function handleActionTemplateUpdate(params) {
    try {
        params.data = {
            name: params.data.name,
            utterences: params.data.utterences,
            messagingPolicyId: params.data.messagingPolicyId,
            itemId: params.data.itemId,
            actionTemplateType: params.data.actionTemplateType,
        };
        const { updatedActionTemplate } = await prisma_1.mongo.$transaction(async (transaction) => {
            if (!params.actionTemplate)
                throw new errorHandler_1.ServerError("Invalid Action Template Id.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            let messagingPolicy = params.actionTemplate.MessagingPolicy;
            let item = params.actionTemplate.Item;
            if (params?.data?.messagingPolicyId && params?.data?.messagingPolicyId !== params?.actionTemplate?.messagingPolicyId) {
                const messagingPolicyInput = await (0, services_1.srvcMessagingPolicyReadById)(params.data.messagingPolicyId);
                if (!messagingPolicyInput)
                    throw new errorHandler_1.ServerError("Invalid Messaging Policy Id.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                messagingPolicy = messagingPolicyInput;
            }
            if (params?.data?.itemId && params?.data?.itemId !== params?.actionTemplate?.itemId) {
                const itemInput = await (0, services_1.srvcItemReadById)(params.data.itemId);
                if (!itemInput)
                    throw new errorHandler_1.ServerError("Invalid Item Id.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                item = itemInput;
            }
            if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
                throw new errorHandler_1.ServerError("ItemId and MessagiingPolicyId does not belong to same Communication Policy", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            const updatedActionTemplate = await (0, srvc_actionTemplate_1.srvcActionTemplateUpdate)({
                where: { id: params.actionTemplate.id },
                data: params.data,
            }, transaction);
            serverLogger_1.serverLogger.info(`ActionTemplate Successfully Updated: ${updatedActionTemplate.id}`, {
                documentId: updatedActionTemplate.id,
                documentName: updatedActionTemplate.name,
                documentType: "ACTION_TEMPLATE",
                operation: "UPDATE",
                ref: {
                    itemId: updatedActionTemplate?.itemId,
                    messagingPolicyId: updatedActionTemplate?.messagingPolicyId,
                    actionTemplateType: updatedActionTemplate?.actionTemplateType,
                },
            });
            return { updatedActionTemplate };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        (0, srvc_actionTemplate_1.srvcActionTemplateCache)({ item: updatedActionTemplate.Item, actionTemplate: updatedActionTemplate, messagingPolicy: updatedActionTemplate.MessagingPolicy }, "UPDATE");
        return { updatedActionTemplate };
    }
    catch (err) {
        throw err;
    }
}
exports.handleActionTemplateUpdate = handleActionTemplateUpdate;
async function handleActionTemplateUpdateMany(params) {
    try {
        let documentStore = [];
        let actionTemplates = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(params.data.map(async (data) => {
                let actionTemplate = await (0, srvc_actionTemplate_1.srvcActionTemplateReadById)(data.id);
                if (!actionTemplate)
                    throw new errorHandler_1.ServerError("Invalid Action Template Id.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                let messagingPolicy = actionTemplate.MessagingPolicy;
                let item = actionTemplate.Item;
                if (data?.messagingPolicyId && data?.messagingPolicyId !== actionTemplate?.messagingPolicyId) {
                    const messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(data.messagingPolicyId);
                    if (!messagingPolicy)
                        throw new errorHandler_1.ServerError("Invalid Messaging Policy Id.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                }
                if (data?.itemId && data?.itemId !== actionTemplate?.itemId) {
                    const item = await (0, services_1.srvcItemReadById)(data.itemId);
                    if (!item)
                        throw new errorHandler_1.ServerError("Invalid Item Id.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                }
                if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
                    throw new errorHandler_1.ServerError("ItemId and MessagiingPolicyId does not belong to same Communication Policy", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                let updateData = {
                    name: data.name,
                    utterences: data.utterences,
                    messagingPolicyId: data.messagingPolicyId,
                    itemId: data.itemId,
                    actionTemplateType: data.actionTemplateType,
                };
                const updatedActionTemplate = await (0, srvc_actionTemplate_1.srvcActionTemplateUpdate)({
                    where: { id: actionTemplate.id },
                    data: updateData,
                }, transaction);
                serverLogger_1.serverLogger.info(`ActionTemplate Successfully Updated: ${updatedActionTemplate.id}`, {
                    documentId: updatedActionTemplate.id,
                    documentName: updatedActionTemplate.name,
                    operation: "UPDATE",
                    documentType: "ACTION_TEMPLATE",
                    ref: {
                        itemId: updatedActionTemplate?.itemId,
                        messagingPolicyId: updatedActionTemplate?.messagingPolicyId,
                        actionTemplateType: updatedActionTemplate?.actionTemplateType,
                    },
                });
                return { updatedActionTemplate };
            }));
            return resp;
        }, { maxWait: 3000, timeout: 10000 });
        actionTemplates.map((actionTemplate) => {
            if (actionTemplate.status === "fulfilled") {
                (0, srvc_actionTemplate_1.srvcActionTemplateCache)({
                    item: actionTemplate.value.updatedActionTemplate.Item,
                    actionTemplate: actionTemplate.value.updatedActionTemplate,
                    messagingPolicy: actionTemplate.value.updatedActionTemplate.MessagingPolicy,
                }, "UPDATE_MANY");
            }
            if (actionTemplate.status === "rejected" && actionTemplate.reason) {
                actionTemplate.reason = { message: actionTemplate.reason.message, stack: actionTemplate.reason.stack };
            }
            return actionTemplate;
        });
        return { actionTemplates, documentStore };
    }
    catch (err) {
        throw err;
    }
}
exports.handleActionTemplateUpdateMany = handleActionTemplateUpdateMany;
async function handleActionTemplateDelete(actionTemplate) {
    try {
        const { deletedActionTemplate } = await prisma_1.mongo.$transaction(async (transaction) => {
            const deletedActionTemplate = await (0, srvc_actionTemplate_1.srvcActionTemplateDelete)({
                where: { id: actionTemplate?.id },
            }, transaction);
            serverLogger_1.serverLogger.info(`ActionTemplate Successfully Deleted: ${deletedActionTemplate.id}`, {
                documentId: deletedActionTemplate.id,
                documentName: deletedActionTemplate.name,
                operation: "DELETE",
                documentType: "ACTION_TEMPLATE",
                ref: {
                    itemId: deletedActionTemplate?.itemId,
                    messagingPolicyId: deletedActionTemplate?.messagingPolicyId,
                    actionTemplateType: deletedActionTemplate?.actionTemplateType,
                },
            });
            return { deletedActionTemplate };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        return deletedActionTemplate;
    }
    catch (err) {
        throw err;
    }
}
exports.handleActionTemplateDelete = handleActionTemplateDelete;
async function handleActionTemplateTrigger(data, actionTemplate, device, auth) {
    try {
        if (!actionTemplate)
            throw new errorHandler_1.ServerError("No Action Template found", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        if (!device)
            throw new errorHandler_1.ServerError("No Device Template found", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        if (device.itemId !== actionTemplate.itemId)
            throw new errorHandler_1.ServerError("Provided Device is not belongs to the actionTemplate's Item", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        if (!actionTemplate.MessagingPolicy?.id)
            throw new errorHandler_1.ServerError("No Messaging Policy found to the actionTemplate", errorHandler_1.ErrorCodes.FAILED_TO_READ_DOCUMENT);
        const messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(actionTemplate.MessagingPolicy.id);
        const deviceData = {
            // Data to be used for replacing values in the payload template
            device: device,
            deviceId: device.id,
            operation: {
                removeQuotes: (string) => {
                    return string;
                },
            },
        };
        let actionBody;
        actionBody = {
            action: [
                {
                    topic: (0, action_1.fillPayloadTemplateValues)(messagingPolicy.topic, deviceData).result,
                    payload: {},
                    options: {
                        qos: messagingPolicy?.QOS,
                        retain: messagingPolicy?.retain,
                    },
                },
            ],
            isUserGenerated: true,
            isAutomated: false,
            accountId: auth?.Account.id,
            actionType: messagingPolicy?.messageType,
        };
        actionTemplate.ActionTemplateParameters?.map((actionTemplateParameter) => {
            if (actionTemplateParameter.isParamsPredefined && actionTemplateParameter.value) {
                let value = actionTemplateParameter.value;
                actionBody.action[0].payload[actionTemplateParameter.name] = value[actionTemplateParameter.type];
            }
            else {
                if (data && data[actionTemplateParameter.name]) {
                    actionBody.action[0].payload[actionTemplateParameter.name] = data[actionTemplateParameter.name];
                }
            }
        });
        serverLogger_1.serverLogger.info(`ActionTemplate Successfully Triggered: ${actionTemplate.id}`, {
            documentId: actionTemplate.id,
            documentName: actionTemplate.name,
            operation: "TRIGGER",
            documentType: "ACTION_TEMPLATE",
            ref: {
                itemId: actionTemplate?.itemId,
                messagingPolicyId: actionTemplate?.messagingPolicyId,
                actionTemplateType: actionTemplate?.actionTemplateType,
            },
        });
        const triggerActionTemplate = await (0, action_1.handleActionRouting)(actionBody, auth);
        return triggerActionTemplate;
    }
    catch (err) {
        throw err;
    }
}
exports.handleActionTemplateTrigger = handleActionTemplateTrigger;
async function handleActionTemplateParameterCreate(actionTemplate, data) {
    try {
        data = {
            name: data.name,
            value: data.value,
            parameterId: data.parameterId,
            isParamsPredefined: data.isParamsPredefined,
        };
        const { actionTemplateParameter } = await prisma_1.mongo.$transaction(async (transaction) => {
            let parameter = await (0, services_1.srvcParameterReadById)(data.parameterId);
            if (!parameter)
                throw new errorHandler_1.ServerError("No Parameter found of provided ParameterId: " + data.parameterId, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            if (data.isParamsPredefined && (data.value === undefined || data.value === null))
                throw new errorHandler_1.ServerError("Provide Parameter Value", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            let value = {};
            if (data.isParamsPredefined && data.value !== undefined && data.value !== null) {
                if (!isParameterTypeCheck(parameter, data.value))
                    throw new errorHandler_1.ServerError("Invalid Parameter Value Sent", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                value[parameter.type] = data.value;
            }
            let parameterValue = parameter.value;
            let actionTemplateParameterData = {
                name: data.name || parameter.name,
                type: parameter.type,
                value: data.isParamsPredefined && data.value !== undefined && data.value !== null ? value : parameterValue,
                actionTemplateId: actionTemplate.id,
                parameterId: parameter.id,
                isParamsPredefined: data.isParamsPredefined,
            };
            const actionTemplateParameter = await (0, srvc_actionTemplateParameter_1.srvcActionTemplateParameterCreate)({
                data: actionTemplateParameterData,
            }, transaction);
            return { actionTemplateParameter };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        serverLogger_1.serverLogger.info(`ActionTemplateParameter Successfully Generated: ${actionTemplateParameter.id}`, {
            documentId: actionTemplateParameter.id,
            documentName: actionTemplateParameter.name,
            operation: "CREATE",
            documentType: "ACTION_TEMPLATE_PARAMETER",
            ref: {
                actionTemplateId: actionTemplateParameter?.actionTemplateId,
                parameterId: actionTemplateParameter?.parameterId,
                type: actionTemplateParameter?.type,
                value: JSON.stringify(actionTemplateParameter?.value),
            },
        });
        return { actionTemplateParameter };
    }
    catch (err) {
        throw err;
    }
}
exports.handleActionTemplateParameterCreate = handleActionTemplateParameterCreate;
async function handleActionTemplateParameterCreateMany(actionTemplate, data) {
    try {
        let actionTemplateParameters = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(data.map(async (data) => {
                data = {
                    name: data.name,
                    value: data.value,
                    parameterId: data.parameterId,
                    isParamsPredefined: data.isParamsPredefined,
                };
                let parameter = await (0, services_1.srvcParameterReadById)(data.parameterId);
                if (!parameter)
                    throw new errorHandler_1.ServerError("No Parameter found of provided ParameterId: " + data.parameterId, errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (data.isParamsPredefined && (data.value === undefined || data.value === null))
                    throw new errorHandler_1.ServerError("Provide Parameter Value", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                let value = {};
                if (data.isParamsPredefined && data.value !== undefined && data.value !== null) {
                    if (!isParameterTypeCheck(parameter, data.value))
                        throw new errorHandler_1.ServerError("Invalid Parameter Value Sent", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    value[parameter.type] = data.value;
                }
                let parameterValue = parameter.value;
                let actionTemplateParameterData = {
                    name: data.name || parameter.name,
                    type: parameter.type,
                    value: data.isParamsPredefined && data.value !== undefined && data.value !== null ? value : parameterValue,
                    actionTemplateId: actionTemplate.id,
                    parameterId: parameter.id,
                    isParamsPredefined: data.isParamsPredefined,
                };
                const actionTemplateParameter = await (0, srvc_actionTemplateParameter_1.srvcActionTemplateParameterCreate)({
                    data: actionTemplateParameterData,
                }, transaction);
                serverLogger_1.serverLogger.info(`ActionTemplateParameter Successfully Generated: ${actionTemplateParameter.id}`, {
                    documentId: actionTemplateParameter.id,
                    documentName: actionTemplateParameter.name,
                    operation: "CREATE",
                    ref: {
                        actionTemplateId: actionTemplateParameter?.actionTemplateId,
                        parameterId: actionTemplateParameter?.parameterId,
                        type: actionTemplateParameter?.type,
                        value: JSON.stringify(actionTemplateParameter?.value),
                    },
                });
                return { actionTemplateParameter };
            }));
            return resp.map((actionTemplateParameter) => {
                if (actionTemplateParameter.status === "rejected" && actionTemplateParameter.reason) {
                    actionTemplateParameter.reason = {
                        message: actionTemplateParameter.reason.message,
                        stack: actionTemplateParameter.reason.stack,
                    };
                }
                return actionTemplateParameter;
            });
        }, { maxWait: 3000, timeout: 10000 });
        return actionTemplateParameters;
    }
    catch (err) {
        throw err;
    }
}
exports.handleActionTemplateParameterCreateMany = handleActionTemplateParameterCreateMany;
async function handleActionTemplateParameterUpdate(actionTemplateParameter, data) {
    data = {
        name: data.name,
        value: data.value,
        parameterId: data.parameterId,
        isParamsPredefined: data.isParamsPredefined,
    };
    try {
        let parameter = await (0, services_1.srvcParameterReadById)(actionTemplateParameter.parameterId);
        if (!parameter)
            throw new errorHandler_1.ServerError("No Parameter found of provided ParameterId: " + data.parameterId, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        if (data.parameterId && data.parameterId !== actionTemplateParameter.parameterId) {
            parameter = await (0, services_1.srvcParameterReadById)(data.parameterId);
            if (!parameter)
                throw new errorHandler_1.ServerError("No Parameter found of provided ParameterId: " + data.parameterId, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        }
        if (data.isParamsPredefined && (data.value === undefined || data.value === null))
            throw new errorHandler_1.ServerError("Provide Parameter Value", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        let value = {};
        if (data.isParamsPredefined && data.value !== undefined && data.value !== null) {
            if (!isParameterTypeCheck(parameter, data.value))
                throw new errorHandler_1.ServerError("Invalid Parameter Value Sent", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            value[parameter.type] = data.value;
        }
        if (data.isParamsPredefined === false) {
            actionTemplateParameter.value = parameter.value;
        }
        let parameterValue = actionTemplateParameter.value;
        let actionTemplateParameterData = {
            name: data.name,
            type: actionTemplateParameter.type,
            value: data.isParamsPredefined && data.value !== undefined && data.value !== null ? value : parameterValue,
            parameterId: data.parameterId,
            isParamsPredefined: data.isParamsPredefined,
        };
        const actionTemplateParameterUpdate = await (0, srvc_actionTemplateParameter_1.srvcActionTemplateParameterUpdate)({
            where: {
                id: actionTemplateParameter.id,
            },
            data: actionTemplateParameterData,
        });
        serverLogger_1.serverLogger.info(`ActionTemplateParameter Successfully Updated: ${actionTemplateParameterUpdate.id}`, {
            documentId: actionTemplateParameterUpdate.id,
            documentName: actionTemplateParameterUpdate.name,
            operation: "UPDATE",
            ref: {
                actionTemplateId: actionTemplateParameterUpdate?.actionTemplateId,
                parameterId: actionTemplateParameterUpdate?.parameterId,
                type: actionTemplateParameterUpdate?.type,
                value: JSON.stringify(actionTemplateParameterUpdate?.value),
            },
        });
        return actionTemplateParameterUpdate;
    }
    catch (err) {
        throw err;
    }
}
exports.handleActionTemplateParameterUpdate = handleActionTemplateParameterUpdate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hY3Rpb25UZW1wbGF0ZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9hcGkvY3RybC1hY3Rpb25UZW1wbGF0ZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFRNkI7QUFFN0IsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUNwRSxpRkFRaUQ7QUFDakQsbUdBQXdJO0FBQ3hJLHFDQUErRjtBQUUvRix1RUFBNEY7QUFFNUYsU0FBZ0Isb0JBQW9CLENBQUMsU0FBb0MsRUFBRSxLQUFVO0lBQ3BGLElBQ0MsQ0FBQyxTQUFTO1FBQ1YsQ0FBQyxDQUNBLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxRQUFRLElBQUksT0FBTyxLQUFLLEtBQUssUUFBUSxDQUFDO1lBQzFELENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxTQUFTLElBQUksT0FBTyxLQUFLLEtBQUssU0FBUyxDQUFDO1lBQzVELENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxPQUFPLElBQUksT0FBTyxLQUFLLEtBQUssUUFBUSxDQUFDO1lBQ3pELENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxTQUFTLElBQUksT0FBTyxLQUFLLEtBQUssUUFBUSxJQUFJLEtBQUssR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQzlFLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxNQUFNLElBQUksT0FBTyxLQUFLLEtBQUssUUFBUSxDQUFDO1lBQ3hELENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxNQUFNLElBQUssU0FBUyxDQUFDLEtBQStCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQztZQUMxRyxDQUFDLFNBQVMsQ0FBQyxJQUFJLEtBQUssYUFBYTtnQkFDaEMsT0FBTyxLQUFLLEtBQUssUUFBUTtnQkFDeEIsU0FBUyxDQUFDLEtBQTZCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxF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