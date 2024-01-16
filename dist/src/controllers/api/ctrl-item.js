"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleItemUpdateMany = exports.handleItemUpdate = exports.handleItemConfigCreate = exports.handleItemCreateMany = exports.handleItemCreate = void 0;
const services_1 = require("../../data/services");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
async function handleItemCreate(data, req) {
    try {
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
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
        const { item, itemConfiguration, itemParamConfigurations, communicationPolicy } = await prisma_1.mongo.$transaction(async (transaction) => {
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
                data: { ...modData, organizationId: req.organization.id },
            }, transaction);
            if (data.componentCount && (data.componentCount < 1 || data.componentCount > 10))
                throw new Error("Invalid Component Count, Component Count needs to be greater than or equal to Zero. And less than Ten.");
            if (!data.componentCount)
                data["componentCount"] = 1;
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
async function handleItemCreateMany(data, req) {
    try {
        if (!req.organization)
            throw new Error("Could not find Organization. Invalid Read operation");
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
                    data: { ...modData, organizationId: req.organization.id },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWl0ZW0udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBV0Esa0RBMEI2QjtBQUM3QiwyREFBNEU7QUFFNUUsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUU3RCxLQUFLLFVBQVUsZ0JBQWdCLENBQ3JDLElBV0MsRUFDRCxHQUFRO0lBRVIsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLEdBQUcsQ0FBQyxZQUFZO1lBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxxREFBcUQsQ0FBQyxDQUFDO1FBQzlGLElBQUksR0FBRztZQUNOLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7WUFDakQsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVztZQUM3QixLQUFLLEVBQUUsSUFBSSxDQUFDLEtBQUs7WUFDakIsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7WUFDZixjQUFjLEVBQUUsSUFBSSxDQUFDLGNBQWM7WUFDbkMsc0JBQXNCLEVBQUUsSUFBSSxDQUFDLHNCQUFzQjtTQUNuRCxDQUFDO1FBQ0YsTUFBTSxFQUFFLElBQUksRUFBRSxpQkFBaUIsRUFBRSx1QkFBdUIsRUFBRSxtQkFBbUIsRUFBRSxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDekcsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLE1BQU0sbUJBQW1CLEdBSWYsTUFBTSxJQUFBLDJDQUFnQyxFQUMvQztnQkFDQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsSUFBSSxDQUFDLHFCQUFxQixFQUFFO2dCQUN6QyxPQUFPLEVBQUUsRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUU7YUFDM0MsRUFDRCxXQUFXLENBQ1gsQ0FBQztZQUNGLElBQUksQ0FBQyxtQkFBbUI7Z0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxpQ0FBaUMsQ0FBQyxDQUFDO1lBQzdFLE1BQU0sVUFBVSxHQUFHLG1CQUFtQixDQUFDLFVBQVUsQ0FBQztZQUNsRCxNQUFNLFFBQVEsR0FBRyxtQkFBbUIsQ0FBQyxRQUFRLEVBQUUsUUFBUSxDQUFDO1lBQ3hELE1BQU0sT0FBTyxHQUFHLElBQUksQ0FBQyxJQUFJO2dCQUN4QixDQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTtvQkFDcEIsT0FBTyxDQUFDLENBQUMsS0FBSyxDQUFDO2dCQUNmLENBQUMsQ0FBQztnQkFDSixDQUFDLENBQUMsRUFBRSxDQUFDO1lBQ04sSUFBSSxDQUFDLFVBQVUsSUFBSSxDQUFDLFFBQVE7Z0JBQzNCLE1BQU0sSUFBSSxLQUFLLENBQUMsa0dBQWtHLENBQUMsQ0FBQztZQUNySCxJQUFJLE9BQU8sR0FBRztnQkFDYixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7Z0JBQ2YscUJBQXFCLEVBQUUsSUFBSSxDQUFDLHFCQUFxQjtnQkFDakQsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO2dCQUN2QixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7Z0JBQzdCLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSztnQkFDakIsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO2dCQUN2QixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7Z0JBQ3ZCLFFBQVEsRUFBRSxRQUFRO2dCQUNsQixVQUFVLEVBQUUsVUFBVTtnQkFDdEIsSUFBSSxFQUFFLE9BQU87Z0JBQ2IsY0FBYyxFQUFFLFNBQVM7Z0JBQ3pCLHNCQUFzQixFQUFFLFNBQVM7YUFDakMsQ0FBQztZQUNGLE1BQU0sSUFBSSxHQUFHLE1BQU0sSUFBQSx5QkFBYyxFQUNoQztnQkFDQyxJQUFJLEVBQUUsRUFBQyxHQUFHLE9BQU8sRUFBRSxjQUFjLEVBQUUsR0FBRyxDQUFDLFlBQVksQ0FBQyxFQUFFLEVBQUM7YUFDdkQsRUFDRCxXQUFXLENBQ1gsQ0FBQztZQUNGLElBQUksSUFBSSxDQUFDLGNBQWMsSUFBSSxDQUFDLElBQUksQ0FBQyxjQUFjLEdBQUcsQ0FBQyxJQUFJLElBQUksQ0FBQyxjQUFjLEdBQUcsRUFBRSxDQUFDO2dCQUMvRSxNQUFNLElBQUksS0FBSyxDQUFDLHdHQUF3RyxDQUFDLENBQUM7WUFDM0gsSUFBSSxDQUFDLElBQUksQ0FBQyxjQUFjO2dCQUFFLElBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxHQUFHLENBQUMsQ0FBQztZQUNyRCxJQUFJLEVBQUUsaUJBQWlCLEVBQUUsdUJBQXVCLEVBQUUsR0FBRyxNQUFNLHNCQUFzQixDQUFDLEVBQUUsSUFBSSxFQUFFLG1CQUFtQixFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDO1lBQ3BJLE9BQU8sRUFBRSxJQUFJLEVBQUUsaUJBQWlCLEVBQUUsdUJBQXVCLEVBQUUsbUJBQW1CLEVBQUMsQ0FBQztRQUNqRixDQUFDLEVBQ0Q7WUFDQyxPQUFPLEVBQUUsSUFBSTtZQUNiLE9BQU8sRUFBRSxLQUFLO1NBQ2QsQ0FDRCxDQUFDO1FBQ0YsTUFBTSxNQUFNLEdBQUcsTUFBTSxJQUFBLDZCQUFrQixFQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUN2RCxJQUFJLENBQUMsTUFBTTtZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsc0RBQXNELENBQUMsQ0FBQztRQUNyRixNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsSUFBSTtZQUN4QixDQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUU7Z0JBQ3ZCLE9BQU8sRUFBRSxHQUFHLEVBQUUsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsS0FBSyxFQUFFLEdBQUcsQ0FBQyxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUM7WUFDaEQsQ0FBQyxDQUFDO1lBQ0osQ0FBQyxDQUFDLEVBQUUsQ0FBQztRQUNOLE1BQU0sY0FBYyxHQUFHLE1BQU0sSUFBQSxpQ0FBZ0IsRUFBQztZQUM3QyxjQUFjLEVBQUUsR0FBRyxJQUFJLENBQUMsRUFBRSxFQUFFO1lBQzVCLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVyxJQUFJLEVBQUU7WUFDbkMsSUFBSSxFQUFFLE9BQU87WUFDYixVQUFVLEVBQUU7Z0JBQ1gscUJBQXFCLEVBQUUsSUFBSSxDQUFDLHFCQUFxQjtnQkFDakQsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVO2dCQUMzQixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVEsRUFBRSxRQUFRLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxRQUFRLEVBQUUsUUFBUSxDQUFDLENBQUMsQ0FBQyxVQUFVO2FBQ3hFO1NBQ0QsQ0FBQyxDQUFDO1FBQ0gsMkJBQVksQ0FBQyxJQUFJLENBQUMsK0JBQStCLEdBQUcsSUFBSSxDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBRTdELElBQUEsd0JBQWEsRUFBQyxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsaUJBQWlCLEVBQUUsaUJBQWlCLEVBQUUsdUJBQXVCLEVBQUUsdUJBQXVCLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FBQztRQUVoSSxPQUFPLEVBQUUsSUFBSSxFQUFFLGNBQWMsRUFBRSxtQkFBbUIsRUFBRSxDQUFDO0lBQ3RELENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQTVHRCw0Q0E0R0M7QUFFTSxLQUFLLFVBQVUsb0JBQW9CLENBQ3pDLElBV0csRUFDSCxHQUFRO0lBRVIsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLEdBQUcsQ0FBQyxZQUFZO1lBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxxREFBcUQsQ0FBQyxDQUFDO1FBQzlGLElBQUksS0FBSyxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDbkMsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLElBQUksSUFBSSxHQUFHLE1BQU0sT0FBTyxDQUFDLFVBQVUsQ0FDbEMsSUFBSSxDQUFDLEdBQUcsQ0FDUCxLQUFLLEVBQUUsS0FXTixFQUFFLEVBQUU7Z0JBQ0osS0FBSyxHQUFHO29CQUNQLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtvQkFDaEIscUJBQXFCLEVBQUUsS0FBSyxDQUFDLHFCQUFxQjtvQkFDbEQsUUFBUSxFQUFFLEtBQUssQ0FBQyxRQUFRO29CQUN4QixXQUFXLEVBQUUsS0FBSyxDQUFDLFdBQVc7b0JBQzlCLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztvQkFDbEIsUUFBUSxFQUFFLEtBQUssQ0FBQyxRQUFRO29CQUN4QixRQUFRLEVBQUUsS0FBSyxDQUFDLFFBQVE7b0JBQ3hCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtvQkFDaEIsY0FBYyxFQUFFLEtBQUssQ0FBQyxjQUFjO29CQUNwQyxzQkFBc0IsRUFBRSxLQUFLLENBQUMsc0JBQXNCO2lCQUNwRCxDQUFDO2dCQUNGLE1BQU0sbUJBQW1CLEdBSWYsTUFBTSxJQUFBLDJDQUFnQyxFQUMvQztvQkFDQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsS0FBSyxDQUFDLHFCQUFxQixFQUFFO29CQUMxQyxPQUFPLEVBQUUsRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUU7aUJBQzNDLEVBQ0QsV0FBVyxDQUNYLENBQUM7Z0JBQ0YsSUFBSSxDQUFDLG1CQUFtQixFQUFFLENBQUM7b0JBQzFCLE1BQU0sSUFBSSxLQUFLLENBQUMsaUNBQWlDLENBQUMsQ0FBQztnQkFDcEQsQ0FBQztnQkFDRCxNQUFNLFVBQVUsR0FBRyxtQkFBbUIsQ0FBQyxVQUFVLENBQUM7Z0JBQ2xELE1BQU0sUUFBUSxHQUFHLG1CQUFtQixDQUFDLFFBQVEsRUFBRSxRQUFRLENBQUM7Z0JBQ3hELE1BQU0sT0FBTyxHQUFHLEtBQUssQ0FBQyxJQUFJO29CQUN6QixDQUFDLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTt3QkFDckIsT0FBTyxDQUFDLENBQUMsS0FBSyxDQUFDO29CQUNmLENBQUMsQ0FBQztvQkFDSixDQUFDLENBQUMsRUFBRSxDQUFDO2dCQUNOLElBQUksQ0FBQyxVQUFVLElBQUksQ0FBQyxRQUFRLEVBQUUsQ0FBQztvQkFDOUIsTUFBTSxJQUFJLEtBQUssQ0FBQyxrR0FBa0csQ0FBQyxDQUFDO2dCQUNySCxDQUFDO2dCQUNELElBQUksT0FBTyxHQUFHO29CQUNiLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtvQkFDaEIscUJBQXFCLEVBQUUsS0FBSyxDQUFDLHFCQUFxQjtvQkFDbEQsUUFBUSxFQUFFLEtBQUssQ0FBQyxRQUFRO29CQUN4QixXQUFXLEVBQUUsS0FBSyxDQUFDLFdBQVc7b0JBQzlCLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztvQkFDbEIsUUFBUSxFQUFFLEtBQUssQ0FBQyxRQUFRO29CQUN4QixRQUFRLEVBQUUsS0FBSyxDQUFDLFFBQVE7b0JBQ3hCLFFBQVEsRUFBRSxRQUFRO29CQUNsQixVQUFVLEVBQUUsVUFBVTtvQkFDdEIsSUFBSSxFQUFFLE9BQU87b0JBQ2IsY0FBYyxFQUFFLFNBQVM7b0JBQ3pCLHNCQUFzQixFQUFFLFNBQVM7aUJBQ2pDLENBQUM7Z0JBQ0YsTUFBTSxJQUFJLEdBQUcsTUFBTSxJQUFBLHlCQUFjLEVBQ2hDO29CQUNDLElBQUksRUFBRSxFQUFDLEdBQUcsT0FBTyxFQUFFLGNBQWMsRUFBRSxHQUFHLENBQUMsWUFBWSxDQUFDLEVBQUUsRUFBQztpQkFDdkQsRUFDRCxXQUFXLENBQ1gsQ0FBQztnQkFDRixJQUFJLEtBQUssQ0FBQyxjQUFjLElBQUksQ0FBQyxLQUFLLENBQUMsY0FBYyxHQUFHLENBQUMsSUFBSSxLQUFLLENBQUMsY0FBYyxHQUFHLEVBQUUsQ0FBQztvQkFDbEYsTUFBTSxJQUFJLEtBQUssQ0FDZCx3R0FBd0csQ0FDeEcsQ0FBQztnQkFDSCxJQUFJLENBQUMsS0FBSyxDQUFDLGNBQWM7b0JBQUUsS0FBSyxDQUFDLGdCQUFnQixDQUFDLEdBQUcsQ0FBQyxDQUFDO2dCQUN2RCxNQUFNLHNCQUFzQixDQUFDO29CQUM1QixJQUFJO29CQUNKLG1CQUFtQjtvQkFDbkIsSUFBSSxFQUFFO3dCQUNMLGNBQWMsRUFBRSxLQUFLLENBQUMsY0FBYzt3QkFDcEMsc0JBQXNCLEVBQUUsS0FBSyxDQUFDLHNCQUFzQjtxQkFDcEQ7b0JBQ0QsV0FBVztpQkFDWCxDQUFDLENBQUM7Z0JBRUgsTUFBTSxNQUFNLEdBQUcsTUFBTSxJQUFBLDZCQUFrQixFQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQztnQkFDdkQsSUFBSSxDQUFDLE1BQU07b0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxzREFBc0QsQ0FBQyxDQUFDO2dCQUNyRixNQUFNLFFBQVEsR0FBRyxLQUFLLENBQUMsSUFBSTtvQkFDMUIsQ0FBQyxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsRUFBRSxFQUFFO3dCQUN4QixPQUFPLEVBQUUsR0FBRyxFQUFFLEdBQUcsQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFLEtBQUssRUFBRSxHQUFHLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDO29CQUNoRCxDQUFDLENBQUM7b0JBQ0osQ0FBQyxDQUFDLEVBQUUsQ0FBQztnQkFDTixNQUFNLGNBQWMsR0FBRyxNQUFNLElBQUEsaUNBQWdCLEVBQUM7b0JBQzdDLGNBQWMsRUFBRSxHQUFHLElBQUksQ0FBQyxFQUFFLEVBQUU7b0JBQzVCLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVyxJQUFJLEVBQUU7b0JBQ25DLElBQUksRUFBRSxRQUFRO29CQUNkLFVBQVUsRUFBRTt3QkFDWCxxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO3dCQUNqRCxVQUFVLEVBQUUsSUFBSSxDQUFDLFVBQVU7d0JBQzNCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUSxFQUFFLFFBQVEsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLFFBQVEsRUFBRSxRQUFRLENBQUMsQ0FBQyxDQUFDLFVBQVU7cUJBQ3hFO2lCQUNELENBQUMsQ0FBQztnQkFDSCwyQkFBWSxDQUFDLElBQUksQ0FBQywrQkFBK0IsR0FBRyxJQUFJLENBQUMsRUFBRSxDQUFDLENBQUM7Z0JBQzdELE9BQU8sRUFBRSxJQUFJLEVBQUUsY0FBYyxFQUFFLENBQUM7WUFDakMsQ0FBQyxDQUNELENBQ0QsQ0FBQztZQUNGLE9BQU8sSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLFFBQVEsRUFBRSxFQUFFO2dCQUM1QixJQUFJLFFBQVEsQ0FBQyxNQUFNLEtBQUssVUFBVSxJQUFJLFFBQVEsQ0FBQyxNQUFNLEVBQUUsQ0FBQztvQkFDdkQsUUFBUSxDQUFDLE1BQU0sR0FBRyxFQUFFLE9BQU8sRUFBRSxRQUFRLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxLQUFLLEVBQUUsUUFBUSxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUUsQ0FBQztnQkFDdEYsQ0FBQztnQkFDRCxPQUFPLFFBQVEsQ0FBQztZQUNqQixDQUFDLENBQUMsQ0FBQztRQUNKLENBQUMsRUFDRCxFQUFFLE9BQU8sRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLEtBQUssRUFBRSxDQUNqQyxDQUFDO1FBRUYsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksRUFBRSxFQUFFO1lBQ2xCLElBQUksSUFBSSxDQUFDLE1BQU0sS0FBSyxXQUFXLEVBQUUsQ0FBQztnQkFDakMsSUFBQSx3QkFBYSxFQUFDLEVBQUUsSUFBSSxFQUFFLElBQUksQ0FBQyxLQUFLLENBQUMsSUFBSSxFQUFFLEVBQUUsYUFBYSxDQUFDLENBQUM7WUFDekQsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO1FBRUgsT0FBTyxLQUFLLENBQUM7SUFDZCxDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUFsSkQsb0RBa0pDO0FBRU0sS0FBSyxVQUFVLHNCQUFzQixDQUFDLE1BUTVDO0lBQ0EsTUFBTSxDQUFDLElBQUksR0FBRztRQUNiLGNBQWMsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWM7UUFDMUMsc0JBQXNCLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxzQkFBc0I7S0FDMUQsQ0FBQztJQUNGLE1BQU0saUJBQWlCLEdBQUcsTUFBTSxJQUFBLHNDQUEyQixFQUMxRCxFQUFFLElBQUksRUFBRSxFQUFFLGNBQWMsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsQ0FBQyxDQUFDLENBQUMsRUFBRSxNQUFNLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxFQUNqSCxNQUFNLENBQUMsV0FBVyxDQUNsQixDQUFDO0lBQ0YsSUFBSSx1QkFBdUIsQ0FBQztJQUM1QixJQUFJLGlCQUFpQixJQUFJLE1BQU0sQ0FBQyxtQkFBbUIsQ0FBQyxvQkFBb0IsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLHNCQUFzQixFQUFFLENBQUM7UUFDaEgsdUJBQXVCLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUMxQyxNQUFNLENBQUMsSUFBSSxDQUFDLHNCQUFzQixDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsQ0FBQyxFQUFFLEVBQUU7WUFDbEQsSUFBSSxDQUFDLENBQUMsV0FBVyxJQUFJLE1BQU0sQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRLElBQUksTUFBTSxDQUFDLG1CQUFtQixDQUFDLFFBQVEsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQzVHLElBQUksK0JBQStCLEdBQWEsRUFBRSxDQUFDO2dCQUNuRCxNQUFNLENBQUMsbUJBQW1CLEVBQUUsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFO29CQUNsRCxJQUFJLENBQUMsQ0FBQyxZQUFZO3dCQUFFLCtCQUErQixHQUFHLENBQUMsR0FBRywrQkFBK0IsRUFBRSxHQUFHLENBQUMsQ0FBQyxZQUFZLENBQUMsQ0FBQztnQkFDL0csQ0FBQyxDQUFDLENBQUM7Z0JBQ0gsK0JBQStCLEdBQUcsQ0FBQyxHQUFHLElBQUksR0FBRyxDQUFDLCtCQUErQixDQUFDLENBQUMsQ0FBQztnQkFDaEYsSUFBSSxDQUFDLCtCQUErQixDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsV0FBVyxDQUFDO29CQUMzRCxNQUFNLElBQUksS0FBSyxDQUFDLG9EQUFvRCxDQUFDLENBQUM7Z0JBQ3ZFLElBQUksQ0FBQyxDQUFDLGVBQWUsRUFBRSxDQUFDO29CQUN2QixJQUFJLCtCQUErQixHQUFHLGlCQUFpQixDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsaUJBQWlCLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7b0JBQzlHLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxlQUFlLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxlQUFlLElBQUksK0JBQStCLENBQUM7d0JBQ3BGLE1BQU0sSUFBSSxLQUFLLENBQUMsdUdBQXVHLENBQUMsQ0FBQztvQkFDMUgsQ0FBQyxDQUFDLElBQUksR0FBRyxXQUFXLENBQUM7Z0JBQ3RCLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxDQUFDLENBQUMsSUFBSSxHQUFHLFFBQVEsQ0FBQztnQkFDbkIsQ0FBQztnQkFDRCxPQUFPLE1BQU0sSUFBQSx3Q0FBNkIsRUFDekM7b0JBQ0MsSUFBSSxFQUFFLEVBQUUsR0FBRyxDQUFDLEVBQUUsbUJBQW1CLEVBQUUsaUJBQWlCLENBQUMsRUFBRSxFQUFFO2lCQUN6RCxFQUNELE1BQU0sQ0FBQyxXQUFXLENBQ2xCLENBQUM7WUFDSCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQ0YsQ0FBQztJQUNILENBQUM7SUFDRCxPQUFPLEVBQUUsaUJBQWlCLEVBQUUsdUJBQXVCLEVBQUUsQ0FBQztBQUN2RCxDQUFDO0FBaERELHdEQWdEQztBQUVNLEtBQUssVUFBVSxnQkFBZ0IsQ0FBQyxNQWN0QztJQUNBLElBQUksQ0FBQztRQUNKLE1BQU0sQ0FBQyxJQUFJLEdBQUc7WUFDYixJQUFJLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJO1lBQ3RCLHFCQUFxQixFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCO1lBQ3hELFFBQVEsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVE7WUFDOUIsV0FBVyxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsV0FBVztZQUNwQyxLQUFLLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxLQUFLO1lBQ3hCLFFBQVEsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVE7WUFDOUIsUUFBUSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsUUFBUTtZQUM5QixJQUFJLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJO1lBQ3RCLGNBQWMsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWM7WUFDMUMsc0JBQXNCLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxzQkFBc0I7U0FDMUQsQ0FBQztRQUNGLE1BQU0sRUFBRSxXQUFXLEVBQUUsYUFBYSxFQUFFLFVBQVUsRUFBRSxpQkFBaUIsRUFBRSxhQUFhLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQzVHLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixJQUFJLGFBQWtCLEVBQUUsVUFBZSxDQUFDO1lBQ3hDLElBQUksaUJBQWlCLEdBQ3BCLE1BQU0sSUFBQSx3Q0FBNkIsRUFBQyxNQUFNLENBQUMsSUFBSyxDQUFDLGlCQUFrQixDQUFDLEVBQUUsQ0FBQyxDQUFDO1lBQ3pFLElBQUksYUFBYSxHQUFRLElBQUksQ0FBQztZQUM5QixJQUFJLENBQUMsaUJBQWlCO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsc0VBQXNFLENBQUMsQ0FBQztZQUNoSCxNQUFNLE9BQU8sR0FBRyxNQUFNLENBQUMsSUFBSSxDQUFDLElBQUk7Z0JBQy9CLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTtvQkFDM0IsT0FBTyxDQUFDLENBQUMsS0FBSyxDQUFDO2dCQUNmLENBQUMsQ0FBQztnQkFDSixDQUFDLENBQUMsTUFBTyxDQUFDLElBQUssQ0FBQyxJQUFJLENBQUM7WUFDdEIsSUFBSSxPQUFPLEdBQVE7Z0JBQ2xCLEdBQUcsTUFBTSxDQUFDLElBQUk7Z0JBQ2QsSUFBSSxFQUFFLE9BQU87Z0JBQ2IsY0FBYyxFQUFFLFNBQVM7Z0JBQ3pCLHNCQUFzQixFQUFFLFNBQVM7Z0JBQ2pDLEVBQUUsRUFBRSxTQUFTO2FBQ2IsQ0FBQztZQUNGLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxxQkFBcUIsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsc0JBQXNCO2dCQUMzRSxNQUFNLElBQUksS0FBSyxDQUFDLHlHQUF5RyxDQUFDLENBQUM7WUFDNUgsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxzQkFBc0IsRUFBRSxDQUFDO2dCQUM5RSxJQUFJLFdBQVcsR0FBRyxFQUFFLGNBQWMsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWMsRUFBRSxzQkFBc0IsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLHNCQUFzQixFQUFFLENBQUM7Z0JBQzdILElBQUksb0JBQW9CLEdBQUcsTUFBTSxzQ0FBc0MsQ0FBQztvQkFDdkUsSUFBSSxFQUFFLE1BQU0sQ0FBQyxJQUFJO29CQUNqQixpQkFBaUI7b0JBQ2pCLG1CQUFtQixFQUFFLE1BQU0sQ0FBQyxJQUFLLENBQUMsbUJBQW1CO29CQUNyRCxJQUFJLEVBQUUsV0FBVztvQkFDakIsV0FBVyxFQUFFLFdBQVc7aUJBQ3hCLENBQUMsQ0FBQztnQkFDSCxhQUFhLEdBQUcsb0JBQW9CLENBQUMsaUJBQWlCLENBQUM7WUFDeEQsQ0FBQztZQUNELElBQ0MsTUFBTSxDQUFDLElBQUksQ0FBQyxxQkFBcUI7Z0JBQ2pDLE1BQU0sQ0FBQyxJQUFJLENBQUMsc0JBQXNCO2dCQUNsQyxNQUFNLENBQUMsSUFBSSxDQUFDLHFCQUFxQixLQUFLLE1BQU0sQ0FBQyxJQUFLLENBQUMscUJBQXFCLEVBQ3ZFLENBQUM7Z0JBQ0YsSUFBSSxXQUFXLEdBQUc7b0JBQ2pCLHFCQUFxQixFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCO29CQUN4RCxjQUFjLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxjQUFjO29CQUMxQyxzQkFBc0IsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLHNCQUFzQjtpQkFDMUQsQ0FBQztnQkFDRixJQUFJLEVBQUUsbUJBQW1CLEVBQUUsY0FBYyxFQUFFLG9CQUFvQixFQUFFLEdBQUcsTUFBTSxtQ0FBbUMsQ0FBQztvQkFDN0csSUFBSSxFQUFFLE1BQU0sQ0FBQyxJQUFJO29CQUNqQixpQkFBaUI7b0JBQ2pCLElBQUksRUFBRSxXQUFXO29CQUNqQixXQUFXLEVBQUUsV0FBVztpQkFDeEIsQ0FBQyxDQUFDO2dCQUNILGFBQWEsR0FBRyxvQkFBb0IsQ0FBQyxpQkFBaUIsQ0FBQztnQkFDdkQsYUFBYSxHQUFHLGNBQWMsQ0FBQztZQUNoQyxDQUFDO1lBQ0QsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWMsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWMsS0FBSyxpQkFBaUIsQ0FBQyxjQUFjLEVBQUUsQ0FBQztnQkFDbkcsSUFBSSxXQUFXLEdBQUc7b0JBQ2pCLGNBQWMsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWM7b0JBQzFDLHNCQUFzQixFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsc0JBQXNCO2lCQUMxRCxDQUFDO2dCQUNGLFVBQVUsR0FBRyxNQUFNLDhCQUE4QixDQUFDLEVBQUUsSUFBSSxFQUFFLE1BQU0sQ0FBQyxJQUFLLEVBQUUsaUJBQWlCLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDO1lBQzlILENBQUM7WUFDRCxNQUFNLFdBQVcsR0FBRyxNQUFNLElBQUEseUJBQWMsRUFDdkM7Z0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLE1BQU0sQ0FBQyxJQUFLLENBQUMsRUFBRSxFQUFFO2dCQUM5QixJQUFJLEVBQUUsT0FBTzthQUNiLEVBQ0QsV0FBVyxDQUNYLENBQUM7WUFDRixPQUFPLEVBQUUsV0FBVyxFQUFFLGFBQWEsRUFBRSxVQUFVLEVBQUUsaUJBQWlCLEVBQUUsYUFBYSxFQUFFLENBQUM7UUFDckYsQ0FBQyxFQUNEO1lBQ0MsT0FBTyxFQUFFLElBQUk7WUFDYixPQUFPLEVBQUUsS0FBSztTQUNkLENBQ0QsQ0FBQztRQUVGLElBQUEsd0JBQWEsRUFBQyxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsaUJBQWlCLEVBQUUsaUJBQWlCLEVBQUUsVUFBVSxFQUFFLFVBQVUsRUFBRSxhQUFhLEVBQUUsYUFBYSxFQUFFLEVBQUUsUUFBUSxDQUFDLENBQUM7UUFFM0ksT0FBTyxFQUFFLFdBQVcsRUFBRSxVQUFVLEVBQUUsYUFBYSxFQUFFLFVBQVUsRUFBRSxDQUFDO0lBQy9ELENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQTNHRCw0Q0EyR0M7QUFFTSxLQUFLLFVBQVUsb0JBQW9CLENBQUMsTUFjMUM7SUFDQSxJQUFJLENBQUM7UUFDSixJQUFJLGFBQWEsR0FBVSxFQUFFLENBQUM7UUFDOUIsSUFBSSxLQUFLLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUNuQyxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsSUFBSSxJQUFJLEdBQUcsTUFBTSxPQUFPLENBQUMsVUFBVSxDQUNsQyxNQUFNLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FDZCxLQUFLLEVBQUUsS0FZTixFQUFFLEVBQUU7Z0JBQ0osSUFBSSxJQUFJLEdBQUcsTUFBTSxJQUFBLDJCQUFnQixFQUFDLEtBQUssQ0FBQyxFQUFFLENBQUMsQ0FBQztnQkFDNUMsSUFBSSxDQUFDLElBQUk7b0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQywrREFBK0QsQ0FBQyxDQUFDO2dCQUM1RixLQUFLLEdBQUc7b0JBQ1AsRUFBRSxFQUFFLEtBQUssQ0FBQyxFQUFFO29CQUNaLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtvQkFDaEIscUJBQXFCLEVBQUUsS0FBSyxDQUFDLHFCQUFxQjtvQkFDbEQsUUFBUSxFQUFFLEtBQUssQ0FBQyxRQUFRO29CQUN4QixXQUFXLEVBQUUsS0FBSyxDQUFDLFdBQVc7b0JBQzlCLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztvQkFDbEIsUUFBUSxFQUFFLEtBQUssQ0FBQyxRQUFRO29CQUN4QixRQUFRLEVBQUUsS0FBSyxDQUFDLFFBQVE7b0JBQ3hCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtvQkFDaEIsY0FBYyxFQUFFLEtBQUssQ0FBQyxjQUFjO29CQUNwQyxzQkFBc0IsRUFBRSxLQUFLLENBQUMsc0JBQXNCO2lCQUNwRCxDQUFDO2dCQUNGLElBQUksYUFBa0IsRUFBRSxVQUFlLENBQUM7Z0JBQ3hDLElBQUksaUJBQWlCLEdBQ3BCLE1BQU0sSUFBQSx3Q0FBNkIsRUFBQyxJQUFLLENBQUMsaUJBQWtCLENBQUMsRUFBRSxDQUFDLENBQUM7Z0JBQ2xFLElBQUksYUFBYSxHQUFRLElBQUksQ0FBQztnQkFDOUIsSUFBSSxDQUFDLGlCQUFpQjtvQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHNFQUFzRSxDQUFDLENBQUM7Z0JBQ2hILE1BQU0sT0FBTyxHQUFHLEtBQUssQ0FBQyxJQUFJO29CQUN6QixDQUFDLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTt3QkFDckIsT0FBTyxDQUFDLENBQUMsS0FBSyxDQUFDO29CQUNmLENBQUMsQ0FBQztvQkFDSixDQUFDLENBQUMsSUFBSyxDQUFDLElBQUksQ0FBQztnQkFDZCxJQUFJLE9BQU8sR0FBUTtvQkFDbEIsR0FBRyxLQUFLO29CQUNSLElBQUksRUFBRSxPQUFPO29CQUNiLGNBQWMsRUFBRSxTQUFTO29CQUN6QixzQkFBc0IsRUFBRSxTQUFTO29CQUNqQyxFQUFFLEVBQUUsU0FBUztpQkFDYixDQUFDO2dCQUNGLElBQUksS0FBSyxDQUFDLHFCQUFxQixJQUFJLENBQUMsS0FBSyxDQUFDLHNCQUFzQjtvQkFDL0QsTUFBTSxJQUFJLEtBQUssQ0FDZCx5R0FBeUcsQ0FDekcsQ0FBQztnQkFDSCxJQUFJLENBQUMsS0FBSyxDQUFDLHFCQUFxQixJQUFJLEtBQUssQ0FBQyxzQkFBc0IsRUFBRSxDQUFDO29CQUNsRSxJQUFJLFdBQVcsR0FBRyxFQUFFLGNBQWMsRUFBRSxLQUFLLENBQUMsY0FBYyxFQUFFLHNCQUFzQixFQUFFLEtBQUssQ0FBQyxzQkFBc0IsRUFBRSxDQUFDO29CQUNqSCxJQUFJLG9CQUFvQixHQUFHLE1BQU0sc0NBQXNDLENBQUM7d0JBQ3ZFLElBQUksRUFBRSxJQUFJO3dCQUNWLGlCQUFpQjt3QkFDakIsbUJBQW1CLEVBQUUsSUFBSyxDQUFDLG1CQUFtQjt3QkFDOUMsSUFBSSxFQUFFLFdBQVc7d0JBQ2pCLFdBQVcsRUFBRSxXQUFXO3FCQUN4QixDQUFDLENBQUM7b0JBQ0gsYUFBYSxHQUFHLG9CQUFvQixDQUFDLGlCQUFpQixDQUFDO2dCQUN4RCxDQUFDO2dCQUNELElBQ0MsS0FBSyxDQUFDLHFCQUFxQjtvQkFDM0IsS0FBSyxDQUFDLHNCQUFzQjtvQkFDNUIsS0FBSyxDQUFDLHFCQUFxQixLQUFLLElBQUssQ0FBQyxxQkFBcUIsRUFDMUQsQ0FBQztvQkFDRixJQUFJLFdBQVcsR0FBRzt3QkFDakIscUJBQXFCLEVBQUUsS0FBSyxDQUFDLHFCQUFxQjt3QkFDbEQsY0FBYyxFQUFFLEtBQUssQ0FBQyxjQUFjO3dCQUNwQyxzQkFBc0IsRUFBRSxLQUFLLENBQUMsc0JBQXNCO3FCQUNwRCxDQUFDO29CQUNGLElBQUksRUFBRSxtQkFBbUIsRUFBRSxjQUFjLEVBQUUsb0JBQW9CLEVBQUUsR0FBRyxNQUFNLG1DQUFtQyxDQUFDO3dCQUM3RyxJQUFJLEVBQUUsSUFBSTt3QkFDVixpQkFBaUI7d0JBQ2pCLElBQUksRUFBRSxXQUFXO3dCQUNqQixXQUFXLEVBQUUsV0FBVztxQkFDeEIsQ0FBQyxDQUFDO29CQUNILGFBQWEsR0FBRyxvQkFBb0IsQ0FBQyxpQkFBaUIsQ0FBQztvQkFDdkQsYUFBYSxHQUFHLGNBQWMsQ0FBQztnQkFDaEMsQ0FBQztnQkFDRCxJQUFJLEtBQUssQ0FBQyxjQUFjLElBQUksS0FBSyxDQUFDLGNBQWMsS0FBSyxpQkFBaUIsQ0FBQyxjQUFjLEVBQUUsQ0FBQztvQkFDdkYsSUFBSSxXQUFXLEdBQUc7d0JBQ2pCLGNBQWMsRUFBRSxLQUFLLENBQUMsY0FBYzt3QkFDcEMsc0JBQXNCLEVBQUUsS0FBSyxDQUFDLHNCQUFzQjtxQkFDcEQsQ0FBQztvQkFDRixVQUFVLEdBQUcsTUFBTSw4QkFBOEIsQ0FBQzt3QkFDakQsSUFBSSxFQUFFLElBQUs7d0JBQ1gsaUJBQWlCO3dCQUNqQixJQUFJLEVBQUUsV0FBVzt3QkFDakIsV0FBVyxFQUFFLFdBQVc7cUJBQ3hCLENBQUMsQ0FBQztnQkFDSixDQUFDO2dCQUNELE1BQU0sV0FBVyxHQUFHLE1BQU0sSUFBQSx5QkFBYyxFQUN2QztvQkFDQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsSUFBSyxDQUFDLEVBQUUsRUFBRTtvQkFDdkIsSUFBSSxFQUFFLE9BQU87aUJBQ2IsRUFDRCxXQUFXLENBQ1gsQ0FBQztnQkFDRixhQUFhLENBQUMsSUFBSSxDQUFDO29CQUNsQixVQUFVLEVBQUUsV0FBVyxDQUFDLEVBQUU7b0JBQzFCLFdBQVcsRUFBRSxXQUFXO29CQUN4QixXQUFXLEVBQUUsSUFBSTtvQkFDakIsZUFBZSxFQUFFLE1BQU0sQ0FBQyxJQUFJO29CQUM1QixZQUFZLEVBQUUsTUFBTTtpQkFDcEIsQ0FBQyxDQUFDO2dCQUNILE9BQU8sRUFBRSxXQUFXLEVBQUUsYUFBYSxFQUFFLFVBQVUsRUFBRSxpQkFBaUIsRUFBRSxhQUFhLEVBQUUsQ0FBQztZQUNyRixDQUFDLENBQ0QsQ0FDRCxDQUFDO1lBQ0YsT0FBTyxJQUFJLENBQUM7UUFDYixDQUFDLEVBQ0QsRUFBRSxPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxLQUFLLEVBQUUsQ0FDakMsQ0FBQztRQUNGLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLEVBQUUsRUFBRTtZQUNsQixJQUFJLElBQUksQ0FBQyxNQUFNLEtBQUssV0FBVyxFQUFFLENBQUM7Z0JBQ2pDLElBQUEsd0JBQWEsRUFDWjtvQkFDQyxJQUFJLEVBQUUsSUFBSSxDQUFDLEtBQUssQ0FBQyxXQUFXO29CQUM1QixpQkFBaUIsRUFBRSxJQUFJLENBQUMsS0FBSyxDQUFDLGlCQUFpQjtvQkFDL0MsVUFBVSxFQUFFLElBQUksQ0FBQyxLQUFLLENBQUMsVUFBVTtvQkFDakMsYUFBYSxFQUFFLElBQUksQ0FBQyxLQUFLLENBQUMsYUFBYTtpQkFDdkMsRUFDRCxhQUFhLENBQ2IsQ0FBQztnQkFDRixJQUFJLENBQUMsS0FBSyxDQUFDLGlCQUFpQixHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsYUFBYSxDQUFDO2dCQUN4RCxPQUFPLElBQUksQ0FBQyxLQUFLLENBQUMsYUFBYSxDQUFDO1lBQ2pDLENBQUM7WUFDRCxJQUFJLElBQUksQ0FBQyxNQUFNLEtBQUssVUFBVSxJQUFJLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQztnQkFDL0MsSUFBSSxDQUFDLE1BQU0sR0FBRyxFQUFFLE9BQU8sRUFBRSxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxLQUFLLEVBQUUsSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUUsQ0FBQztZQUMxRSxDQUFDO1lBQ0QsT0FBTyxJQUFJLENBQUM7UUFDYixDQUFDLENBQUMsQ0FBQztRQUNILE9BQU8sRUFBRSxLQUFLLEVBQUUsYUFBYSxFQUFFLENBQUM7SUFDakMsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBN0pELG9EQTZKQztBQUVELEtBQUssVUFBVSxtQ0FBbUMsQ0FBQyxNQVVsRDtJQUNBLElBQUksQ0FBQztRQUNKLE1BQU0sQ0FBQyxJQUFJLEdBQUc7WUFDYixxQkFBcUIsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLHFCQUFxQjtZQUN4RCxzQkFBc0IsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLHNCQUFzQjtZQUMxRCxjQUFjLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxjQUFjO1NBQzFDLENBQUM7UUFDRixJQUFJLE1BQU0sQ0FBQyxJQUFLLENBQUMsT0FBTyxJQUFJLE1BQU0sQ0FBQyxJQUFLLENBQUMsT0FBTyxDQUFDLE1BQU0sR0FBRyxDQUFDO1lBQzFELE1BQU0sSUFBSSxLQUFLLENBQ2QseUpBQXlKLENBQ3pKLENBQUM7UUFDSCxNQUFNLG1CQUFtQixHQUFHLE1BQU0sSUFBQSwwQ0FBK0IsRUFBQyxNQUFNLENBQUMsSUFBSSxDQUFDLHFCQUFxQixDQUFDLENBQUM7UUFDckcsSUFDQyxDQUFDLG1CQUFtQjtZQUNwQixDQUFDLG1CQUFtQixDQUFDLFVBQVU7WUFDL0IsQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRO1lBQzdCLENBQUMsbUJBQW1CLENBQUMsUUFBUSxDQUFDLEVBQUU7WUFDaEMsQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRLENBQUMsUUFBUTtZQUV0QyxNQUFNLElBQUksS0FBSyxDQUFDLDZCQUE2QixDQUFDLENBQUM7UUFDaEQsTUFBTSxhQUFhLEdBQUcsbUJBQW1CLENBQUMsUUFBUSxDQUFDLEVBQUUsQ0FBQztRQUN0RCxNQUFNLFdBQVcsR0FBRyxtQkFBbUIsQ0FBQyxRQUFRLENBQUMsUUFBUSxDQUFDO1FBQzFELElBQUksb0JBQW9CLEdBQUcsTUFBTSxzQ0FBc0MsQ0FBQztZQUN2RSxJQUFJLEVBQUUsTUFBTSxDQUFDLElBQUk7WUFDakIsaUJBQWlCLEVBQUUsTUFBTSxDQUFDLGlCQUFpQjtZQUMzQyxtQkFBbUIsRUFBRSxtQkFBbUI7WUFDeEMsSUFBSSxFQUFFLE1BQU0sQ0FBQyxJQUFJO1NBQ2pCLENBQUMsQ0FBQztRQUNILElBQUksU0FBUyxHQUFHLE1BQU0sSUFBQSw2QkFBa0IsRUFBQyxXQUFXLENBQUMsQ0FBQztRQUN0RCxJQUFJLFNBQVMsR0FBRyxNQUFNLElBQUEsNkJBQWtCLEVBQUMsTUFBTSxDQUFDLElBQUssQ0FBQyxRQUFRLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDekUsSUFBSSxDQUFDLFNBQVMsSUFBSSxDQUFDLFNBQVM7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLDJFQUEyRSxDQUFDLENBQUM7UUFDM0gsTUFBTSxJQUFBLGlDQUFnQixFQUFDLEdBQUcsTUFBTSxDQUFDLElBQUksRUFBRSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBQzdDLE1BQU0sY0FBYyxHQUFHLE1BQU0sSUFBQSxpQ0FBZ0IsRUFBQztZQUM3QyxjQUFjLEVBQUUsR0FBRyxNQUFNLENBQUMsSUFBSSxFQUFFLEVBQUUsRUFBRTtZQUNwQyxXQUFXLEVBQUUsTUFBTSxDQUFDLElBQUksRUFBRSxXQUFXLElBQUksRUFBRTtZQUMzQyxJQUFJLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLEdBQUcsRUFBRSxNQUFNLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxJQUFLLENBQUMsSUFBSSxFQUFFLENBQUM7WUFDN0UsVUFBVSxFQUFFO2dCQUNYLHFCQUFxQixFQUFFLE1BQU0sQ0FBQyxJQUFLLENBQUMscUJBQXFCO2dCQUN6RCxVQUFVLEVBQUUsTUFBTSxDQUFDLElBQUssQ0FBQyxVQUFVO2dCQUNuQyxRQUFRLEVBQUUsTUFBTSxDQUFDLElBQUssQ0FBQyxRQUFRLENBQUMsUUFBUTthQUN4QztTQUNELENBQUMsQ0FBQztRQUNILE9BQU8sRUFBRSxtQkFBbUIsRUFBRSxvQkFBb0IsRUFBRSxjQUFjLEVBQUUsQ0FBQztJQUN0RSxDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUFFRCxLQUFLLFVBQVUsc0NBQXNDLENBQUMsTUFTckQ7SUFDQSxJQUFJLENBQUM7UUFDSixNQUFNLENBQUMsSUFBSSxHQUFHO1lBQ2Isc0JBQXNCLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxzQkFBc0I7WUFDMUQsY0FBYyxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsY0FBYztTQUMxQyxDQUFDO1FBQ0YsSUFBSSxNQUFNLENBQUMsSUFBSyxDQUFDLE9BQU8sSUFBSSxNQUFNLENBQUMsSUFBSyxDQUFDLE9BQU8sQ0FBQyxNQUFNLEdBQUcsQ0FBQztZQUMxRCxNQUFNLElBQUksS0FBSyxDQUNkLHlKQUF5SixDQUN6SixDQUFDO1FBQ0gsSUFBSSxxQkFBcUIsR0FBRyxNQUFNLENBQUMsaUJBQWlCLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsaUJBQWlCLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDbEgsSUFBSSxpQkFBaUIsR0FBRztZQUN2QixjQUFjLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxxQkFBcUI7WUFDL0Ysc0JBQXNCLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxzQkFBc0I7U0FDMUQsQ0FBQztRQUNGLElBQUksTUFBTSxDQUFDLGlCQUFpQixJQUFJLE1BQU0sQ0FBQyxpQkFBaUIsQ0FBQyxFQUFFO1lBQzFELE1BQU0sSUFBQSxzQ0FBMkIsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsaUJBQWlCLENBQUMsRUFBRSxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsV0FBVyxDQUFDLENBQUM7UUFDdkcsTUFBTSxhQUFhLEdBQUcsTUFBTSxzQkFBc0IsQ0FBQztZQUNsRCxJQUFJLEVBQUUsTUFBTSxDQUFDLElBQUs7WUFDbEIsbUJBQW1CLEVBQUUsTUFBTSxDQUFDLG1CQUFtQjtZQUMvQyxJQUFJLEVBQUUsaUJBQWlCO1lBQ3ZCLFdBQVcsRUFBRSxNQUFNLENBQUMsV0FBVztTQUMvQixDQUFDLENBQUM7UUFDSCxPQUFPLGFBQWEsQ0FBQztJQUN0QixDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUNkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUFFRCxLQUFLLFVBQVUsOEJBQThCLENBQUMsTUFRN0M7SUFDQSxNQUFNLENBQUMsSUFBSSxHQUFHO1FBQ2IsY0FBYyxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsY0FBYztRQUMxQyxzQkFBc0IsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLHNCQUFzQjtLQUMxRCxDQUFDO0lBQ0YsSUFBSSxVQUFVLENBQUM7SUFDZixJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxjQUFjLElBQUksQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLHNCQUFzQjtRQUNyRSxNQUFNLElBQUksS0FBSyxDQUFDLGdGQUFnRixDQUFDLENBQUM7SUFDbkcsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWMsR0FBRyxDQUFDLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxjQUFjLEdBQUcsRUFBRTtRQUNwRSxNQUFNLElBQUksS0FBSyxDQUFDLHdHQUF3RyxDQUFDLENBQUM7SUFDM0gsSUFBSSxNQUFNLENBQUMsSUFBSyxDQUFDLE9BQU8sSUFBSSxNQUFNLENBQUMsSUFBSyxDQUFDLE9BQU8sQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7UUFDN0QsTUFBTSwrQkFBK0IsR0FBVyxNQUFNLENBQUMsaUJBQWlCLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsaUJBQWlCLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDdEksSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWMsR0FBRywrQkFBK0IsRUFBRSxDQUFDO1lBQ2xFLElBQUksZ0JBQWdCLEdBQW9ELEVBQUUsQ0FBQztZQUMzRSxNQUFNLENBQUMsSUFBSyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTtnQkFDbEMsSUFBSSxNQUFNLENBQUMsaUJBQWlCLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxjQUFjLEVBQUUsQ0FBQztvQkFDNUQsS0FBSyxJQUFJLENBQUMsR0FBRywrQkFBK0IsR0FBRyxDQUFDLEVBQUUsQ0FBQyxJQUFJLE1BQU0sQ0FBQyxJQUFJLENBQUMsY0FBYyxFQUFFLENBQUMsRUFBRSxFQUFFLENBQUM7d0JBQ3hGLGdCQUFnQixDQUFDLElBQUksQ0FBQyxFQUFFLFFBQVEsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLGVBQWUsRUFBRSxDQUFDLEVBQUUsQ0FBQyxDQUFDO29CQUMvRCxDQUFDO2dCQUNGLENBQUM7WUFDRixDQUFDLENBQUMsQ0FBQztZQUNILE9BQU8sQ0FBQyxVQUFVLEdBQUcsTUFBTSxJQUFBLGtDQUF1QixFQUFDLEVBQUUsSUFBSSxFQUFFLGdCQUFnQixFQUFFLEVBQUUsTUFBTSxDQUFDLFdBQVcsQ0FBQyxDQUFDLEVBQUUsTUFBTSxDQUFDLFdBQVcsQ0FBQztRQUN6SCxDQUFDO1FBQ0QsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWMsR0FBRywrQkFBK0IsRUFBRSxDQUFDO1lBQ2xFLE1BQU0sb0JBQW9CLEdBQUcsTUFBTSxDQUFDLGlCQUFpQixDQUFDLG9CQUFvQixDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsaUJBQWlCLENBQUMsb0JBQW9CLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUNoSSxNQUFNLHVCQUF1QixHQUFHLG9CQUFvQixDQUFDLEtBQUssQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO2dCQUNyRSxJQUFJLGNBQWMsR0FBRyxNQUFNLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDakYsSUFBSSxDQUFDLENBQUMsZUFBZSxJQUFJLGNBQWMsR0FBRyxDQUFDLENBQUMsZUFBZSxFQUFFLENBQUM7b0JBQzdELE9BQU8sS0FBSyxDQUFDO2dCQUNkLENBQUM7WUFDRixDQUFDLENBQUMsQ0FBQztZQUNILE1BQU0sU0FBUyxHQUFHLE1BQU0sQ0FBQyxJQUFLLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFO2dCQUNoRCxPQUFPLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDYixDQUFDLENBQUMsQ0FBQztZQUNILElBQUksQ0FBQyx1QkFBdUIsRUFBRSxDQUFDO2dCQUM5QixNQUFNLElBQUksS0FBSyxDQUNkLDBJQUEwSSxDQUMxSSxDQUFDO1lBQ0gsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLE9BQU8sTUFBTSxJQUFBLGtDQUF1QixFQUNuQyxFQUFFLEtBQUssRUFBRSxFQUFFLFFBQVEsRUFBRSxFQUFFLEVBQUUsRUFBRSxTQUFTLEVBQUUsRUFBRSxlQUFlLEVBQUUsRUFBRSxFQUFFLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxjQUFjLEVBQUUsRUFBRSxFQUFFLEVBQy9GLE1BQU0sQ0FBQyxXQUFXLENBQ2xCLENBQUM7WUFDSCxDQUFDO1FBQ0YsQ0FBQztJQUNGLENBQUM7QUFDRixDQUFDIn0=