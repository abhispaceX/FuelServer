"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleItemUpdateMany = exports.handleItemUpdate = exports.handleItemConfigCreate = exports.handleItemCreateMany = exports.handleItemCreate = void 0;
const services_1 = require("../../data/services");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
async function handleItemCreate(data, organizationId) {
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
                data: { ...modData, organizationId: organizationId },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWl0ZW0udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBV0Esa0RBMEI2QjtBQUM3QiwyREFBNEU7QUFFNUUsOENBQTBDO0FBQzFDLHVFQUFvRTtBQUU3RCxLQUFLLFVBQVUsZ0JBQWdCLENBQ3JDLElBV0MsRUFDRCxjQUFzQjtJQUV0QixJQUFJLENBQUM7UUFDSixJQUFJLEdBQUc7WUFDTixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7WUFDZixxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO1lBQ2pELFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7WUFDN0IsS0FBSyxFQUFFLElBQUksQ0FBQyxLQUFLO1lBQ2pCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJO1lBQ2YsY0FBYyxFQUFFLElBQUksQ0FBQyxjQUFjO1lBQ25DLHNCQUFzQixFQUFFLElBQUksQ0FBQyxzQkFBc0I7U0FDbkQsQ0FBQztRQUNGLE1BQU0sRUFBRSxJQUFJLEVBQUUsaUJBQWlCLEVBQUUsdUJBQXVCLEVBQUUsbUJBQW1CLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3pHLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixNQUFNLG1CQUFtQixHQUlmLE1BQU0sSUFBQSwyQ0FBZ0MsRUFDL0M7Z0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQyxxQkFBcUIsRUFBRTtnQkFDekMsT0FBTyxFQUFFLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFO2FBQzNDLEVBQ0QsV0FBVyxDQUNYLENBQUM7WUFDRixJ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