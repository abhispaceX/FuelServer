"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleGatewayDelete = exports.handleGatewayUpdateMany = exports.handleGatewayUpdate = exports.handleGatewayCreateMany = exports.handleGatewayCreate = void 0;
const services_1 = require("../../data/services");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const srvc_gateway_1 = require("../../data/services/srvc-gateway");
const ctrl_item_1 = require("./ctrl-item");
async function handleGatewayCreate(data, organizationId) {
    try {
        data = {
            gatewayName: data.gatewayName,
            itemName: data.itemName,
            communicationPolicyId: data.communicationPolicyId,
            connectionProtocol: data.connectionProtocol,
            description: data.description,
            metadata: data.metadata,
            tags: data.tags,
        };
        const { gateway, item, communicationPolicy } = await prisma_1.mongo.$transaction(async (transaction) => {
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
                name: data.gatewayName,
                communicationPolicyId: data.communicationPolicyId,
                connectionProtocol: data.connectionProtocol,
                description: data.description,
                metadata: data.metadata,
                tags: modTags,
            };
            let gateway = await (0, srvc_gateway_1.srvcGatewayCreate)({
                data: modData,
            }, transaction);
            let itemData = {
                name: data.itemName,
                communicationPolicyId: data.communicationPolicyId,
                gatewayId: gateway.id,
                isGateway: true,
            };
            const item = await (0, ctrl_item_1.handleItemCreate)(itemData, organizationId, transaction);
            let updateData = {
                where: {
                    id: gateway.id,
                },
                data: {
                    primaryItemId: item.item.id,
                },
            };
            gateway = await (0, srvc_gateway_1.srvcGatewayUpdate)(updateData, transaction);
            return { gateway, item, communicationPolicy };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        serverLogger_1.serverLogger.info("Gateway Successfully Generated: " + gateway.id);
        (0, srvc_gateway_1.srvcGatewayCache)({ items: gateway.Items, gateway: gateway, communicationPolicy: communicationPolicy }, "CREATE");
        return { gateway, item, communicationPolicy };
    }
    catch (err) {
        throw err;
    }
}
exports.handleGatewayCreate = handleGatewayCreate;
async function handleGatewayCreateMany(data, organizationId) {
    try {
        let gateways = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(data.map(async (data) => {
                data = {
                    gatewayName: data.gatewayName,
                    itemName: data.itemName,
                    communicationPolicyId: data.communicationPolicyId,
                    connectionProtocol: data.connectionProtocol,
                    description: data.description,
                    metadata: data.metadata,
                    tags: data.tags,
                };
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
                    name: data.gatewayName,
                    communicationPolicyId: data.communicationPolicyId,
                    connectionProtocol: data.connectionProtocol,
                    description: data.description,
                    metadata: data.metadata,
                    tags: modTags,
                };
                let gateway = await (0, srvc_gateway_1.srvcGatewayCreate)({
                    data: modData,
                }, transaction);
                let itemData = {
                    name: data.itemName,
                    communicationPolicyId: data.communicationPolicyId,
                    gatewayId: gateway.id,
                    isGateway: true,
                };
                const item = await (0, ctrl_item_1.handleItemCreate)(itemData, organizationId, transaction);
                let updateData = {
                    where: {
                        id: gateway.id,
                    },
                    data: {
                        primaryItemId: item.item.id,
                    },
                };
                gateway = await (0, srvc_gateway_1.srvcGatewayUpdate)(updateData);
                return { gateway, item, communicationPolicy };
            }));
            return resp.map((itemType) => {
                if (itemType.status === "rejected" && itemType.reason) {
                    itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
                }
                return itemType;
            });
        }, { maxWait: 3000, timeout: 10000 });
        gateways.map((gateway) => {
            if (gateway.status === "fulfilled") {
                (0, services_1.srvcItemCache)({ item: gateway.value.item }, "CREATE_MANY");
            }
        });
        return gateways;
    }
    catch (err) {
        throw err;
    }
}
exports.handleGatewayCreateMany = handleGatewayCreateMany;
async function handleGatewayUpdate(params) {
    try {
        params.data = {
            name: params.data.name,
            primaryItemId: params.data.primaryItemId,
            communicationPolicyId: params.data.communicationPolicyId,
            connectionProtocol: params.data.connectionProtocol,
            description: params.data.description,
            metadata: params.data.metadata,
            tags: params.data.tags,
        };
        const { updatedGateway } = await prisma_1.mongo.$transaction(async (transaction) => {
            const modTags = params.data.tags
                ? params.data.tags.map((e) => {
                    return e.value;
                })
                : params.gateway.tags;
            let modData = {
                ...params.data,
                tags: modTags,
            };
            if (params?.data?.primaryItemId && params?.data?.primaryItemId !== params?.gateway?.primaryItemId) {
                throw new Error("Primary Item id cannot be changed.");
            }
            if (params.data.communicationPolicyId &&
                params.gateway &&
                params?.data?.communicationPolicyId !== params?.gateway?.communicationPolicyId) {
                const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadFirst)({
                    where: { id: params.data.communicationPolicyId },
                    include: { ItemType: true, Messages: true },
                }, transaction);
                if (!communicationPolicy)
                    throw new Error("Invalid CommunicationPolicy Id.");
                const itemTypeId = communicationPolicy.itemTypeId;
                const vendorId = communicationPolicy.ItemType?.vendorId;
                if (!itemTypeId || !vendorId)
                    throw new Error("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.");
                let items = await (0, services_1.srvcItemReadMany)({
                    where: {
                        gatewayId: {
                            equals: params?.gateway?.id,
                        },
                        id: {
                            not: {
                                equals: params.gateway.primaryItemId || "",
                            },
                        },
                    },
                }, transaction);
                items.map(async (item) => {
                    await (0, services_1.srvcItemUpdate)({
                        where: {
                            id: item.id,
                        },
                        data: {
                            Gateway: {
                                disconnect: true,
                            },
                        },
                    }, transaction);
                });
                if (params.gateway.primaryItemId) {
                    await (0, services_1.srvcItemUpdate)({
                        where: {
                            id: params.gateway.primaryItemId,
                        },
                        data: {
                            communicationPolicyId: params.data.communicationPolicyId,
                        },
                    }, transaction);
                }
            }
            if (params?.gateway?.metadata && modData?.metadata?.action === "APPEND") {
                modData.metadata = { ...params.gateway.metadata, ...modData.metadata.data };
            }
            else {
                modData.metadata = modData.metadata?.data;
            }
            const updatedGateway = await (0, srvc_gateway_1.srvcGatewayUpdate)({
                where: { id: params.gateway.id },
                data: modData,
            }, transaction);
            return { updatedGateway };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        (0, srvc_gateway_1.srvcGatewayCache)({ gateway: updatedGateway }, "UPDATE");
        return { updatedGateway };
    }
    catch (err) {
        throw err;
    }
}
exports.handleGatewayUpdate = handleGatewayUpdate;
async function handleGatewayUpdateMany(params) {
    try {
        let documentStore = [];
        let gateways = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(params.data.map(async (data) => {
                let gateway = await (0, srvc_gateway_1.srvcGatewayReadById)(data.id);
                const modTags = data.tags
                    ? data.tags.map((e) => {
                        return e.value;
                    })
                    : gateway.tags;
                let modData = {
                    ...params.data,
                    tags: modTags,
                    componentCount: undefined,
                    parameterConfiguration: undefined,
                    id: undefined,
                };
                if (data?.primaryItemId && data?.primaryItemId !== gateway?.primaryItemId) {
                    throw new Error("Primary Item id cannot be changed.");
                }
                if (data.communicationPolicyId && gateway && data?.communicationPolicyId !== gateway?.communicationPolicyId) {
                    const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadFirst)({
                        where: { id: data.communicationPolicyId },
                        include: { ItemType: true, Messages: true },
                    }, transaction);
                    if (!communicationPolicy)
                        throw new Error("Invalid CommunicationPolicy Id.");
                    const itemTypeId = communicationPolicy.itemTypeId;
                    const vendorId = communicationPolicy.ItemType?.vendorId;
                    if (!itemTypeId || !vendorId)
                        throw new Error("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.");
                    let items = await (0, services_1.srvcItemReadMany)({
                        where: {
                            gatewayId: {
                                equals: gateway?.id,
                            },
                            id: {
                                not: {
                                    equals: gateway.primaryItemId || "",
                                },
                            },
                        },
                    }, transaction);
                    items.map(async (item) => {
                        await (0, services_1.srvcItemUpdate)({
                            where: {
                                id: item.id,
                            },
                            data: {
                                Gateway: {
                                    disconnect: true,
                                },
                            },
                        }, transaction);
                    });
                    if (gateway.primaryItemId) {
                        await (0, services_1.srvcItemUpdate)({
                            where: {
                                id: gateway.primaryItemId,
                            },
                            data: {
                                communicationPolicyId: data.communicationPolicyId,
                            },
                        });
                    }
                }
                if (gateway?.metadata && modData?.metadata?.action === "APPEND") {
                    modData.metadata = { ...gateway.metadata, ...modData.metadata.data };
                }
                else {
                    modData.metadata = modData?.metadata?.data;
                }
                const updatedGateway = await (0, srvc_gateway_1.srvcGatewayUpdate)({
                    where: { id: gateway.id },
                    data: modData,
                }, transaction);
                return { updatedGateway };
            }));
            return resp;
        }, { maxWait: 3000, timeout: 10000 });
        gateways.map((gateway) => {
            if (gateway.status === "fulfilled") {
                (0, srvc_gateway_1.srvcGatewayCache)({
                    gateway: gateway.value.updatedGateway,
                }, "UPDATE_MANY");
            }
            if (gateway.status === "rejected" && gateway.reason) {
                gateway.reason = { message: gateway.reason.message, stack: gateway.reason.stack };
            }
            return gateway;
        });
        return { gateways, documentStore };
    }
    catch (err) {
        throw err;
    }
}
exports.handleGatewayUpdateMany = handleGatewayUpdateMany;
async function handleGatewayDelete(gateway, organization) {
    try {
        const { deletedGateway } = await prisma_1.mongo.$transaction(async (transaction) => {
            let items;
            if (gateway?.primaryItemId) {
                items = await (0, services_1.srvcItemReadMany)({
                    where: {
                        gatewayId: {
                            equals: gateway?.id,
                        },
                        id: {
                            not: {
                                equals: gateway?.primaryItemId,
                            },
                        },
                    },
                }, transaction);
            }
            else {
                items = await (0, services_1.srvcItemReadMany)({
                    where: {
                        gatewayId: {
                            equals: gateway?.id,
                        }
                    },
                }, transaction);
            }
            items.map(async (item) => {
                await (0, services_1.srvcItemUpdate)({
                    where: {
                        id: item.id,
                    },
                    data: {
                        Gateway: {
                            disconnect: true,
                        },
                    },
                }, transaction);
            });
            if (gateway?.primaryItemId) {
                let _item = await prisma_1.mongo.item.findFirstOrThrow({
                    where: { id: gateway?.primaryItemId },
                    include: { Devices: true },
                });
                if (_item.Devices.length > 0) {
                    throw new Error("This Item has Dependencies that need to be removed before it can be deleted. Delete or update the Devices associated with this Item.");
                }
                if (_item.id) {
                    let item = await (0, services_1.srvcItemDelete)({ where: { id: gateway?.primaryItemId } }, transaction);
                    if (item && organization) {
                        await (0, services_1.srvcItemUpdateOrganization)(organization);
                        await (0, services_1.srvcItemUpdateVendor)(item.vendorId);
                    }
                }
            }
            const deletedGateway = await (0, srvc_gateway_1.srvcGatewayDelete)({
                where: { id: gateway?.id },
            }, transaction);
            return { deletedGateway };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        return deletedGateway;
    }
    catch (err) {
        throw err;
    }
}
exports.handleGatewayDelete = handleGatewayDelete;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1nYXRld2F5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWdhdGV3YXkudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBR0Esa0RBVzZCO0FBRTdCLDhDQUEwQztBQUMxQyx1RUFBb0U7QUFDcEUsbUVBUTBDO0FBQzFDLDJDQUErQztBQUV4QyxLQUFLLFVBQVUsbUJBQW1CLENBQ3hDLElBUUMsRUFDRCxjQUFzQjtJQUV0QixJQUFJLENBQUM7UUFDSixJQUFJLEdBQUc7WUFDTixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7WUFDN0IsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7WUFDakQsa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtZQUMzQyxXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7WUFDN0IsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtTQUNmLENBQUM7UUFDRixNQUFNLEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRSxtQkFBbUIsRUFBRSxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDdEUsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLE1BQU0sbUJBQW1CLEdBQXlDLE1BQU0sSUFBQSwyQ0FBZ0MsRUFDdkc7Z0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQyxxQkFBcUIsRUFBRTtnQkFDekMsT0FBTyxFQUFFLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFO2FBQzNDLEVBQ0QsV0FBVyxDQUNYLENBQUM7WUFDRixJQUFJLENBQUMsbUJBQW1CO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsaUNBQWlDLENBQUMsQ0FBQztZQUM3RSxNQUFNLFVBQVUsR0FBRyxtQkFBbUIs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