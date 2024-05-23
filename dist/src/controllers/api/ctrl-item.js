"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleItemUpdateMany = exports.handleItemUpdate = exports.handleItemConfigCreate = exports.handleItemCreateMany = exports.handleItemCreate = void 0;
const services_1 = require("../../data/services");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const srvc_gateway_1 = require("../../data/services/srvc-gateway");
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
        const { item, itemConfiguration, itemParamConfigurations, communicationPolicy } = await prisma_1.mongo.$transaction(async (transaction) => {
            if (data.gatewayId) {
                let gateway = await (0, srvc_gateway_1.srvcGatewayReadById)(data.gatewayId, gatewayTransaction ? gatewayTransaction : transaction);
                if (gateway)
                    data.communicationPolicyId = gateway.communicationPolicyId;
                else
                    throw new Error("Invalid Gateway Id.");
                if (data.isGateway && gateway.primaryItemId)
                    throw new Error("Provided Gateway already has a Primary Item.");
            }
            if (data.isGateway && !data.gatewayId)
                throw new Error("This is Primary Item of a Gateway. Provide Its Gateway Id");
            const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadFirst)({
                where: { id: data.communicationPolicyId },
                include: { ItemType: true, Messages: true },
            }, gatewayTransaction ? gatewayTransaction : transaction);
            if (!communicationPolicy)
                throw new Error("Invalid CommunicationPolicy Id.");
            const itemTypeId = communicationPolicy.itemTypeId;
            const vendorId = communicationPolicy.ItemType?.vendorId;
            const modTags = data.tags
                ? data.tags.map((e) => {
                    return e.value;
                })
                : [];
            if (!itemTypeId || !vendorId)
                throw new Error("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.");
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
                throw new Error("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.");
            if (!data.componentCount)
                data["componentCount"] = 1;
            transaction = gatewayTransaction ? gatewayTransaction : transaction;
            let { itemConfiguration, itemParamConfigurations } = await handleItemConfigCreate({ item, communicationPolicy, data, transaction });
            return { item, itemConfiguration, itemParamConfigurations, communicationPolicy };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        const vendor = await (0, services_1.srvcVendorReadById)(item.vendorId);
        if (!vendor)
            throw new Error("Invalid Vendor Id Found, Problem when creating Item.");
        const modTags = data.tags
            ? data.tags.map((e, i) => {
                return { Key: `${e.key}`, Value: `${e.value}` };
            })
            : [];
        const itemThingGroup = await (0, ctrl_iot_thing_1.createThingGroup)({
            thingGroupName: `${item.id}`,
            description: item.description || "",
            tags: modTags,
            attributes: {
                communicationPolicyId: item.communicationPolicyId,
                itemTypeId: item.itemTypeId,
                vendorId: item.ItemType?.vendorId ? item.ItemType?.vendorId : "WAVEFUEL",
            },
        });
        serverLogger_1.serverLogger.info("Item Successfully Generated: " + item.id);
        (0, services_1.srvcItemCache)({ item: item, itemConfiguration: itemConfiguration, itemParamConfigurations: itemParamConfigurations }, "CREATE");
        return { item, itemThingGroup, communicationPolicy };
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
                        throw new Error("Invalid Gateway Id.");
                    if (_item.isGateway && gateway.primaryItemId)
                        throw new Error("Provided Gateway already has a Primary Item.");
                }
                if (_item.isGateway && !_item.gatewayId)
                    throw new Error("This is Primary Item of a Gateway. Provide Its Gateway Id");
                const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadFirst)({
                    where: { id: _item.communicationPolicyId },
                    include: { ItemType: true, Messages: true },
                }, transaction);
                if (!communicationPolicy) {
                    throw new Error("Invalid CommunicationPolicy Id.");
                }
                const itemTypeId = communicationPolicy.itemTypeId;
                const vendorId = communicationPolicy.ItemType?.vendorId;
                const modTags = _item.tags
                    ? _item.tags.map((e) => {
                        return e.value;
                    })
                    : [];
                if (!itemTypeId || !vendorId) {
                    throw new Error("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.");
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
                    throw new Error("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.");
                if (!_item.componentCount)
                    _item["componentCount"] = 1;
                await handleItemConfigCreate({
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
                    throw new Error("Invalid Vendor Id Found, Problem when creating Item.");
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
                serverLogger_1.serverLogger.info("Item Successfully Generated: " + item.id);
                return { item, itemThingGroup };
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
        throw new Error("No Communication Policy Found");
    const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(params.communicationPolicy.id);
    if (itemConfiguration && communicationPolicy && communicationPolicy.isFirmwareControlled && params.data.parameterConfiguration) {
        itemParamConfigurations = await Promise.all(params.data.parameterConfiguration.map(async (e) => {
            if (e.parameterId && params.communicationPolicy && communicationPolicy.Messages && communicationPolicy.Messages.length > 0) {
                let communicationPolicyParameterIds = [];
                communicationPolicy?.Messages.forEach((e) => {
                    if (e.parameterIds)
                        communicationPolicyParameterIds = [...communicationPolicyParameterIds, ...e.parameterIds];
                });
                communicationPolicyParameterIds = [...new Set(communicationPolicyParameterIds)];
                if (!communicationPolicyParameterIds.includes(e.parameterId))
                    throw new Error("This Parameter cannot be associated with this Item");
                if (e.componentNumber) {
                    let itemConfigurationComponentCount = itemConfiguration.componentCount ? itemConfiguration.componentCount : 1;
                    if (!(e.componentNumber >= 0 && e.componentNumber <= itemConfigurationComponentCount))
                        throw new Error("Invalid Component Number, it may be greater than the provided Component Count or is an Invalid Value.");
                    e.type = "COMPONENT";
                }
                else {
                    e.type = "DEVICE";
                }
                return await (0, services_1.srvcItemConfigParameterCreate)({
                    data: { ...e, itemConfigurationId: itemConfiguration.id },
                }, params.transaction);
            }
        }));
    }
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
                throw new Error("No Item Found");
            if (params.data.gatewayId) {
                let gateway = await (0, srvc_gateway_1.srvcGatewayReadById)(params.data.gatewayId);
                if (gateway)
                    params.data.communicationPolicyId = gateway.communicationPolicyId;
                else
                    throw new Error("Invalid Gateway Id.");
                if (params.data.isGateway && gateway.primaryItemId && gateway.primaryItemId !== params?.item?.id)
                    throw new Error("Provided Gateway already has a Primary Item.");
            }
            if (params.data.isGateway && !params.data.gatewayId && !params.item?.gatewayId)
                throw new Error("This is Primary Item of a Gateway. Provide Its Gateway Id");
            if (params.data.isGateway && params.item?.gatewayId) {
                if (params.item.Gateway?.primaryItemId && params.item.Gateway?.primaryItemId !== params?.item?.id)
                    throw new Error("Provided Gateway already has a Primary Item.");
            }
            let newThingGroup, components;
            let itemConfiguration = await (0, services_1.srvcItemConfigurationReadById)(params.item.ItemConfiguration.id);
            let newItemConfig = null;
            if (!itemConfiguration)
                throw new Error("Invalid Item Configuration, Something went wrong when creating Item.");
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
                throw new Error("To change the Communication Policy Id a Parameter Configuration Object Needs to be sent in the Request.");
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
        return { updatedItem, thingGroup: newThingGroup, components };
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
                    throw new Error("Could not find the specified Item. Check your url parameters.");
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
                        throw new Error("Invalid Gateway Id.");
                    if (_item.isGateway && gateway.primaryItemId && gateway.primaryItemId !== item.id)
                        throw new Error("Provided Gateway already has a Primary Item.");
                }
                if (_item.isGateway && !_item.gatewayId && !item?.gatewayId)
                    throw new Error("This is Primary Item of a Gateway. Provide Its Gateway Id");
                if (_item.isGateway && item?.gatewayId) {
                    if (item?.Gateway?.primaryItemId && item.Gateway?.primaryItemId !== item?.id)
                        throw new Error("Provided Gateway already has a Primary Item.");
                }
                let newThingGroup, components;
                let itemConfiguration = await (0, services_1.srvcItemConfigurationReadById)(item.ItemConfiguration.id);
                let newItemConfig = null;
                if (!itemConfiguration)
                    throw new Error("Invalid Item Configuration, Something went wrong when creating Item.");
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
                    throw new Error("To change the Communication Policy Id a Parameter Configuration Object Needs to be sent in the Request.");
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
                delete item.value.newItemConfig;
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
            throw new Error("No Item Found");
        if (params.item.Devices && params.item.Devices.length > 0)
            throw new Error("Item has Devices associated with it, cannot update the Communication Policy. Delete these devices or Create a new Item for the required specifications.");
        const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadById)(params.data.communicationPolicyId);
        if (!communicationPolicy ||
            !communicationPolicy.itemTypeId ||
            !communicationPolicy.ItemType ||
            !communicationPolicy.ItemType.id ||
            !communicationPolicy.ItemType.vendorId)
            throw new Error("Invalid CommunicationPolicy");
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
            throw new Error("Invalid Vendor Id Found, Problem When Updating Items Communication Policy");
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
            throw new Error("No Item Found");
        if (params.item.Devices && params.item.Devices.length > 0)
            throw new Error("Item has Devices associated with it, cannot update the Communication Policy. Delete these devices or Create a new Item for the required specifications.");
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
        throw new Error("No Item Found");
    if (!params.data.componentCount || !params.data.parameterConfiguration)
        throw new Error("Invalid Request, No Component Count or Parameter Configuration Field Provided.");
    if (params.data.componentCount < 1 || params.data.componentCount > 10)
        throw new Error("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.");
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
                throw new Error("Invalid Component Count, Some Item Parameters are configured with Components. Remove this relation before modifying the Component Count.");
            }
            else {
                return await (0, services_1.srvcComponentDeleteMany)({ where: { deviceId: { in: deviceIds }, componentNumber: { gt: params.data.componentCount } } }, params.transaction);
            }
        }
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWl0ZW0udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBV0Esa0RBbUI2QjtBQUM3QiwyREFBNEU7QUFFNUUsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUNwRSxtRUFBMEY7QUFFbkYsS0FBSyxVQUFVLGdCQUFnQixDQUNyQyxJQWFDLEVBQ0QsY0FBc0IsRUFDdEIsa0JBQTJDO0lBRTNDLElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7WUFDakQsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVztZQUM3QixLQUFLLEVBQUUsSUFBSSxDQUFDLEtBQUs7WUFDakIsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7WUFDZixjQUFjLEVBQUUsSUFBSSxDQUFDLGNBQWM7WUFDbkMsc0JBQXNCLEVBQUUsSUFBSSxDQUFDLHNCQUFzQjtZQUNuRCxTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7WUFDekIsU0FBUyxFQUFFLElBQUksQ0FBQyxTQUFTO1NBQ3pCLENBQUM7UUFDRixNQUFNLEVBQUUsSUFBSSxFQUFFLGlCQUFpQixFQUFFLHVCQUF1QixFQUFFLG1CQUFtQixFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUN6RyxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsSUFBSSxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUM7Z0JBQ3BCLElBQUksT0FBTyxHQUFHLE1BQU0sSUFBQSxrQ0FBbUIsRUFBQyxJQUFJLENBQUMsU0FBUyxFQUFFLGtCQUFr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