"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleItemUpdateMany = exports.handleItemUpdate = exports.handleItemConfigCreate = exports.handleItemCreateMany = exports.handleItemCreate = void 0;
const services_1 = require("../../data/services");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
async function handleItemCreate(data) {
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
        };
        const { item, itemConfiguration, itemParamConfigurations } = await prisma_1.mongo.$transaction(async (transaction) => {
            const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadFirst)({
                where: { id: data.communicationPolicyId },
                include: { ItemType: true, Messages: true },
            }, transaction);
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
            };
            const item = await (0, services_1.srvcItemCreate)({
                data: modData,
            }, transaction);
            if (data.componentCount && (data.componentCount < 1 || data.componentCount > 10))
                throw new Error("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.");
            if (!data.componentCount)
                data["componentCount"] = 1;
            let { itemConfiguration, itemParamConfigurations } = await handleItemConfigCreate({ item, communicationPolicy, data, transaction });
            return { item, itemConfiguration, itemParamConfigurations };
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
        return { item, itemThingGroup };
    }
    catch (err) {
        throw err;
    }
}
exports.handleItemCreate = handleItemCreate;
async function handleItemCreateMany(data) {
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
                };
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
                    data: modData,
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
    if (itemConfiguration && params.communicationPolicy.isFirmwareControlled && params.data.parameterConfiguration) {
        itemParamConfigurations = await Promise.all(params.data.parameterConfiguration.map(async (e) => {
            if (e.parameterId && params.communicationPolicy.Messages && params.communicationPolicy.Messages.length > 0) {
                let communicationPolicyParameterIds = [];
                params.communicationPolicy?.Messages.forEach((e) => {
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
        };
        const { updatedItem, newThingGroup, components, itemConfiguration, newItemConfig } = await prisma_1.mongo.$transaction(async (transaction) => {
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
            const updatedItem = await (0, services_1.srvcItemUpdate)({
                where: { id: params.item.id },
                data: modData,
            }, transaction);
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
                };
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
                const updatedItem = await (0, services_1.srvcItemUpdate)({
                    where: { id: item.id },
                    data: modData,
                }, transaction);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWl0ZW0udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBV0Esa0RBMEI2QjtBQUM3QiwyREFBNEU7QUFFNUUsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUU3RCxLQUFLLFVBQVUsZ0JBQWdCLENBQUMsSUFXdEM7SUFDQSxJQUFJO1FBQ0gsSUFBSSxHQUFHO1lBQ04sSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJO1lBQ2YscUJBQXFCLEVBQUUsSUFBSSxDQUFDLHFCQUFxQjtZQUNqRCxRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1lBQzdCLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSztZQUNqQixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLGNBQWMsRUFBRSxJQUFJLENBQUMsY0FBYztZQUNuQyxzQkFBc0IsRUFBRSxJQUFJLENBQUMsc0JBQXNCO1NBQ25ELENBQUM7UUFDRixNQUFNLEVBQUUsSUFBSSxFQUFFLGlCQUFpQixFQUFFLHVCQUF1QixFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUNwRixLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsTUFBTSxtQkFBbUIsR0FJZixNQUFNLElBQUEsMkNBQWdDLEVBQy9DO2dCQUNDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxJQUFJLENBQUMscUJBQXFCLEVBQUU7Z0JBQ3pDLE9BQU8sRUFBRSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRTthQUMzQyxFQUNELFdBQVcsQ0FDWCxDQUFDO1lBQ0YsSUFBSSxDQUFDLG1CQUFtQjtnQkFBRSxNQUFNLElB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