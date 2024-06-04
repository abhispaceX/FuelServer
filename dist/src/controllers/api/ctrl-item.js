"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleItemUpdateMany = exports.handleItemUpdate = exports.handleItemConfigCreate = exports.handleItemCreateMany = exports.handleItemCreate = void 0;
const services_1 = require("../../data/services");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const srvc_gateway_1 = require("../../data/services/srvc-gateway");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
async function handleItemCreate(data, organizationId, gatewayTransaction) {
    try {
        data = {
            name: data.name,
            communicationPolicyId: data.communicationPolicyId,
            itemCode: data.itemCode,
            description: data.description,
            image: data.image,
            isSecure: data.isSecure,
            metadata: data.metadata,
            tags: data.tags,
            componentCount: data.componentCount,
            parameterConfiguration: data.parameterConfiguration,
            gatewayId: data.gatewayId,
            isGateway: data.isGateway,
        };
        const { item, itemConfiguration, itemParamConfigurations, communicationPolicy, itemThingGroup } = await prisma_1.mongo.$transaction(async (transaction) => {
            if (data.gatewayId) {
                let gateway = await (0, srvc_gateway_1.srvcGatewayReadById)(data.gatewayId, gatewayTransaction ? gatewayTransaction : transaction);
                if (gateway)
                    data.communicationPolicyId = gateway.communicationPolicyId;
                else
                    throw new errorHandler_1.ServerError("Invalid Gateway Id.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (data.isGateway && gateway.primaryItemId)
                    throw new errorHandler_1.ServerError("Provided Gateway already has a Primary Item.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            if (data.isGateway && !data.gatewayId)
                throw new errorHandler_1.ServerError("This is Primary Item of a Gateway. Provide Its Gateway Id", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadFirst)({
                where: { id: data.communicationPolicyId },
                include: { ItemType: true, Messages: true },
            }, gatewayTransaction ? gatewayTransaction : transaction);
            if (!communicationPolicy)
                throw new errorHandler_1.ServerError("Invalid CommunicationPolicy Id.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            const itemTypeId = communicationPolicy.itemTypeId;
            const vendorId = communicationPolicy.ItemType?.vendorId;
            const modTags = data.tags
                ? data.tags.map((e) => {
                    return e.value;
                })
                : [];
            if (!itemTypeId || !vendorId)
                throw new errorHandler_1.ServerError("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            let modData = {
                name: data.name,
                communicationPolicyId: data.communicationPolicyId,
                itemCode: data.itemCode,
                description: data.description,
                image: data.image,
                isSecure: data.isSecure,
                metadata: data.metadata,
                vendorId: vendorId,
                itemTypeId: itemTypeId,
                tags: modTags,
                componentCount: undefined,
                parameterConfiguration: undefined,
                gatewayId: data.gatewayId,
                isGateway: data.isGateway,
            };
            const item = await (0, services_1.srvcItemCreate)({
                data: { ...modData, organizationId: organizationId },
            }, gatewayTransaction ? gatewayTransaction : transaction);
            if (data.componentCount && (data.componentCount < 1 || data.componentCount > 10))
                throw new errorHandler_1.ServerError("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            if (!data.componentCount)
                data["componentCount"] = 1;
            transaction = gatewayTransaction ? gatewayTransaction : transaction;
            let { itemConfiguration, itemParamConfigurations } = await handleItemConfigCreate({ item, communicationPolicy, data, transaction });
            const vendor = await (0, services_1.srvcVendorReadById)(item.vendorId);
            if (!vendor)
                throw new errorHandler_1.ServerError("Invalid Vendor Id Found, Problem when creating Item Thing Group.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS);
            const ThingGroupModTags = data.tags
                ? data.tags.map((e, i) => {
                    return { Key: `${e.key}`, Value: `${e.value}` };
                })
                : [];
            const itemThingGroup = await (0, ctrl_iot_thing_1.createThingGroup)({
                thingGroupName: `${item.id}`,
                description: item.description || "",
                tags: ThingGroupModTags,
                attributes: {
                    communicationPolicyId: item.communicationPolicyId,
                    itemTypeId: item.itemTypeId,
                    vendorId: item.ItemType?.vendorId ? item.ItemType?.vendorId : "WAVEFUEL",
                },
            });
            return { item, itemConfiguration, itemParamConfigurations, communicationPolicy, itemThingGroup };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        (0, services_1.srvcItemCache)({ item: item, itemConfiguration: itemConfiguration, itemParamConfigurations: itemParamConfigurations }, "CREATE");
        serverLogger_1.serverLogger.info("Item Successfully Generated: " + item.id, {
            documentId: item.id,
            documentName: item.name,
            documentType: "ITEM",
            operation: "CREATE",
            ref: {
                organizationId: item.organizationId,
                vendorId: item.vendorId,
                itemTypeId: item.itemTypeId,
                communicationPolicyId: item.communicationPolicyId,
                gatewayId: item?.gatewayId,
                isSecure: item.isSecure,
                isGateway: item.isGateway,
            },
        });
        return { item, itemThingGroup, communicationPolicy, itemParamConfigurations };
    }
    catch (err) {
        throw err;
    }
}
exports.handleItemCreate = handleItemCreate;
async function handleItemCreateMany(data, organizationId) {
    try {
        let items = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(data.map(async (_item) => {
                _item = {
                    name: _item.name,
                    communicationPolicyId: _item.communicationPolicyId,
                    itemCode: _item.itemCode,
                    description: _item.description,
                    image: _item.image,
                    isSecure: _item.isSecure,
                    metadata: _item.metadata,
                    tags: _item.tags,
                    componentCount: _item.componentCount,
                    parameterConfiguration: _item.parameterConfiguration,
                    gatewayId: _item.gatewayId,
                    isGateway: _item.isGateway,
                };
                if (_item.gatewayId) {
                    let gateway = await (0, srvc_gateway_1.srvcGatewayReadById)(_item.gatewayId);
                    if (gateway)
                        _item.communicationPolicyId = gateway.communicationPolicyId;
                    else
                        throw new errorHandler_1.ServerError("Invalid Gateway Id.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    if (_item.isGateway && gateway.primaryItemId)
                        throw new errorHandler_1.ServerError("Provided Gateway already has a Primary Item.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                if (_item.isGateway && !_item.gatewayId)
                    throw new errorHandler_1.ServerError("This is Primary Item of a Gateway. Provide Its Gateway Id", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadFirst)({
                    where: { id: _item.communicationPolicyId },
                    include: { ItemType: true, Messages: true },
                }, transaction);
                if (!communicationPolicy) {
                    throw new errorHandler_1.ServerError("Invalid CommunicationPolicy Id.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                const itemTypeId = communicationPolicy.itemTypeId;
                const vendorId = communicationPolicy.ItemType?.vendorId;
                const modTags = _item.tags
                    ? _item.tags.map((e) => {
                        return e.value;
                    })
                    : [];
                if (!itemTypeId || !vendorId) {
                    throw new errorHandler_1.ServerError("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                let modData = {
                    name: _item.name,
                    communicationPolicyId: _item.communicationPolicyId,
                    itemCode: _item.itemCode,
                    description: _item.description,
                    image: _item.image,
                    isSecure: _item.isSecure,
                    metadata: _item.metadata,
                    vendorId: vendorId,
                    itemTypeId: itemTypeId,
                    tags: modTags,
                    componentCount: undefined,
                    parameterConfiguration: undefined,
                };
                const item = await (0, services_1.srvcItemCreate)({
                    data: { ...modData, organizationId: organizationId },
                }, transaction);
                if (_item.componentCount && (_item.componentCount < 1 || _item.componentCount > 10))
                    throw new errorHandler_1.ServerError("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (!_item.componentCount)
                    _item["componentCount"] = 1;
                let { itemConfiguration, itemParamConfigurations } = await handleItemConfigCreate({
                    item,
                    communicationPolicy,
                    data: {
                        componentCount: _item.componentCount,
                        parameterConfiguration: _item.parameterConfiguration,
                    },
                    transaction,
                });
                const vendor = await (0, services_1.srvcVendorReadById)(item.vendorId);
                if (!vendor)
                    throw new errorHandler_1.ServerError("Invalid Vendor Id Found, Problem when creating Item Thing Group.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_IN_AWS);
                const _modTags = _item.tags
                    ? _item.tags.map((e, i) => {
                        return { Key: `${e.key}`, Value: `${e.value}` };
                    })
                    : [];
                const itemThingGroup = await (0, ctrl_iot_thing_1.createThingGroup)({
                    thingGroupName: `${item.id}`,
                    description: item.description || "",
                    tags: _modTags,
                    attributes: {
                        communicationPolicyId: item.communicationPolicyId,
                        itemTypeId: item.itemTypeId,
                        vendorId: item.ItemType?.vendorId ? item.ItemType?.vendorId : "WAVEFUEL",
                    },
                });
                serverLogger_1.serverLogger.info("Item Successfully Generated: " + item.id, {
                    documentId: item.id,
                    documentName: item.name,
                    documentType: "ITEM",
                    operation: "CREATE",
                    ref: {
                        organizationId: item.organizationId,
                        vendorId: item.vendorId,
                        itemTypeId: item.itemTypeId,
                        communicationPolicyId: item.communicationPolicyId,
                        gatewayId: item?.gatewayId,
                        isSecure: item.isSecure,
                        isGateway: item.isGateway,
                    },
                });
                return { item, itemThingGroup, itemConfiguration, itemParamConfigurations };
            }));
            return resp.map((itemType) => {
                if (itemType.status === "rejected" && itemType.reason) {
                    itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
                }
                return itemType;
            });
        }, { maxWait: 3000, timeout: 10000 });
        items.map((item) => {
            if (item.status === "fulfilled") {
                (0, services_1.srvcItemCache)({ item: item.value.item }, "CREATE_MANY");
            }
        });
        return items;
    }
    catch (err) {
        throw err;
    }
}
exports.handleItemCreateMany = handleItemCreateMany;
async function handleItemConfigCreate(params) {
    params.data = {
        componentCount: params.data.componentCount,
        parameterConfiguration: params.data.parameterConfiguration,
    };
    const itemConfiguration = await (0, services_1.srvcItemConfigurationCreate)({ data: { componentCount: params.data.componentCount ? params.data.componentCount : 1, itemId: params.item.id } }, params.transaction);
    let itemParamConfigurations;
    if (!params.communicationPolicy)
        throw new errorHandler_1.ServerError("No Communication Policy Found", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
    const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(params.communicationPolicy.id);
    if (itemConfiguration && communicationPolicy && communicationPolicy.isFirmwareControlled && params.data.parameterConfiguration) {
        if (params.data.parameterConfiguration && params.data.parameterConfiguration.length > 0) {
            itemParamConfigurations = await Promise.all(params.data.parameterConfiguration.map(async (e) => {
                if (!e.parameterId)
                    throw new errorHandler_1.ServerError("Invalid Parameter. Provide Parameter", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (!params.communicationPolicy)
                    throw new errorHandler_1.ServerError("Invalid CommunicationPolicy", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (!communicationPolicy.Messages || communicationPolicy.Messages.length === 0)
                    throw new errorHandler_1.ServerError("There are no Messaging Policies in the provided Communication Policy", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                let communicationPolicyParameterIds = [];
                communicationPolicy?.Messages.forEach((e) => {
                    if (e.parameterIds)
                        communicationPolicyParameterIds = [...communicationPolicyParameterIds, ...e.parameterIds];
                });
                communicationPolicyParameterIds = [...new Set(communicationPolicyParameterIds)];
                if (!communicationPolicyParameterIds.includes(e.parameterId))
                    throw new errorHandler_1.ServerError("This Parameter cannot be associated with this Item", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (e.componentNumber) {
                    let itemConfigurationComponentCount = itemConfiguration.componentCount ? itemConfiguration.componentCount : 1;
                    if (!(e.componentNumber >= 0 && e.componentNumber <= itemConfigurationComponentCount))
                        throw new errorHandler_1.ServerError("Invalid Component Number, it may be greater than the provided Component Count or is an Invalid Value.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    e.type = "COMPONENT";
                }
                else {
                    e.type = "DEVICE";
                }
                return await (0, services_1.srvcItemConfigParameterCreate)({
                    data: { ...e, itemConfigurationId: itemConfiguration.id },
                }, params.transaction);
            }));
        }
    }
    serverLogger_1.serverLogger.info("ItemConfiguration Successfully Generated: " + itemConfiguration.id, {
        documentId: itemConfiguration.id,
        documentType: "ITEMCONFIGURATION",
        operation: "CREATE",
        ref: {
            organizationId: itemConfiguration?.Item?.organizationId,
            vendorId: itemConfiguration?.Item?.vendorId,
            itemTypeId: itemConfiguration?.Item?.itemTypeId,
            communicationPolicyId: itemConfiguration?.Item?.communicationPolicyId,
            componentCount: itemConfiguration?.componentCount,
        },
    });
    return { itemConfiguration, itemParamConfigurations };
}
exports.handleItemConfigCreate = handleItemConfigCreate;
async function handleItemUpdate(params) {
    try {
        params.data = {
            name: params.data.name,
            communicationPolicyId: params.data.communicationPolicyId,
            itemCode: params.data.itemCode,
            description: params.data.description,
            image: params.data.image,
            isSecure: params.data.isSecure,
            metadata: params.data.metadata,
            tags: params.data.tags,
            componentCount: params.data.componentCount,
            parameterConfiguration: params.data.parameterConfiguration,
            gatewayId: params.data.gatewayId,
            isGateway: params.data.isGateway,
        };
        const { updatedItem, newThingGroup, components, itemConfiguration, newItemConfig } = await prisma_1.mongo.$transaction(async (transaction) => {
            if (!params.item)
                throw new errorHandler_1.ServerError("No Item Found", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            if (params.data.gatewayId) {
                let gateway = await (0, srvc_gateway_1.srvcGatewayReadById)(params.data.gatewayId);
                if (gateway)
                    params.data.communicationPolicyId = gateway.communicationPolicyId;
                else
                    throw new errorHandler_1.ServerError("Invalid Gateway Id.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                if (params.data.isGateway && gateway.primaryItemId && gateway.primaryItemId !== params?.item?.id)
                    throw new errorHandler_1.ServerError("Provided Gateway already has a Primary Item.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
            if (params.data.isGateway && !params.data.gatewayId && !params.item?.gatewayId)
                throw new errorHandler_1.ServerError("This is Primary Item of a Gateway. Provide Its Gateway Id", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            if (params.data.isGateway && params.item?.gatewayId) {
                if (params.item.Gateway?.primaryItemId && params.item.Gateway?.primaryItemId !== params?.item?.id)
                    throw new errorHandler_1.ServerError("Provided Gateway already has a Primary Item.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
            let newThingGroup, components;
            let itemConfiguration = await (0, services_1.srvcItemConfigurationReadById)(params.item.ItemConfiguration.id);
            let newItemConfig = null;
            if (!itemConfiguration)
                throw new errorHandler_1.ServerError("Invalid Item Configuration, Something went wrong when creating Item.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            const modTags = params.data.tags
                ? params.data.tags.map((e) => {
                    return e.value;
                })
                : params.item.tags;
            let modData = {
                ...params.data,
                tags: modTags,
                componentCount: undefined,
                parameterConfiguration: undefined,
                id: undefined,
            };
            if (params.data.communicationPolicyId && !params.data.parameterConfiguration)
                throw new errorHandler_1.ServerError("To change the Communication Policy Id a Parameter Configuration Object Needs to be sent in the Request.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            if (!params.data.communicationPolicyId && params.data.parameterConfiguration) {
                let contextData = { componentCount: params.data.componentCount, parameterConfiguration: params.data.parameterConfiguration };
                let newItemConfiguration = await handleItemParameterConfigurationUpdate({
                    item: params.item,
                    itemConfiguration,
                    communicationPolicy: params.item.CommunicationPolicy,
                    data: contextData,
                    transaction: transaction,
                });
                newItemConfig = newItemConfiguration.itemConfiguration;
            }
            if (params.data.communicationPolicyId &&
                params.data.parameterConfiguration &&
                params.data.communicationPolicyId !== params.item.communicationPolicyId) {
                let contextData = {
                    communicationPolicyId: params.data.communicationPolicyId,
                    componentCount: params.data.componentCount,
                    parameterConfiguration: params.data.parameterConfiguration,
                };
                let { communicationPolicy, itemThingGroup, newItemConfiguration } = await handleItemCommunicationPolicyUpdate({
                    item: params.item,
                    itemConfiguration,
                    data: contextData,
                    transaction: transaction,
                });
                newItemConfig = newItemConfiguration.itemConfiguration;
                newThingGroup = itemThingGroup;
            }
            if (params.data.componentCount && params.data.componentCount !== itemConfiguration.componentCount) {
                let contextData = {
                    componentCount: params.data.componentCount,
                    parameterConfiguration: params.data.parameterConfiguration,
                };
                components = await handleItemComponentCountUpdate({ item: params.item, itemConfiguration, data: contextData, transaction });
            }
            if (params?.item?.metadata && modData?.metadata?.action === "APPEND") {
                modData.metadata = { ...params.item.metadata, ...modData.metadata.data };
            }
            else {
                modData.metadata = modData.metadata?.data;
            }
            const updatedItem = await (0, services_1.srvcItemUpdate)({
                where: { id: params.item.id },
                data: modData,
            }, transaction);
            if (updatedItem.isGateway && !updatedItem.Gateway?.primaryItemId) {
                await (0, srvc_gateway_1.srvcGatewayUpdate)({
                    where: { id: updatedItem.Gateway?.id },
                    data: { primaryItemId: updatedItem.id },
                }, transaction);
            }
            return { updatedItem, newThingGroup, components, itemConfiguration, newItemConfig };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        (0, services_1.srvcItemCache)({ item: updatedItem, itemConfiguration: itemConfiguration, components: components, newItemConfig: newItemConfig }, "UPDATE");
        serverLogger_1.serverLogger.info("Item Successfully UPDATED: " + updatedItem.id, {
            documentId: updatedItem.id,
            documentName: updatedItem.name,
            documentType: "ITEM",
            operation: "UPDATE",
            ref: {
                organizationId: updatedItem.organizationId,
                vendorId: updatedItem.vendorId,
                itemTypeId: updatedItem.itemTypeId,
                communicationPolicyId: updatedItem.communicationPolicyId,
                gatewayId: updatedItem?.gatewayId,
                isSecure: updatedItem.isSecure,
                isGateway: updatedItem.isGateway,
            },
        });
        return { updatedItem, thingGroup: newThingGroup, components, newItemConfig };
    }
    catch (err) {
        throw err;
    }
}
exports.handleItemUpdate = handleItemUpdate;
async function handleItemUpdateMany(params) {
    try {
        let documentStore = [];
        let items = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(params.data.map(async (_item) => {
                let item = await (0, services_1.srvcItemReadById)(_item.id);
                if (!item)
                    throw new errorHandler_1.ServerError("Could not find the specified Item. Check your url parameters.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                _item = {
                    id: _item.id,
                    name: _item.name,
                    communicationPolicyId: _item.communicationPolicyId,
                    itemCode: _item.itemCode,
                    description: _item.description,
                    image: _item.image,
                    isSecure: _item.isSecure,
                    metadata: _item.metadata,
                    tags: _item.tags,
                    componentCount: _item.componentCount,
                    parameterConfiguration: _item.parameterConfiguration,
                    gatewayId: _item.gatewayId,
                    isGateway: _item.isGateway,
                };
                if (_item.gatewayId) {
                    let gateway = await (0, srvc_gateway_1.srvcGatewayReadById)(_item.gatewayId);
                    if (gateway)
                        _item.communicationPolicyId = gateway.communicationPolicyId;
                    else
                        throw new errorHandler_1.ServerError("Invalid Gateway Id.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                    if (_item.isGateway && gateway.primaryItemId && gateway.primaryItemId !== item.id)
                        throw new errorHandler_1.ServerError("Provided Gateway already has a Primary Item.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                }
                if (_item.isGateway && !_item.gatewayId && !item?.gatewayId)
                    throw new errorHandler_1.ServerError("This is Primary Item of a Gateway. Provide Its Gateway Id", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                if (_item.isGateway && item?.gatewayId) {
                    if (item?.Gateway?.primaryItemId && item.Gateway?.primaryItemId !== item?.id)
                        throw new errorHandler_1.ServerError("Provided Gateway already has a Primary Item.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                }
                let newThingGroup, components;
                let itemConfiguration = await (0, services_1.srvcItemConfigurationReadById)(item.ItemConfiguration.id);
                let newItemConfig = null;
                if (!itemConfiguration)
                    throw new errorHandler_1.ServerError("Invalid Item Configuration, Something went wrong when creating Item.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                const modTags = _item.tags
                    ? _item.tags.map((e) => {
                        return e.value;
                    })
                    : item.tags;
                let modData = {
                    ..._item,
                    tags: modTags,
                    componentCount: undefined,
                    parameterConfiguration: undefined,
                    id: undefined,
                };
                if (_item.communicationPolicyId && !_item.parameterConfiguration)
                    throw new errorHandler_1.ServerError("To change the Communication Policy Id a Parameter Configuration Object Needs to be sent in the Request.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                if (!_item.communicationPolicyId && _item.parameterConfiguration) {
                    let contextData = { componentCount: _item.componentCount, parameterConfiguration: _item.parameterConfiguration };
                    let newItemConfiguration = await handleItemParameterConfigurationUpdate({
                        item: item,
                        itemConfiguration,
                        communicationPolicy: item.CommunicationPolicy,
                        data: contextData,
                        transaction: transaction,
                    });
                    newItemConfig = newItemConfiguration.itemConfiguration;
                }
                if (_item.communicationPolicyId &&
                    _item.parameterConfiguration &&
                    _item.communicationPolicyId !== item.communicationPolicyId) {
                    let contextData = {
                        communicationPolicyId: _item.communicationPolicyId,
                        componentCount: _item.componentCount,
                        parameterConfiguration: _item.parameterConfiguration,
                    };
                    let { communicationPolicy, itemThingGroup, newItemConfiguration } = await handleItemCommunicationPolicyUpdate({
                        item: item,
                        itemConfiguration,
                        data: contextData,
                        transaction: transaction,
                    });
                    newItemConfig = newItemConfiguration.itemConfiguration;
                    newThingGroup = itemThingGroup;
                }
                if (_item.componentCount && _item.componentCount !== itemConfiguration.componentCount) {
                    let contextData = {
                        componentCount: _item.componentCount,
                        parameterConfiguration: _item.parameterConfiguration,
                    };
                    components = await handleItemComponentCountUpdate({
                        item: item,
                        itemConfiguration,
                        data: contextData,
                        transaction: transaction,
                    });
                }
                if (item?.metadata && modData?.metadata?.action === "APPEND") {
                    modData.metadata = { ...item.metadata, ...modData.metadata.data };
                }
                else {
                    modData.metadata = modData?.metadata?.data;
                }
                const updatedItem = await (0, services_1.srvcItemUpdate)({
                    where: { id: item.id },
                    data: modData,
                }, transaction);
                if (updatedItem.isGateway && !updatedItem.Gateway?.primaryItemId) {
                    await (0, srvc_gateway_1.srvcGatewayUpdate)({
                        where: { id: updatedItem.Gateway?.id },
                        data: { primaryItemId: updatedItem.id },
                    }, transaction);
                }
                documentStore.push({
                    documentId: updatedItem.id,
                    newDocument: updatedItem,
                    oldDocument: item,
                    requestedUpdate: params.data,
                    documentName: "ITEM",
                });
                serverLogger_1.serverLogger.info("Item Successfully UPDATED: " + updatedItem.id, {
                    documentId: updatedItem.id,
                    documentName: updatedItem.name,
                    documentType: "ITEM",
                    operation: "UPDATE",
                    ref: {
                        organizationId: updatedItem.organizationId,
                        vendorId: updatedItem.vendorId,
                        itemTypeId: updatedItem.itemTypeId,
                        communicationPolicyId: updatedItem.communicationPolicyId,
                        gatewayId: updatedItem?.gatewayId,
                        isSecure: updatedItem.isSecure,
                        isGateway: updatedItem.isGateway,
                    },
                });
                return { updatedItem, newThingGroup, components, itemConfiguration, newItemConfig };
            }));
            return resp;
        }, { maxWait: 3000, timeout: 10000 });
        items.map((item) => {
            if (item.status === "fulfilled") {
                (0, services_1.srvcItemCache)({
                    item: item.value.updatedItem,
                    itemConfiguration: item.value.itemConfiguration,
                    components: item.value.components,
                    newItemConfig: item.value.newItemConfig,
                }, "UPDATE_MANY");
                item.value.itemConfiguration = item.value.newItemConfig;
            }
            if (item.status === "rejected" && item.reason) {
                item.reason = { message: item.reason.message, stack: item.reason.stack };
            }
            return item;
        });
        return { items, documentStore };
    }
    catch (err) {
        throw err;
    }
}
exports.handleItemUpdateMany = handleItemUpdateMany;
async function handleItemCommunicationPolicyUpdate(params) {
    try {
        params.data = {
            communicationPolicyId: params.data.communicationPolicyId,
            parameterConfiguration: params.data.parameterConfiguration,
            componentCount: params.data.componentCount,
        };
        if (!params.item)
            throw new errorHandler_1.ServerError("No Item Found", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        if (params.item.Devices && params.item.Devices.length > 0)
            throw new errorHandler_1.ServerError("Item has Devices associated with it, cannot update the Communication Policy. Delete these devices or Create a new Item for the required specifications.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(params.data.communicationPolicyId);
        if (!communicationPolicy ||
            !communicationPolicy.itemTypeId ||
            !communicationPolicy.ItemType ||
            !communicationPolicy.ItemType.id ||
            !communicationPolicy.ItemType.vendorId)
            throw new errorHandler_1.ServerError("Invalid CommunicationPolicy", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        const newItemTypeId = communicationPolicy.ItemType.id;
        const newVendorId = communicationPolicy.ItemType.vendorId;
        let newItemConfiguration = await handleItemParameterConfigurationUpdate({
            item: params.item,
            itemConfiguration: params.itemConfiguration,
            communicationPolicy: communicationPolicy,
            data: params.data,
        });
        let newVendor = await (0, services_1.srvcVendorReadById)(newVendorId);
        let oldVendor = await (0, services_1.srvcVendorReadById)(params.item.ItemType.vendorId);
        if (!oldVendor || !newVendor)
            throw new errorHandler_1.ServerError("Invalid Vendor Id Found, Problem When Updating Items Communication Policy", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        await (0, ctrl_iot_thing_1.deleteThingGroup)(`${params.item?.id}`);
        const itemThingGroup = await (0, ctrl_iot_thing_1.createThingGroup)({
            thingGroupName: `${params.item?.id}`,
            description: params.item?.description || "",
            tags: params.tags ? params.tags : [{ Key: "name", Value: params.item.name }],
            attributes: {
                communicationPolicyId: params.item.communicationPolicyId,
                itemTypeId: params.item.itemTypeId,
                vendorId: params.item.ItemType.vendorId,
            },
        });
        return { communicationPolicy, newItemConfiguration, itemThingGroup };
    }
    catch (err) {
        throw err;
    }
}
async function handleItemParameterConfigurationUpdate(params) {
    try {
        params.data = {
            parameterConfiguration: params.data.parameterConfiguration,
            componentCount: params.data.componentCount,
        };
        if (!params.item)
            throw new errorHandler_1.ServerError("No Item Found", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        if (params.item.Devices && params.item.Devices.length > 0)
            throw new errorHandler_1.ServerError("Item has Devices associated with it, cannot update the Communication Policy. Delete these devices or Create a new Item for the required specifications.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        let currentComponentCount = params.itemConfiguration.componentCount ? params.itemConfiguration.componentCount : 1;
        let newItemConfigData = {
            componentCount: params.data.componentCount ? params.data.componentCount : currentComponentCount,
            parameterConfiguration: params.data.parameterConfiguration,
        };
        if (params.itemConfiguration && params.itemConfiguration.id)
            await (0, services_1.srvcItemConfigurationDelete)({ where: { id: params.itemConfiguration.id } }, params.transaction);
        const newItemConfig = await handleItemConfigCreate({
            item: params.item,
            communicationPolicy: params.communicationPolicy,
            data: newItemConfigData,
            transaction: params.transaction,
        });
        return newItemConfig;
    }
    catch (err) {
        throw err;
    }
}
async function handleItemComponentCountUpdate(params) {
    params.data = {
        componentCount: params.data.componentCount,
        parameterConfiguration: params.data.parameterConfiguration,
    };
    let components;
    if (!params.item)
        throw new errorHandler_1.ServerError("No Item Found", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
    if (!params.data.componentCount || !params.data.parameterConfiguration)
        throw new errorHandler_1.ServerError("Invalid Request, No Component Count or Parameter Configuration Field Provided.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
    if (params.data.componentCount < 1 || params.data.componentCount > 10)
        throw new errorHandler_1.ServerError("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
    if (params.item.Devices && params.item.Devices.length > 0) {
        const itemConfigurationComponentCount = params.itemConfiguration.componentCount ? params.itemConfiguration.componentCount : 1;
        if (params.data.componentCount > itemConfigurationComponentCount) {
            let newComponentData = [];
            params.item.Devices.forEach((e) => {
                if (params.itemConfiguration && params.data.componentCount) {
                    for (let i = itemConfigurationComponentCount + 1; i <= params.data.componentCount; i++) {
                        newComponentData.push({ deviceId: e.id, componentNumber: i });
                    }
                }
            });
            return (components = await (0, services_1.srvcComponentCreateMany)({ data: newComponentData }, params.transaction)), params.transaction;
        }
        if (params.data.componentCount < itemConfigurationComponentCount) {
            const itemConfigParameters = params.itemConfiguration.ItemConfigParameters ? params.itemConfiguration.ItemConfigParameters : [];
            const itemConfigParamIncluded = itemConfigParameters.every((e) => {
                let componentCount = params.data.componentCount ? params.data.componentCount : 1;
                if (e.componentNumber && componentCount < e.componentNumber) {
                    return false;
                }
            });
            const deviceIds = params.item.Devices.map((e) => {
                return e.id;
            });
            if (!itemConfigParamIncluded) {
                throw new errorHandler_1.ServerError("Invalid Component Count, Some Item Parameters are configured with Components. Remove this relation before modifying the Component Count.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
            else {
                return await (0, services_1.srvcComponentDeleteMany)({ where: { deviceId: { in: deviceIds }, componentNumber: { gt: params.data.componentCount } } }, params.transaction);
            }
        }
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWl0ZW0udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBV0Esa0RBbUI2QjtBQUM3QiwyREFBNEU7QUFFNUUsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUNwRSxtRUFBMEY7QUFDMUYsdUVBQTRGO0FBRXJGLEtBQUssVUFBVSxnQkFBZ0IsQ0FDckMsSUFhQyxFQUNELGNBQXNCLEVBQ3RCLGtCQUEyQztJQUUzQyxJQUFJLENBQUM7UUFDSixJQUFJLEdBQUc7WUFDTixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7WUFDZixxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO1lBQ2pELFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7WUFDN0IsS0FBSyxFQUFFLElBQUksQ0FBQyxLQUFLO1lBQ2pCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJO1lBQ2YsY0FBYyxFQUFFLElBQUksQ0FBQyxjQUFjO1lBQ25DLHNCQUFzQixFQUFFLElBQUksQ0FBQyxzQkFBc0I7WUFDbkQsU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTO1lBQ3pCLFNBQVMsRUFBRSxJQUFJLENBQUMsU0FBUztTQUN6QixDQUFDO1FBQ0YsTUFBTSxFQUFFLElBQUksRUFBRSxpQkFBaUIsRUFBRSx1QkFBdUIsRUFBRSxtQkFBbUIsRUFBRSxjQUFjLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3pILEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixJQUFJLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQztnQkFDcEIsSUFBSSxPQUFPLEdBQUcsTUFBTSxJQUFBLGtDQUFtQixFQUFDLElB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