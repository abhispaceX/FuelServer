"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleGatewayDelete = exports.handleGatewayUpdateMany = exports.handleGatewayUpdate = exports.handleGatewayCreateMany = exports.handleGatewayCreate = void 0;
const services_1 = require("../../data/services");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const srvc_gateway_1 = require("../../data/services/srvc-gateway");
const ctrl_item_1 = require("./ctrl-item");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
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
            serverLogger_1.serverLogger.info("Gateway Successfully Generated: " + gateway.id, {
                documentId: gateway.id,
                documentName: gateway.name,
                documentType: "GATEWAY",
                operation: "CREATE",
                ref: {
                    organizationId: gateway.CommunicationPolicy.organizationId,
                    vendorId: gateway.CommunicationPolicy.vendorId,
                    primaryItemId: gateway.primaryItemId,
                    communicationPolicyId: gateway.communicationPolicyId,
                    connectionProtocol: gateway.connectionProtocol
                },
            });
            return { gateway, item, communicationPolicy };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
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
                serverLogger_1.serverLogger.info("Gateway Successfully Generated: " + gateway.id, {
                    documentId: gateway.id,
                    documentName: gateway.name,
                    documentType: "GATEWAY",
                    operation: "CREATE",
                    ref: {
                        organizationId: gateway.CommunicationPolicy.organizationId,
                        vendorId: gateway.CommunicationPolicy.vendorId,
                        primaryItemId: gateway.primaryItemId,
                        communicationPolicyId: gateway.communicationPolicyId,
                        connectionProtocol: gateway.connectionProtocol
                    },
                });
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
                throw new errorHandler_1.ServerError("Primary Item id cannot be changed.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
            if (params.data.communicationPolicyId &&
                params.gateway &&
                params?.data?.communicationPolicyId !== params?.gateway?.communicationPolicyId) {
                const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadFirst)({
                    where: { id: params.data.communicationPolicyId },
                    include: { ItemType: true, Messages: true },
                }, transaction);
                if (!communicationPolicy)
                    throw new errorHandler_1.ServerError("Invalid CommunicationPolicy Id.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                const itemTypeId = communicationPolicy.itemTypeId;
                const vendorId = communicationPolicy.ItemType?.vendorId;
                if (!itemTypeId || !vendorId)
                    throw new errorHandler_1.ServerError("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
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
            serverLogger_1.serverLogger.info("Gateway Successfully Updated: " + updatedGateway?.id, {
                documentId: updatedGateway?.id,
                documentName: updatedGateway?.name,
                documentType: "GATEWAY",
                operation: "UPDATE",
                ref: {
                    organizationId: updatedGateway?.CommunicationPolicy?.organizationId,
                    vendorId: updatedGateway?.CommunicationPolicy?.vendorId,
                    primaryItemId: updatedGateway?.primaryItemId,
                    communicationPolicyId: updatedGateway?.communicationPolicyId,
                    connectionProtocol: updatedGateway?.connectionProtocol
                },
            });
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
                    throw new errorHandler_1.ServerError("Primary Item id cannot be changed.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                }
                if (data.communicationPolicyId && gateway && data?.communicationPolicyId !== gateway?.communicationPolicyId) {
                    const communicationPolicy = await (0, services_1.srvcCommunicationPolicyReadFirst)({
                        where: { id: data.communicationPolicyId },
                        include: { ItemType: true, Messages: true },
                    }, transaction);
                    if (!communicationPolicy)
                        throw new errorHandler_1.ServerError("Invalid CommunicationPolicy Id.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
                    const itemTypeId = communicationPolicy.itemTypeId;
                    const vendorId = communicationPolicy.ItemType?.vendorId;
                    if (!itemTypeId || !vendorId)
                        throw new errorHandler_1.ServerError("Communication Policy is not configured Properly. Check Communication Policies ItemType & Vendor.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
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
                serverLogger_1.serverLogger.info("Gateway Successfully Updated: " + updatedGateway?.id, {
                    documentId: updatedGateway?.id,
                    documentName: updatedGateway?.name,
                    documentType: "GATEWAY",
                    operation: "UPDATE",
                    ref: {
                        organizationId: updatedGateway?.CommunicationPolicy?.organizationId,
                        vendorId: updatedGateway?.CommunicationPolicy?.vendorId,
                        primaryItemId: updatedGateway?.primaryItemId,
                        communicationPolicyId: updatedGateway?.communicationPolicyId,
                        connectionProtocol: updatedGateway?.connectionProtocol
                    },
                });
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
                    throw new errorHandler_1.ServerError("This Item has Dependencies that need to be removed before it can be deleted. Delete or update the Devices associated with this Item.", errorHandler_1.ErrorCodes.FAILED_TO_DELETE_DOCUMENT);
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
            serverLogger_1.serverLogger.info("Gateway Successfully Updated: " + deletedGateway?.id, {
                documentId: deletedGateway?.id,
                documentName: deletedGateway?.name,
                documentType: "GATEWAY",
                operation: "DELETE",
                ref: {
                    organizationId: deletedGateway?.CommunicationPolicy?.organizationId,
                    vendorId: deletedGateway?.CommunicationPolicy?.vendorId,
                    primaryItemId: deletedGateway?.primaryItemId,
                    communicationPolicyId: deletedGateway?.communicationPolicyId,
                    connectionProtocol: deletedGateway?.connectionProtocol
                },
            });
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1nYXRld2F5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWdhdGV3YXkudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBR0Esa0RBVzZCO0FBRTdCLDhDQUEwQztBQUMxQyx1RUFBb0U7QUFDcEUsbUVBUTBDO0FBQzFDLDJDQUErQztBQUMvQyx1RUFBNEY7QUFFckYsS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxJQVFDLEVBQ0QsY0FBc0I7SUFFdEIsSUFBSSxDQUFDO1FBQ0osSUFBSSxHQUFHO1lBQ04sV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1lBQzdCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO1lBQ2pELGtCQUFrQixFQUFFLElBQUksQ0FBQyxrQkFBa0I7WUFDM0MsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1lBQzdCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7U0FDZixDQUFDO1FBQ0YsTUFBTSxFQUFFLE9BQU8sRUFBRSxJQUFJLEVBQUUsbUJBQW1CLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3RFLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixNQUFNLG1CQUFtQixHQUF5QyxNQUFNLElBQUEsMkNBQWdDLEVBQ3ZHO2dCQUNDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxJQUFJLENBQUMscUJBQXFCLEVBQUU7Z0JBQ3pDLE9BQU8sRUFBRSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRTthQUMzQyxFQUNELFdBQVcsQ0FDWCxDQUFDO1lBQ0YsSUFBSSxDQUFDLG1CQUFtQjtnQkFBRSxNQUFNLElBQUksMEJBQVcsQ0FBQyxpQ0FBaUMsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixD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