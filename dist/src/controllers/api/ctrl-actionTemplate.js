"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleActionTemplateParameterUpdate = exports.handleActionTemplateParameterCreateMany = exports.handleActionTemplateParameterCreate = exports.handleActionTemplateTrigger = exports.handleActionTemplateDelete = exports.handleActionTemplateUpdateMany = exports.handleActionTemplateUpdate = exports.handleActionTemplateCreateMany = exports.handleActionTemplateCreate = exports.isParameterTypeCheck = void 0;
const services_1 = require("../../data/services");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const srvc_actionTemplate_1 = require("../../data/services/srvc-actionTemplate");
const srvc_actionTemplateParameter_1 = require("../../data/services/srvc-actionTemplateParameter");
const action_1 = require("./action");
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
                throw new Error("Invalid Messaging Policy Id.");
            const item = await (0, services_1.srvcItemReadById)(data.itemId, transaction);
            if (!item)
                throw new Error("Invalid Item Id.");
            if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
                throw new Error("ItemId and MessagiingPolicyId does not belong to same Communication Policy");
            if (data.actionTemplateParameters && data.actionTemplateParameters.length > 0) {
                data.actionTemplateParameters.map((actionTemplateParameter) => {
                    if (!messagingPolicy.parameterIds.includes(actionTemplateParameter.parameterId)) {
                        throw new Error("Parameter Ids are not in Messaging Policy's Parameters");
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
                    let parameter = await (0, services_1.srvcParameterReadById)(actionTemplateParameter.parameterId, transaction);
                    if (!parameter)
                        throw new Error("No Parameter found of provided ParameterId: " + actionTemplateParameter.parameterId);
                    if (actionTemplateParameter.isParamsPredefined &&
                        (actionTemplateParameter.value === undefined || actionTemplateParameter.value === null))
                        throw new Error("Provide Parameter Value");
                    let value = {};
                    if (actionTemplateParameter.isParamsPredefined &&
                        actionTemplateParameter.value !== undefined &&
                        actionTemplateParameter.value !== null) {
                        if (!isParameterTypeCheck(parameter, actionTemplateParameter.value))
                            throw new Error("Invalid Parameter Value Sent");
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
                }));
            }
            return { actionTemplate };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        serverLogger_1.serverLogger.info("ActionTemplate Successfully Generated: " + actionTemplate.id);
        (0, srvc_actionTemplate_1.srvcActionTemplateCache)({ item: actionTemplate.Item, actionTemplate: actionTemplate, messagingPolicy: actionTemplate.MessagingPolicy }, "CREATE");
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
                    throw new Error("Invalid Messaging Policy Id.");
                const item = await (0, services_1.srvcItemReadById)(data.itemId);
                if (!item)
                    throw new Error("Invalid Item Id.");
                if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
                    throw new Error("ItemId and MessagiingPolicyId does not belong to same Communication Policy");
                if (data.actionTemplateParameters && data.actionTemplateParameters.length > 0) {
                    data.actionTemplateParameters.map((actionTemplateParameter) => {
                        if (!messagingPolicy.parameterIds.includes(actionTemplateParameter.parameterId)) {
                            throw new Error("Parameter Ids are not in Messaging Policy's Parameters");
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
                        let parameter = await (0, services_1.srvcParameterReadById)(actionTemplateParameter.parameterId);
                        if (!parameter)
                            throw new Error("No Parameter found of provided ParameterId: " + actionTemplateParameter.parameterId);
                        if (actionTemplateParameter.isParamsPredefined &&
                            (actionTemplateParameter.value === undefined || actionTemplateParameter.value === null))
                            throw new Error("Provide Parameter Value");
                        let value = {};
                        if (actionTemplateParameter.isParamsPredefined &&
                            actionTemplateParameter.value !== undefined &&
                            actionTemplateParameter.value !== null) {
                            if (!isParameterTypeCheck(parameter, actionTemplateParameter.value))
                                throw new Error("Invalid Parameter Value Sent");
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
                    }));
                }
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
                throw new Error("Invalid Action Template Id.");
            let messagingPolicy = params.actionTemplate.MessagingPolicy;
            let item = params.actionTemplate.Item;
            if (params?.data?.messagingPolicyId && params?.data?.messagingPolicyId !== params?.actionTemplate?.messagingPolicyId) {
                const messagingPolicyInput = await (0, services_1.srvcMessagingPolicyReadById)(params.data.messagingPolicyId);
                if (!messagingPolicyInput)
                    throw new Error("Invalid Messaging Policy Id.");
                messagingPolicy = messagingPolicyInput;
            }
            if (params?.data?.itemId && params?.data?.itemId !== params?.actionTemplate?.itemId) {
                const itemInput = await (0, services_1.srvcItemReadById)(params.data.itemId);
                if (!itemInput)
                    throw new Error("Invalid Item Id.");
                item = itemInput;
            }
            if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
                throw new Error("ItemId and MessagiingPolicyId does not belong to same Communication Policy");
            const updatedActionTemplate = await (0, srvc_actionTemplate_1.srvcActionTemplateUpdate)({
                where: { id: params.actionTemplate.id },
                data: params.data,
            }, transaction);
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
                    throw new Error("Invalid Action Template Id.");
                let messagingPolicy = actionTemplate.MessagingPolicy;
                let item = actionTemplate.Item;
                if (data?.messagingPolicyId && data?.messagingPolicyId !== actionTemplate?.messagingPolicyId) {
                    const messagingPolicy = await (0, services_1.srvcMessagingPolicyReadById)(data.messagingPolicyId);
                    if (!messagingPolicy)
                        throw new Error("Invalid Messaging Policy Id.");
                }
                if (data?.itemId && data?.itemId !== actionTemplate?.itemId) {
                    const item = await (0, services_1.srvcItemReadById)(data.itemId);
                    if (!item)
                        throw new Error("Invalid Item Id.");
                }
                if (messagingPolicy.communicationPolicyId !== item.communicationPolicyId)
                    throw new Error("ItemId and MessagiingPolicyId does not belong to same Communication Policy");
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
            throw new Error("No Action Template found");
        if (!device)
            throw new Error("No Device Template found");
        if (device.itemId !== actionTemplate.itemId)
            throw new Error("Provided Device is not belongs to the actionTemplate's Item");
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
                throw new Error("No Parameter found of provided ParameterId: " + data.parameterId);
            if (data.isParamsPredefined && (data.value === undefined || data.value === null))
                throw new Error("Provide Parameter Value");
            let value = {};
            if (data.isParamsPredefined && data.value !== undefined && data.value !== null) {
                if (!isParameterTypeCheck(parameter, data.value))
                    throw new Error("Invalid Parameter Value Sent");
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
        serverLogger_1.serverLogger.info("ActionTemplate Successfully Generated: " + actionTemplate.id);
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
                    throw new Error("No Parameter found of provided ParameterId: " + data.parameterId);
                if (data.isParamsPredefined && (data.value === undefined || data.value === null))
                    throw new Error("Provide Parameter Value");
                let value = {};
                if (data.isParamsPredefined && data.value !== undefined && data.value !== null) {
                    if (!isParameterTypeCheck(parameter, data.value))
                        throw new Error("Invalid Parameter Value Sent");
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
            throw new Error("No Parameter found of provided ParameterId: " + data.parameterId);
        if (data.parameterId && data.parameterId !== actionTemplateParameter.parameterId) {
            parameter = await (0, services_1.srvcParameterReadById)(data.parameterId);
            if (!parameter)
                throw new Error("No Parameter found of provided ParameterId: " + data.parameterId);
        }
        if (data.isParamsPredefined && (data.value === undefined || data.value === null))
            throw new Error("Provide Parameter Value");
        let value = {};
        if (data.isParamsPredefined && data.value !== undefined && data.value !== null) {
            if (!isParameterTypeCheck(parameter, data.value))
                throw new Error("Invalid Parameter Value Sent");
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
        return actionTemplateParameterUpdate;
    }
    catch (err) {
        throw err;
    }
}
exports.handleActionTemplateParameterUpdate = handleActionTemplateParameterUpdate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1hY3Rpb25UZW1wbGF0ZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9hcGkvY3RybC1hY3Rpb25UZW1wbGF0ZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFRNkI7QUFFN0IsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUNwRSxpRkFPaUQ7QUFDakQsbUdBQXdJO0FBQ3hJLHFDQUErRjtBQUcvRixTQUFnQixvQkFBb0IsQ0FBQyxTQUFvQyxFQUFFLEtBQVU7SUFDcEYsSUFDQyxDQUFDLFNBQVM7UUFDVixDQUFDLENBQ0EsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFFBQVEsSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLENBQUM7WUFDMUQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFNBQVMsSUFBSSxPQUFPLEtBQUssS0FBSyxTQUFTLENBQUM7WUFDNUQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE9BQU8sSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLENBQUM7WUFDekQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLFNBQVMsSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLElBQUksS0FBSyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7WUFDOUUsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE1BQU0sSUFBSSxPQUFPLEtBQUssS0FBSyxRQUFRLENBQUM7WUFDeEQsQ0FBQyxTQUFTLENBQUMsSUFBSSxLQUFLLE1BQU0sSUFBSyxTQUFTLENBQUMsS0FBK0IsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEVBQUUsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQzFHLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxhQUFhO2dCQUNoQyxPQUFPLEtBQUssS0FBSyxRQUFRO2dCQUN4QixTQUFTLENBQUMsS0FBNkIsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEVBQUUsWUFBWSxJQUFJLEtBQUs7Z0JBQzlFLFNBQVMsQ0FBQyxLQUE2QixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsRUFBRSxZQUFZLElBQUksS0FBSyxDQUFDO1lBQ2pGLENBQUMsU0FBUyxDQUFDLElBQUksS0FBSyxlQUFlO2dCQUNsQyxPQUFPLEtBQUssS0FBSyxRQUFRO2dCQUN6QixLQUFLLEdBQUcsQ0FBQyxLQUFLLENBQUM7Z0JBQ2QsU0FBUyxDQUFDLEtBQTZCLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLFlBQVksSUFBSSxLQUFLO2dCQUM5RSxTQUFTLENBQUMsS0FBNkIsQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEVBQUUsWUFBWSxJQUFJLEtBQUssQ0FBQztZQUNqRixDQUFDLFNBQVMsQ0FBQyxJQUFJLEtBQUssT0FBTyxJQUFJLEtBQUssQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FDcEQsRUFDQSxDQUFDO1FBQ0YsT0FBTyxLQUFLLENBQUM7SUFDZCxDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU8sSUFBSSxDQUFDO0lBQ2IsQ0FBQztBQUNGLENBQUM7QUExQkQsb0RBMEJDO0FBRU0sS0FBSyxVQUFVLDBCQUEwQixDQUFDLElBWWhEO0lBQ0EsSUFBSSxDQUFDO1FBQ0osSUFBSSxHQUFHO1lBQ04sSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJO1lBQ2YsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO1lBQzNCLGlCQUFpQixFQUFFLElBQUksQ0FBQyxpQkFBaUI7WUFDekMsTUFBTSxFQUFFLElBQUksQ0FBQyxNQUFNO1lBQ25CLHdCQUF3QixFQUFFLElBQUksQ0FBQyx3QkFBd0I7WUFDdkQsa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtTQUMzQyxDQUFDO1FBQ0YsTUFBTSxFQUFFLGNBQWMsRUFBRSxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDbEQsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLE1BQU0sZUFBZSxHQUFvQyxNQUFNLElBQUEsc0NBQTJCLEVBQUMsSUFBSSxDQUFDLGlCQUFpQixFQUFFLFdBQVcsQ0FBQyxDQUFDO1lBQ2hJLElBQUksQ0FBQyxlQUFlO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsOEJBQThCLENBQUMsQ0FBQztZQUN0RSxNQUFNLElBQUksR0FBeUIsTUFBTSxJQUFBLDJCQUFnQixFQUFDLElBQUksQ0FBQyxNQUFNLEVBQUUsV0FBVyxDQUFDLENBQUM7WUFDcEYsSUFBSSxDQUFDLElBQUk7Z0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxrQkFBa0IsQ0FBQyxDQUFDO1lBQy9DLElBQUksZUFBZSxDQUFDLHFCQUFxQixLQUFLLElBQUksQ0FBQyxxQkFBcUI7Z0JBQ3ZFLE1BQU0sSUFBSSxLQUFLLENBQUMsNEVBQTRFLENBQUMsQ0FBQztZQUMvRixJQUFJLElBQUksQ0FBQyx3QkFBd0IsSUFBSSxJQUFJLENBQUMsd0JBQXdCLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO2dCQUMvRSxJQUFJLENBQUMsd0JBQXdCLENBQUMsR0FBRyxDQUFDLENBQUMsdUJBQXVCLEVBQUUsRUFBRTtvQkFDN0QsSUFBSSxDQUFDLGVBQWUsQ0FBQyxZQUFZLENBQUMsUUFBUSxDQUFDLHVCQUF1QixDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUM7d0JBQ2pGLE1BQU0sSUFBSSxLQUFLLENBQUMsd0RBQXdELENBQUMsQ0FBQztvQkFDM0UsQ0FBQztnQkFDRixDQUFDLENBQUMsQ0FBQztZQUNKLENBQUM7WUFDRCxJQUFJLGtCQUFrQixHQUFHO2dCQUN4QixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7Z0JBQ2YsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO2dCQUMzQixpQkFBaUIsRUFBRSxJQUFJLENBQUMsaUJBQWlCO2dCQUN6QyxNQUFNLEVBQUUsSUFBSSxDQUFDLE1BQU07Z0JBQ25CLGtCQUFrQixFQUFFLElBQUksQ0FBQyxrQkFBa0I7YUFDM0MsQ0FBQztZQUNGLElBQUksY0FBYyxHQUFHLE1BQU0sSUFBQSw4Q0FBd0IsRUFDbEQ7Z0JBQ0MsSUFBSSxFQUFFLGtCQUFrQjthQUN4QixFQUNELFdBQVcsQ0FDWCxDQUFDO1lBQ0YsSUFBSSxJQUFJLENBQUMsd0JBQXdCLElBQUksSUFBSSxDQUFDLHdCQUF3QixDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztnQkFDL0UsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUNoQixJQUFJLENBQUMsd0JBQXdCLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSx1QkFBdUIsRUFBRSxFQUFFO29CQUNuRSxJQUFJLFNBQVMsR0FBRyxNQUFNLElBQUEsZ0NBQXFCLEVBQUMsdUJBQXVCLENBQUMsV0FBVyxFQUFFLFdBQVcsQ0FBQyxDQUFDO29CQUM5RixJQUFJLENBQUMsU0FBUzt3QkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLDhDQUE4QyxHQUFHLHVCQUF1QixDQUFDLFdBQVcsQ0FBQyxDQUFDO29CQUN0SCxJQUNDLHVCQUF1QixDQUFDLGtCQUFrQjt3QkFDMUMsQ0FBQyx1QkFBdUIsQ0FBQyxLQUFLLEtBQUssU0FBUyxJQUFJLHVCQUF1QixDQUFDLEtBQUssS0FBSyxJQUFJLENBQUM7d0JBRXZGLE1BQU0sSUFBSSxLQUFLLENBQUMseUJBQXlCLENBQUMsQ0FBQztvQkFDNUMsSUFBSSxLQUFLLEdBQXdCLEVBQUUsQ0FBQztvQkFDcEMsSUFDQyx1QkFBdUIsQ0FBQyxrQkFBa0I7d0JBQzFDLHVCQUF1QixDQUFDLEtBQUssS0FBSyxTQUFTO3dCQUMzQyx1QkFBdUIsQ0FBQyxLQUFLLEtBQUssSUFBSSxFQUNyQyxDQUFDO3dCQUNGLElBQUksQ0FBQyxvQkFBb0IsQ0FBQyxTQUFTLEVBQUUsdUJBQXVCLENBQUMsS0FBSyxDQUFDOzRCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsOEJBQThCLENBQUMsQ0FBQzt3QkFDckgsS0FBSyxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsR0FBRyx1QkFBdUIsQ0FBQyxLQUFLLENBQUM7b0JBQ3ZELENBQUM7b0JBQ0QsSUFBSSxjQUFjLEdBQVEsU0FBUyxDQUFDLEtBQUssQ0FBQztvQkFDMUMsTUFBTSxJQUFBLGdFQUFpQyxFQUN0Qzt3QkFDQyxJQUFJLEVBQUU7NEJBQ0wsSUFBSSxFQUFFLHVCQUF1QixDQUFDLElBQUksSUFBSSxTQUFTLENBQUMsSUFBSTs0QkFDcEQsSUFBSSxFQUFFLFNBQVMsQ0FBQyxJQUFJOzRCQUNwQixLQUFLLEVBQ0osdUJBQXVCLENBQUMsa0JBQWtCO2dDQUMxQyx1QkFBdUIsQ0FBQyxLQUFLLEtBQUssU0FBUztnQ0FDM0MsdUJBQXVCLENBQUMsS0FBSyxLQUFLLElBQUk7Z0NBQ3JDLENBQUMsQ0FBQyxLQUFLO2dDQUNQLENBQUMsQ0FBQyxjQUFjOzRCQUNsQixnQkFBZ0IsRUFBRSxjQUFjLENBQUMsRUFBRTs0QkFDbkMsV0FBVyxFQUFFLFNBQVMsQ0FBQyxFQUFFOzRCQUN6QixrQkFBa0IsRUFBRSx1QkFBdUIsQ0FBQyxrQkFBa0I7eUJBQzlEO3FCQUNELEVBQ0QsV0FBVyxDQUNYLENBQUM7Z0JBQ0gsQ0FBQyxDQUFDLENBQ0YsQ0FBQztZQUNILENBQUM7WUFDRCxPQUFPLEVBQUUsY0FBYyxFQUFFLENBQUM7UUFDM0IsQ0FBQyxFQUNEO1lBQ0MsT0FBTyxFQUFFLElBQUk7WUFDYixPQUFPLEVBQUUsS0FBSztTQUNkLENBQ0QsQ0FBQztRQUNGLDJCQUFZLENBQUMsSUFBSSxDQUFDLHlDQUF5QyxHQUFHLGNBQWMsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUVqRixJQUFBLDZDQUF1QixFQUN0QixFQUFFLElBQUksRUFBRSxjQUFjLENBQUMsSUFBSSxFQUFFLGNBQWMsRUFBRSxjQUFjLEVBQUUsZUFBZSxFQUFFLGNBQWMsQ0FBQyxlQUFlLEVBQUUsRUFDOUcsUUFBUSxDQUNSLENBQUM7UUFFRixPQUFPLEVBQUUsY0FBYyxFQUFFLENBQUM7SUFDM0IsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBN0dELGdFQTZHQztBQUVNLEtBQUssVUFBVSw4QkFBOEIsQ0FDbkQsSUFZRztJQUVILElBQUksQ0FBQztRQUNKLElBQUksZUFBZSxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDN0MsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLElBQUksSUFBSSxHQUFHLE1BQU0sT0FBTyxDQUFDLFVBQVUsQ0FDbEMsSUFBSSxDQUFDLEdBQUcsQ0FDUCxLQUFLLEVBQUUsSUFZTixFQUFFLEVBQUU7Z0JBQ0osSUFBSSxHQUFHO29CQUNOLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtvQkFDZixVQUFVLEVBQUUsSUFBSSxDQUFDLFVBQVU7b0JBQzNCLGlCQUFpQixFQUFFLElBQUksQ0FBQyxpQkFBaUI7b0JBQ3pDLE1BQU0sRUFBRSxJQUFJLENBQUMsTUFBTTtvQkFDbkIsd0JBQXdCLEVBQUUsSUFBSSxDQUFDLHdCQUF3QjtvQkFDdkQsa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtpQkFDM0MsQ0FBQztnQkFDRixNQUFNLGVBQWUsR0FBb0MsTUFBTSxJQUFBLHNDQUEyQixFQUFDLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDO2dCQUNuSCxJQUFJLENBQUMsZUFBZTtvQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLDhCQUE4QixDQUFDLENBQUM7Z0JBQ3RFLE1BQU0sSUFBSSxHQUF5QixNQUFNLElBQUEsMkJBQWdCLEVBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxDQUFDO2dCQUN2RSxJQUFJLENBQUMsSUFBSTtvQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLGtCQUFrQixDQUFDLENBQUM7Z0JBQy9DLElBQUksZUFBZSxDQUFDLHFCQUFxQixLQUFLLElBQUksQ0FBQyxxQkFBcUI7b0JBQ3ZFLE1BQU0sSUFBSSxLQUFLLENBQUMsNEVBQTRFLENBQUMsQ0FBQztnQkFDL0YsSUFBSSxJQUFJLENBQUMsd0JBQXdCLElBQUksSUFBSSxDQUFDLHdCQUF3QixDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztvQkFDL0UsSUFBSSxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLHVCQUF1QixFQUFFLEVBQUU7d0JBQzdELElBQUksQ0FBQyxlQUFlLENBQUMsWUFBWSxDQUFDLFFBQVEsQ0FBQyx1QkFBdUIsQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDOzRCQUNqRixNQUFNLElBQUksS0FBSyxDQUFDLHdEQUF3RCxDQUFDLENBQUM7d0JBQzNFLENBQUM7b0JBQ0YsQ0FBQyxDQUFDLENBQUM7Z0JBQ0osQ0FBQztnQkFDRCxJQUFJLGtCQUFrQixHQUFHO29CQUN4QixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7b0JBQ2YsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO29CQUMzQixpQkFBaUIsRUFBRSxJQUFJLENBQUMsaUJBQWlCO29CQUN6QyxNQUFNLEVBQUUsSUFBSSxDQUFDLE1BQU07b0JBQ25CLGtCQUFrQixFQUFFLElBQUksQ0FBQyxrQkFBa0I7aUJBQzNDLENBQUM7Z0JBQ0YsSUFBSSxjQUFjLEdBQUcsTUFBTSxJQUFBLDhDQUF3QixFQUNsRDtvQkFDQyxJQUFJLEVBQUUsa0JBQWtCO2lCQUN4QixFQUNELFdBQVcsQ0FDWCxDQUFDO2dCQUNGLElBQUksSUFBSSxDQUFDLHdCQUF3QixJQUFJLElBQUksQ0FBQyx3QkFBd0IsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7b0JBQy9FLE1BQU0sT0FBTyxDQUFDLFVBQVUsQ0FDdkIsSUFBSSxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsdUJBQXVCLEVBQUUsRUFBRTt3QkFDbkUsSUFBSSxTQUFTLEdBQUcsTUFBTSxJQUFBLGdDQUFxQixFQUFDLHVCQUF1QixDQUFDLFdBQVcsQ0FBQyxDQUFDO3dCQUNqRixJQUFJLENBQUMsU0FBUzs0QkFDYixNQUFNLElBQUksS0FBSyxDQUFDLDhDQUE4QyxHQUFHLHVCQUF1QixDQUFDLFdBQVcsQ0FBQyxDQUFDO3dCQUN2RyxJQUNDLHVCQUF1QixDQUFDLGtCQUFrQjs0QkFDMUMsQ0FBQyx1QkFBdUIsQ0FBQyxLQUFLLEtBQUssU0FBUyxJQUFJLHVCQUF1QixDQUFDLEtBQUssS0FBSyxJQUFJLENBQUM7NEJBRXZGLE1BQU0sSUFBSSxLQUFLLENBQUMseUJBQXlCLENBQUMsQ0FBQzt3QkFDNUMsSUFBSSxLQUFLLEdBQXdCLEVBQUUsQ0FBQzt3QkFDcEMsSUFDQyx1QkFBdUIsQ0FBQyxrQkFBa0I7NEJBQzFDLHVCQUF1QixDQUFDLEtBQUssS0FBSyxTQUFTOzRCQUMzQyx1QkFBdUIsQ0FBQyxLQUFLLEtBQUssSUFBSSxFQUNyQyxDQUFDOzRCQUNGLElBQUksQ0FBQyxvQkFBb0IsQ0FBQyxTQUFTLEVBQUUsdUJBQXVCLENBQUMsS0FBSyxDQUFDO2dDQUNsRSxNQUFNLElBQUksS0FBSyxDQUFDLDhCQUE4QixDQUFDLENBQUM7NEJBQ2pELEtBQUssQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEdBQUcsdUJBQXVCLENBQUMsS0FBSyxDQUFDO3dCQUN2RCxDQUFDO3dCQUNELElBQUksY0FBYyxHQUFRLFNBQVMsQ0FBQyxLQUFLLENBQUM7d0JBQzFDLE1BQU0sSUFBQSxnRUFBaUMsRUFDdEM7NEJBQ0MsSUFBSSxFQUFFO2dDQUNMLElBQUksRUFBRSx1QkFBdUIsQ0FBQyxJQUFJLElBQUksU0FBUyxDQUFDLElBQUk7Z0NBQ3BELElBQUksRUFBRSxTQUFTLENBQUMsSUFBSTtnQ0FDcEIsS0FBSyxFQUNKLHVCQUF1QixDQUFDLGtCQUFrQjtvQ0FDMUMsdUJBQXVCLENBQUMsS0FBSyxLQUFLLFNBQVM7b0NBQzNDLHVCQUF1QixDQUFDLEtBQUssS0FBSyxJQUFJO29DQUNyQyxDQUFDLENBQUMsS0FBSztvQ0FDUCxDQUFDLENBQUMsY0FBYztnQ0FDbEIsZ0JBQWdCLEVBQUUsY0FBYyxDQUFDLEVBQUU7Z0NBQ25DLFdBQVcsRUFBRSxTQUFTLENBQUMsRUFBRTtnQ0FDekIsa0JBQWtCLEVBQUUsdUJBQXVCLENBQUMsa0JBQWtCOzZCQUM5RDt5QkFDRCxFQUNELFdBQVcsQ0FDWCxDQUFDO29CQUNILENBQUMsQ0FBQyxDQUNGLENBQUM7Z0JBQ0gsQ0FBQztnQkFDRCxPQUFPLEVBQUUsY0FBYyxFQUFFLENBQUM7WUFDM0IsQ0FBQyxDQUNELENBQ0QsQ0FBQztZQUNGLE9BQU8sSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLGNBQWMsRUFBRSxFQUFFO2dCQUNsQyxJQUFJLGNBQWMsQ0FBQyxNQUFNLEtBQUssVUFBVSxJQUFJLGNBQWMsQ0FBQyxNQUFNLEVBQUUsQ0FBQztvQkFDbkUsY0FBYyxDQUFDLE1BQU0sR0FBRyxFQUFFLE9BQU8sRUFBRSxjQUFjLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxLQUFLLEVBQUUsY0FBYyxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUUsQ0FBQztnQkFDeEcsQ0FBQztnQkFDRCxPQUFPLGNBQWMsQ0FBQztZQUN2QixDQUFDLENBQUMsQ0FBQztRQUNKLENBQUMsRUFDRCxFQUFFLE9BQU8sRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLEtBQUssRUFBRSxDQUNqQyxDQUFDO1FBRUYsZUFBZSxDQUFDLEdBQUcsQ0FBQyxDQUFDLGNBQWMsRUFBRSxFQUFFO1lBQ3RDLElBQUksY0FBYyxDQUFDLE1BQU0sS0FBSyxXQUFXLEVBQUUsQ0FBQztnQkFDM0MsSUFBQSw2Q0FBdUIsRUFDdEI7b0JBQ0MsSUFBSSxFQUFFLGNBQWMsQ0FBQyxLQUFLLENBQUMsY0FBYyxDQUFDLElBQUk7b0JBQzlDLGNBQWMsRUFBRSxjQUFjLENBQUMsS0FBSyxDQUFDLGNBQWM7b0JBQ25ELGVBQWUsRUFBRSxjQUFjLENBQUMsS0FBSyxDQUFDLGNBQWMsQ0FBQyxlQUFlO2lCQUNwRSxFQUNELGFBQWEsQ0FDYixDQUFDO1lBQ0gsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO1FBRUgsT0FBTyxlQUFlLENBQUM7SUFDeEIsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBN0lELHdFQTZJQztBQUVNLEtBQUssVUFBVSwwQkFBMEIsQ0FBQyxNQVNoRDtJQUNBLElBQUksQ0FBQztRQUNKLE1BQU0sQ0FBQyxJQUFJLEdBQUc7WUFDYixJQUFJLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJO1lBQ3RCLFVBQVUsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFVBQVU7WUFDbEMsaUJBQWlCLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxpQkFBaUI7WUFDaEQsTUFBTSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTTtZQUMxQixrQkFBa0IsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLGtCQUFrQjtTQUNsRCxDQUFDO1FBQ0YsTUFBTSxFQUFFLHFCQUFxQixFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUN6RCxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsSUFBSSxDQUFDLE1BQU0sQ0FBQyxjQUFjO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsNkJBQTZCLENBQUMsQ0FBQztZQUMzRSxJQUFJLGVBQWUsR0FBRyxNQUFNLENBQUMsY0FBYyxDQUFDLGVBQWUsQ0FBQztZQUM1RCxJQUFJLElBQUksR0FBRyxNQUFNLENBQUMsY0FBYyxDQUFDLElBQUksQ0FBQztZQUN0QyxJQUFJLE1BQU0sRUFBRSxJQUFJLEVBQUUsaUJBQWlCLElBQUksTUFBTSxFQUFFLElBQUksRUFBRSxpQkFBaUIsS0FBSyxNQUFNLEVBQUUsY0FBYyxFQUFFLGlCQUFpQixFQUFFLENBQUM7Z0JBQ3RILE1BQU0sb0JBQW9CLEdBQW9DLE1BQU0sSUFBQSxzQ0FBMkIsRUFBQyxNQUFNLENBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLENBQUM7Z0JBQy9ILElBQUksQ0FBQyxvQkFBb0I7b0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyw4QkFBOEIsQ0FBQyxDQUFDO2dCQUMzRSxlQUFlLEdBQUcsb0JBQW9CLENBQUM7WUFDeEMsQ0FBQztZQUNELElBQUksTUFBTSxFQUFFLElBQUksRUFBRSxNQUFNLElBQUksTUFBTSxFQUFFLElBQUksRUFBRSxNQUFNLEtBQUssTUFBTSxFQUFFLGNBQWMsRUFBRSxNQUFNLEVBQUUsQ0FBQztnQkFDckYsTUFBTSxTQUFTLEdBQXlCLE1BQU0sSUFBQSwyQkFBZ0IsRUFBQyxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxDQUFDO2dCQUNuRixJQUFJLENBQUMsU0FBUztvQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLGtCQUFrQixDQUFDLENBQUM7Z0JBQ3BELElBQUksR0FBRyxTQUFTLENBQUM7WUFDbEIsQ0FBQztZQUNELElBQUksZUFBZSxDQUFDLHFCQUFxQixLQUFLLElBQUksQ0FBQyxxQkFBcUI7Z0JBQ3ZFLE1BQU0sSUFBSSxLQUFLLENBQUMsNEVBQTRFLENBQUMsQ0FBQztZQUMvRixNQUFNLHFCQUFxQixHQUFHLE1BQU0sSUFBQSw4Q0FBd0IsRUFDM0Q7Z0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLE1BQU0sQ0FBQyxjQUFlLENBQUMsRUFBRSxFQUFFO2dCQUN4QyxJQUFJLEVBQUUsTUFBTSxDQUFDLElBQUk7YUFDakIsRUFDRCxXQUFXLENBQ1gsQ0FBQztZQUNGLE9BQU8sRUFBRSxxQkFBcUIsRUFBRSxDQUFDO1FBQ2xDLENBQUMsRUFDRDtZQUNDLE9BQU8sRUFBRSxJQUFJO1lBQ2IsT0FBTyxFQUFFLEtBQUs7U0FDZCxDQUNELENBQUM7UUFFRixJQUFBLDZDQUF1QixFQUN0QixFQUFFLElBQUksRUFBRSxxQkFBcUIsQ0FBQyxJQUFJLEVBQUUsY0FBYyxFQUFFLHFCQUFxQixFQUFFLGVBQWUsRUFBRSxxQkFBcUIsQ0FBQyxlQUFlLEVBQUUsRUFDbkksUUFBUSxDQUNSLENBQUM7UUFFRixPQUFPLEVBQUUscUJBQXFCLEVBQUUsQ0FBQztJQUNsQyxDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUEzREQsZ0VBMkRDO0FBRU0sS0FBSyxVQUFVLDhCQUE4QixDQUFDLE1BU3BEO0lBQ0EsSUFBSSxDQUFDO1FBQ0osSUFBSSxhQUFhLEdBQVUsRUFBRSxDQUFDO1FBQzlCLElBQUksZUFBZSxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDN0MsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLElBQUksSUFBSSxHQUFHLE1BQU0sT0FBTyxDQUFDLFVBQVUsQ0FDbEMsTUFBTSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQ2QsS0FBSyxFQUFFLElBT04sRUFBRSxFQUFFO2dCQUNKLElBQUksY0FBYyxHQUFHLE1BQU0sSUFBQSxnREFBMEIsRUFBQyxJQUFJLENBQUMsRUFBRSxDQUFDLENBQUM7Z0JBQy9ELElBQUksQ0FBQyxjQUFjO29CQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsNkJBQTZCLENBQUMsQ0FBQztnQkFDcEUsSUFBSSxlQUFlLEdBQUcsY0FBYyxDQUFDLGVBQWUsQ0FBQztnQkFDckQsSUFBSSxJQUFJLEdBQUcsY0FBYyxDQUFDLElBQUksQ0FBQztnQkFDL0IsSUFBSSxJQUFJLEVBQUUsaUJBQWlCLElBQUksSUFBSSxFQUFFLGlCQUFpQixLQUFLLGNBQWMsRUFBRSxpQkFBaUIsRUFBRSxDQUFDO29CQUM5RixNQUFNLGVBQWUsR0FBb0MsTUFBTSxJQUFBLHNDQUEyQixFQUFDLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDO29CQUNuSCxJQUFJLENBQUMsZUFBZTt3QkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLDhCQUE4QixDQUFDLENBQUM7Z0JBQ3ZFLENBQUM7Z0JBQ0QsSUFBSSxJQUFJLEVBQUUsTUFBTSxJQUFJLElBQUksRUFBRSxNQUFNLEtBQUssY0FBYyxFQUFFLE1BQU0sRUFBRSxDQUFDO29CQUM3RCxNQUFNLElBQUksR0FBeUIsTUFBTSxJQUFBLDJCQUFnQixFQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQztvQkFDdkUsSUFBSSxDQUFDLElBQUk7d0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxrQkFBa0IsQ0FBQyxDQUFDO2dCQUNoRCxDQUFDO2dCQUNELElBQUksZUFBZSxDQUFDLHFCQUFxQixLQUFLLElBQUksQ0FBQyxxQkFBcUI7b0JBQ3ZFLE1BQU0sSUFBSSxLQUFLLENBQUMsNEVBQTRFLENBQUMsQ0FBQztnQkFDL0YsSUFBSSxVQUFVLEdBQUc7b0JBQ2hCLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtvQkFDZixVQUFVLEVBQUUsSUFBSSxDQUFDLFVBQVU7b0JBQzNCLGlCQUFpQixFQUFFLElBQUksQ0FBQyxpQkFBaUI7b0JBQ3pDLE1BQU0sRUFBRSxJQUFJLENBQUMsTUFBTTtvQkFDbkIsa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtpQkFDM0MsQ0FBQztnQkFDRixNQUFNLHFCQUFxQixHQUFHLE1BQU0sSUFBQSw4Q0FBd0IsRUFDM0Q7b0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLGNBQWMsQ0FBQyxFQUFFLEVBQUU7b0JBQ2hDLElBQUksRUFBRSxVQUFVO2lCQUNoQixFQUNELFdBQVcsQ0FDWCxDQUFDO2dCQUNGLE9BQU8sRUFBRSxxQkFBcUIsRUFBRSxDQUFDO1lBQ2xDLENBQUMsQ0FDRCxDQUNELENBQUM7WUFDRixPQUFPLElBQUksQ0FBQztRQUNiLENBQUMsRUFDRCxFQUFFLE9BQU8sRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLEtBQUssRUFBRSxDQUNqQyxDQUFDO1FBQ0YsZUFBZSxDQUFDLEdBQUcsQ0FBQyxDQUFDLGNBQWMsRUFBRSxFQUFFO1lBQ3RDLElBQUksY0FBYyxDQUFDLE1BQU0sS0FBSyxXQUFXLEVBQUUsQ0FBQztnQkFDM0MsSUFBQSw2Q0FBdUIsRUFDdEI7b0JBQ0MsSUFBSSxFQUFFLGNBQWMsQ0FBQyxLQUFLLENBQUMscUJBQXFCLENBQUMsSUFBSTtvQkFDckQsY0FBYyxFQUFFLGNBQWMsQ0FBQyxLQUFLLENBQUMscUJBQXFCO29CQUMxRCxlQUFlLEVBQUUsY0FBYyxDQUFDLEtBQUssQ0FBQyxxQkFBcUIsQ0FBQyxlQUFlO2lCQUMzRSxFQUNELGFBQWEsQ0FDYixDQUFDO1lBQ0gsQ0FBQztZQUNELElBQUksY0FBYyxDQUFDLE1BQU0sS0FBSyxVQUFVLElBQUksY0FBYyxDQUFDLE1BQU0sRUFBRSxDQUFDO2dCQUNuRSxjQUFjLENBQUMsTUFBTSxHQUFHLEVBQUUsT0FBTyxFQUFFLGNBQWMsQ0FBQyxNQUFNLENBQUMsT0FBTyxFQUFFLEtBQUssRUFBRSxjQUFjLENBQUMsTUFBTSxDQUFDLEtBQUssRUFBRSxDQUFDO1lBQ3hHLENBQUM7WUFDRCxPQUFPLGNBQWMsQ0FBQztRQUN2QixDQUFDLENBQUMsQ0FBQztRQUNILE9BQU8sRUFBRSxlQUFlLEVBQUUsYUFBYSxFQUFFLENBQUM7SUFDM0MsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBaEZELHdFQWdGQztBQUVNLEtBQUssVUFBVSwwQkFBMEIsQ0FBQyxjQUE4QztJQUM5RixJQUFJLENBQUM7UUFDSixNQUFNLEVBQUUscUJBQXFCLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3pELEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixNQUFNLHFCQUFxQixHQUFHLE1BQU0sSUFBQSw4Q0FBd0IsRUFDM0Q7Z0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLGNBQWMsRUFBRSxFQUFFLEVBQUU7YUFDakMsRUFDRCxXQUFXLENBQ1gsQ0FBQztZQUNGLE9BQU8sRUFBRSxxQkFBcUIsRUFBRSxDQUFDO1FBQ2xDLENBQUMsRUFDRDtZQUNDLE9BQU8sRUFBRSxJQUFJO1lBQ2IsT0FBTyxFQUFFLEtBQUs7U0FDZCxDQUNELENBQUM7UUFFRixPQUFPLHFCQUFxQixDQUFDO0lBQzlCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQXRCRCxnRUFzQkM7QUFFTSxLQUFLLFVBQVUsMkJBQTJCLENBQ2hELElBQXlCLEVBQ3pCLGNBQThDLEVBQzlDLE1BQThCLEVBQzlCLElBR0M7SUFFRCxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsY0FBYztZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsMEJBQTBCLENBQUMsQ0FBQztRQUNqRSxJQUFJLENBQUMsTUFBTTtZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsMEJBQTBCLENBQUMsQ0FBQztRQUN6RCxJQUFJLE1BQU0sQ0FBQyxNQUFNLEtBQUssY0FBYyxDQUFDLE1BQU07WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLDZEQUE2RCxDQUFDLENBQUM7UUFDNUgsTUFBTSxlQUFlLEdBQUcsTUFBTSxJQUFBLHNDQUEyQixFQUFDLGNBQWMsQ0FBQyxlQUFlLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDN0YsTUFBTSxVQUFVLEdBQXdCO1lBQ3ZDLCtEQUErRDtZQUMvRCxNQUFNLEVBQUUsTUFBTTtZQUNkLFFBQVEsRUFBRSxNQUFNLENBQUMsRUFBRTtZQUNuQixTQUFTLEVBQUU7Z0JBQ1YsWUFBWSxFQUFFLENBQUMsTUFBVyxFQUFFLEVBQUU7b0JBQzdCLE9BQU8sTUFBTSxDQUFDO2dCQUNmLENBQUM7YUFDRDtTQUNELENBQUM7UUFDRixJQUFJLFVBQStCLENBQUM7UUFDcEMsVUFBVSxHQUFHO1lBQ1osTUFBTSxFQUFFO2dCQUNQO29CQUNDLEtBQUssRUFBRSxJQUFBLGtDQUF5QixFQUFDLGVBQWdCLENBQUMsS0FBSyxFQUFFLFVBQVUsQ0FBQyxDQUFDLE1BQU07b0JBQzNFLE9BQU8sRUFBRSxFQUFFO29CQUNYLE9BQU8sRUFBRTt3QkFDUixHQUFHLEVBQUUsZUFBZSxFQUFFLEdBQUc7d0JBQ3pCLE1BQU0sRUFBRSxlQUFlLEVBQUUsTUFBTTtxQkFDL0I7aUJBQ0Q7YUFDRDtZQUNELGVBQWUsRUFBRSxJQUFJO1lBQ3JCLFdBQVcsRUFBRSxLQUFLO1lBQ2xCLFNBQVMsRUFBRSxJQUFJLEVBQUUsT0FBTyxDQUFDLEVBQUU7WUFDM0IsVUFBVSxFQUFFLGVBQWUsRUFBRSxXQUFXO1NBQ3hDLENBQUM7UUFDRixjQUFjLENBQUMsd0JBQXdCLEVBQUUsR0FBRyxDQUFDLENBQUMsdUJBQXVCLEVBQUUsRUFBRTtZQUN4RSxJQUFJLHVCQUF1QixDQUFDLGtCQUFrQixJQUFJLHVCQUF1QixDQUFDLEtBQUssRUFBRSxDQUFDO2dCQUNqRixJQUFJLEtBQUssR0FBUSx1QkFBdUIsQ0FBQyxLQUFLLENBQUM7Z0JBQy9DLFVBQVUsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLHVCQUF1QixDQUFDLElBQUksQ0FBQyxHQUFHLEtBQUssQ0FBQyx1QkFBdUIsQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUNsRyxDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsSUFBSSxJQUFJLElBQUksSUFBSSxDQUFDLHVCQUF1QixDQUFDLElBQUksQ0FBQyxFQUFFLENBQUM7b0JBQ2hELFVBQVUsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLHVCQUF1QixDQUFDLElBQUksQ0FBQyxHQUFHLElBQUksQ0FBQyx1QkFBdUIsQ0FBQyxJQUFJLENBQUMsQ0FBQztnQkFDakcsQ0FBQztZQUNGLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztRQUNILE1BQU0scUJBQXFCLEdBQUcsTUFBTSxJQUFBLDRCQUFtQixFQUFDLFVBQVUsRUFBRSxJQUFJLENBQUMsQ0FBQztRQUMxRSxPQUFPLHFCQUFxQixDQUFDO0lBQzlCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQXhERCxrRUF3REM7QUFFTSxLQUFLLFVBQVUsbUNBQW1DLENBQ3hELGNBQXdGLEVBQ3hGLElBQXNGO0lBRXRGLElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSztZQUNqQixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7WUFDN0Isa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtTQUMzQyxDQUFDO1FBQ0YsTUFBTSxFQUFFLHVCQUF1QixFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUMzRCxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsSUFBSSxTQUFTLEdBQUcsTUFBTSxJQUFBLGdDQUFxQixFQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQztZQUM5RCxJQUFJLENBQUMsU0FBUztnQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLDhDQUE4QyxHQUFHLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQztZQUNuRyxJQUFJLElBQUksQ0FBQyxrQkFBa0IsSUFBSSxDQUFDLElBQUksQ0FBQyxLQUFLLEtBQUssU0FBUyxJQUFJLElBQUksQ0FBQyxLQUFLLEtBQUssSUFBSSxDQUFDO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMseUJBQXlCLENBQUMsQ0FBQztZQUM3SCxJQUFJLEtBQUssR0FBd0IsRUFBRSxDQUFDO1lBQ3BDLElBQUksSUFBSSxDQUFDLGtCQUFrQixJQUFJLElBQUksQ0FBQyxLQUFLLEtBQUssU0FBUyxJQUFJLElBQUksQ0FBQyxLQUFLLEtBQUssSUFBSSxFQUFFLENBQUM7Z0JBQ2hGLElBQUksQ0FBQyxvQkFBb0IsQ0FBQyxTQUFTLEVBQUUsSUFBSSxDQUFDLEtBQUssQ0FBQztvQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLDhCQUE4QixDQUFDLENBQUM7Z0JBQ2xHLEtBQUssQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQztZQUNwQyxDQUFDO1lBQ0QsSUFBSSxjQUFjLEdBQVEsU0FBUyxDQUFDLEtBQUssQ0FBQztZQUMxQyxJQUFJLDJCQUEyQixHQUFHO2dCQUNqQyxJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUksSUFBSSxTQUFTLENBQUMsSUFBSTtnQkFDakMsSUFBSSxFQUFFLFNBQVMsQ0FBQyxJQUFJO2dCQUNwQixLQUFLLEVBQUUsSUFBSSxDQUFDLGtCQUFrQixJQUFJLElBQUksQ0FBQyxLQUFLLEtBQUssU0FBUyxJQUFJLElBQUksQ0FBQyxLQUFLLEtBQUssSUFBSSxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLGNBQWM7Z0JBQzFHLGdCQUFnQixFQUFFLGNBQWMsQ0FBQyxFQUFFO2dCQUNuQyxXQUFXLEVBQUUsU0FBUyxDQUFDLEVBQUU7Z0JBQ3pCLGtCQUFrQixFQUFFLElBQUksQ0FBQyxrQkFBa0I7YUFDM0MsQ0FBQztZQUNGLE1BQU0sdUJBQXVCLEdBQUcsTUFBTSxJQUFBLGdFQUFpQyxFQUN0RTtnQkFDQyxJQUFJLEVBQUUsMkJBQTJCO2FBQ2pDLEVBQ0QsV0FBVyxDQUNYLENBQUM7WUFDRixPQUFPLEVBQUUsdUJBQXVCLEVBQUUsQ0FBQztRQUNwQyxDQUFDLEVBQ0Q7WUFDQyxPQUFPLEVBQUUsSUFBSTtZQUNiLE9BQU8sRUFBRSxLQUFLO1NBQ2QsQ0FDRCxDQUFDO1FBQ0YsMkJBQVksQ0FBQyxJQUFJLENBQUMseUNBQXlDLEdBQUcsY0FBYyxDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBRWpGLE9BQU8sRUFBRSx1QkFBdUIsRUFBRSxDQUFDO0lBQ3BDLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQWpERCxrRkFpREM7QUFFTSxLQUFLLFVBQVUsdUNBQXVDLENBQzVELGNBQXdGLEVBQ3hGLElBQXdGO0lBRXhGLElBQUksQ0FBQztRQUNKLElBQUksd0JBQXdCLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUN0RCxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsSUFBSSxJQUFJLEdBQUcsTUFBTSxPQUFPLENBQUMsVUFBVSxDQUNsQyxJQUFJLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxJQUFzRixFQUFFLEVBQUU7Z0JBQ3pHLElBQUksR0FBRztvQkFDTixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7b0JBQ2YsS0FBSyxFQUFFLElBQUksQ0FBQyxLQUFLO29CQUNqQixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7b0JBQzdCLGtCQUFrQixFQUFFLElBQUksQ0FBQyxrQkFBa0I7aUJBQzNDLENBQUM7Z0JBQ0YsSUFBSSxTQUFTLEdBQUcsTUFBTSxJQUFBLGdDQUFxQixFQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQztnQkFDOUQsSUFBSSxDQUFDLFNBQVM7b0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyw4Q0FBOEMsR0FBRyxJQUFJLENBQUMsV0FBVyxDQUFDLENBQUM7Z0JBQ25HLElBQUksSUFBSSxDQUFDLGtCQUFrQixJQUFJLENBQUMsSUFBSSxDQUFDLEtBQUssS0FBSyxTQUFTLElBQUksSUFBSSxDQUFDLEtBQUssS0FBSyxJQUFJLENBQUM7b0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO2dCQUM3SCxJQUFJLEtBQUssR0FBd0IsRUFBRSxDQUFDO2dCQUNwQyxJQUFJLElBQUksQ0FBQyxrQkFBa0IsSUFBSSxJQUFJLENBQUMsS0FBSyxLQUFLLFNBQVMsSUFBSSxJQUFJLENBQUMsS0FBSyxLQUFLLElBQUksRUFBRSxDQUFDO29CQUNoRixJQUFJLENBQUMsb0JBQW9CLENBQUMsU0FBUyxFQUFFLElBQUksQ0FBQyxLQUFLLENBQUM7d0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyw4QkFBOEIsQ0FBQyxDQUFDO29CQUNsRyxLQUFLLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUM7Z0JBQ3BDLENBQUM7Z0JBQ0QsSUFBSSxjQUFjLEdBQVEsU0FBUyxDQUFDLEtBQUssQ0FBQztnQkFDMUMsSUFBSSwyQkFBMkIsR0FBRztvQkFDakMsSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJLElBQUksU0FBUyxDQUFDLElBQUk7b0JBQ2pDLElBQUksRUFBRSxTQUFTLENBQUMsSUFBSTtvQkFDcEIsS0FBSyxFQUFFLElBQUksQ0FBQyxrQkFBa0IsSUFBSSxJQUFJLENBQUMsS0FBSyxLQUFLLFNBQVMsSUFBSSxJQUFJLENBQUMsS0FBSyxLQUFLLElBQUksQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQyxjQUFjO29CQUMxRyxnQkFBZ0IsRUFBRSxjQUFjLENBQUMsRUFBRTtvQkFDbkMsV0FBVyxFQUFFLFNBQVMsQ0FBQyxFQUFFO29CQUN6QixrQkFBa0IsRUFBRSxJQUFJLENBQUMsa0JBQWtCO2lCQUMzQyxDQUFDO2dCQUNGLE1BQU0sdUJBQXVCLEdBQUcsTUFBTSxJQUFBLGdFQUFpQyxFQUN0RTtvQkFDQyxJQUFJLEVBQUUsMkJBQTJCO2lCQUNqQyxFQUNELFdBQVcsQ0FDWCxDQUFDO2dCQUNGLE9BQU8sRUFBRSx1QkFBdUIsRUFBRSxDQUFDO1lBQ3BDLENBQUMsQ0FBQyxDQUNGLENBQUM7WUFDRixPQUFPLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyx1QkFBdUIsRUFBRSxFQUFFO2dCQUMzQyxJQUFJLHVCQUF1QixDQUFDLE1BQU0sS0FBSyxVQUFVLElBQUksdUJBQXVCLENBQUMsTUFBTSxFQUFFLENBQUM7b0JBQ3JGLHVCQUF1QixDQUFDLE1BQU0sR0FBRzt3QkFDaEMsT0FBTyxFQUFFLHVCQUF1QixDQUFDLE1BQU0sQ0FBQyxPQUFPO3dCQUMvQyxLQUFLLEVBQUUsdUJBQXVCLENBQUMsTUFBTSxDQUFDLEtBQUs7cUJBQzNDLENBQUM7Z0JBQ0gsQ0FBQztnQkFDRCxPQUFPLHVCQUF1QixDQUFDO1lBQ2hDLENBQUMsQ0FBQyxDQUFDO1FBQ0osQ0FBQyxFQUNELEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFLENBQ2pDLENBQUM7UUFFRixPQUFPLHdCQUF3QixDQUFDO0lBQ2pDLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQTFERCwwRkEwREM7QUFFTSxLQUFLLFVBQVUsbUNBQW1DLENBQ3hELHVCQUFnRCxFQUNoRCxJQUF3RjtJQUV4RixJQUFJLEdBQUc7UUFDTixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7UUFDZixLQUFLLEVBQUUsSUFBSSxDQUFDLEtBQUs7UUFDakIsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1FBQzdCLGtCQUFrQixFQUFFLElBQUksQ0FBQyxrQkFBa0I7S0FDM0MsQ0FBQztJQUVGLElBQUksQ0FBQztRQUNKLElBQUksU0FBUyxHQUFHLE1BQU0sSUFBQSxnQ0FBcUIsRUFBQyx1QkFBdUIsQ0FBQyxXQUFXLENBQUMsQ0FBQztRQUNqRixJQUFJLENBQUMsU0FBUztZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsOENBQThDLEdBQUcsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDO1FBQ25HLElBQUksSUFBSSxDQUFDLFdBQVcsSUFBSSxJQUFJLENBQUMsV0FBVyxLQUFLLHVCQUF1QixDQUFDLFdBQVcsRUFBRSxDQUFDO1lBQ2xGLFNBQVMsR0FBRyxNQUFNLElBQUEsZ0NBQXFCLEVBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDO1lBQzFELElBQUksQ0FBQyxTQUFTO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsOENBQThDLEdBQUcsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDO1FBQ3BHLENBQUM7UUFDRCxJQUFJLElBQUksQ0FBQyxrQkFBa0IsSUFBSSxDQUFDLElBQUksQ0FBQyxLQUFLLEtBQUssU0FBUyxJQUFJLElBQUksQ0FBQyxLQUFLLEtBQUssSUFBSSxDQUFDO1lBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO1FBQzdILElBQUksS0FBSyxHQUF3QixFQUFFLENBQUM7UUFDcEMsSUFBSSxJQUFJLENBQUMsa0JBQWtCLElBQUksSUFBSSxDQUFDLEtBQUssS0FBSyxTQUFTLElBQUksSUFBSSxDQUFDLEtBQUssS0FBSyxJQUFJLEVBQUUsQ0FBQztZQUNoRixJQUFJLENBQUMsb0JBQW9CLENBQUMsU0FBUyxFQUFFLElBQUksQ0FBQyxLQUFLLENBQUM7Z0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyw4QkFBOEIsQ0FBQyxDQUFDO1lBQ2xHLEtBQUssQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQztRQUNwQyxDQUFDO1FBQ0QsSUFBSSxJQUFJLENBQUMsa0JBQWtCLEtBQUssS0FBSyxFQUFFLENBQUM7WUFDdkMsdUJBQXVCLENBQUMsS0FBSyxHQUFHLFNBQVMsQ0FBQyxLQUFLLENBQUM7UUFDakQsQ0FBQztRQUNELElBQUksY0FBYyxHQUFRLHVCQUF1QixDQUFDLEtBQUssQ0FBQztRQUN4RCxJQUFJLDJCQUEyQixHQUFHO1lBQ2pDLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLElBQUksRUFBRSx1QkFBdUIsQ0FBQyxJQUFJO1lBQ2xDLEtBQUssRUFBRSxJQUFJLENBQUMsa0JBQWtCLElBQUksSUFBSSxDQUFDLEtBQUssS0FBSyxTQUFTLElBQUksSUFBSSxDQUFDLEtBQUssS0FBSyxJQUFJLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsY0FBYztZQUMxRyxXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7WUFDN0Isa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtTQUMzQyxDQUFDO1FBQ0YsTUFBTSw2QkFBNkIsR0FBRyxNQUFNLElBQUEsZ0VBQWlDLEVBQUM7WUFDN0UsS0FBSyxFQUFFO2dCQUNOLEVBQUUsRUFBRSx1QkFBdUIsQ0FBQyxFQUFFO2FBQzlCO1lBQ0QsSUFBSSxFQUFFLDJCQUEyQjtTQUNqQyxDQUFDLENBQUM7UUFDSCxPQUFPLDZCQUE2QixDQUFDO0lBQ3RDLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQTdDRCxrRkE2Q0MifQ==