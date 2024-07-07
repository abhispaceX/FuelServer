"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleGatewayDelete = exports.handleGatewayUpdateMany = exports.handleGatewayUpdate = exports.handleGatewayCreateMany = exports.handleGatewayCreate = void 0;
const services_1 = require("../../core/services");
const prisma_1 = require("../../core/prisma");
const serverLogger_1 = require("../../core/utils/logger/serverLogger");
const srvc_gateway_1 = require("../../core/services/srvc-gateway");
const ctrl_item_1 = require("./ctrl-item");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
async function handleGatewayCreate(data, clusterId) {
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
            const item = await (0, ctrl_item_1.handleItemCreate)(itemData, clusterId, transaction);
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
                    clusterId: gateway.CommunicationPolicy.clusterId,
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
async function handleGatewayCreateMany(data, clusterId) {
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
                const item = await (0, ctrl_item_1.handleItemCreate)(itemData, clusterId, transaction);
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
                        clusterId: gateway.CommunicationPolicy.clusterId,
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
                    clusterId: updatedGateway?.CommunicationPolicy?.clusterId,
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
                        clusterId: updatedGateway?.CommunicationPolicy?.clusterId,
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
async function handleGatewayDelete(gateway, cluster) {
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
                    if (item && cluster) {
                        await (0, services_1.srvcItemUpdateCluster)(cluster);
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
                    clusterId: deletedGateway?.CommunicationPolicy?.clusterId,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1nYXRld2F5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvbnRyb2xsZXJzL2FwaS9jdHJsLWdhdGV3YXkudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBR0Esa0RBVzZCO0FBRTdCLDhDQUEwQztBQUMxQyx1RUFBb0U7QUFDcEUsbUVBUTBDO0FBQzFDLDJDQUErQztBQUMvQyx1RUFBNEY7QUFFckYsS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxJQVFDLEVBQ0QsU0FBaUI7SUFFakIsSUFBSSxDQUFDO1FBQ0osSUFBSSxHQUFHO1lBQ04sV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1lBQzdCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixxQkFBcUIsRUFBRSxJQUFJLENBQUMscUJBQXFCO1lBQ2pELGtCQUFrQixFQUFFLElBQUksQ0FBQyxrQkFBa0I7WUFDM0MsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1lBQzdCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7U0FDZixDQUFDO1FBQ0YsTUFBTSxFQUFFLE9BQU8sRUFBRSxJQUFJLEVBQUUsbUJBQW1CLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3RFLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixNQUFNLG1CQUFtQixHQUF5QyxNQUFNLElBQUEsMkNBQWdDLEVBQ3ZHO2dCQUNDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxJQUFJLENBQUMscUJBQXFCLEVBQUU7Z0JBQ3pDLE9BQU8sRUFBRSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRTthQUMzQyxFQUNELFdBQVcsQ0FDWCxDQUFDO1lBQ0YsSUFBSSxDQUFDLG1CQUFtQjtnQkFBRSxNQUFNLElBQUksMEJBQVcsQ0FBQyxpQ0FBaUMsRUFBRSx5QkFBVSxDQUFDLHlCQUF5QixDQUFDLENBQUM7WUFDekgsTUFBTSxVQUFVLEdBQUcsbUJBQW1CLENBQUMsVUFBVSxDQUFDO1lBQ2xELE1BQU0sUUFBUSxHQUFHLG1CQUFtQixDQUFDLFFBQVEsRUFBRSxRQUFRLENBQUM7WUFDeEQsTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDLElBQUk7Z0JBQ3hCLENBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFO29CQUNyQixPQUFPLENBQUMsQ0FBQyxLQUFLLENBQUM7Z0JBQ2hCLENBQUMsQ0FBQztnQkFDRixDQUFDLENBQUMsRUFBRSxDQUFDO1lBQ04sSUFBSSxDQUFDLFVBQVUsSUFBSSxDQUFDLFFBQVE7Z0JBQzNCLE1BQU0sSUFBSSwwQkFBVyxDQUFDLGtHQUFrRyxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztZQUNqSyxJQUFJLE9BQU8sR0FBRztnQkFDYixJQUFJLEVBQUUsSUFBSSxDQUFDLFdBQVc7Z0JBQ3RCLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7Z0JBQ2pELGtCQUFrQixFQUFFLElBQUksQ0FBQyxrQkFBa0I7Z0JBQzNDLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVztnQkFDN0IsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO2dCQUN2QixJQUFJLEVBQUUsT0FBTzthQUNiLENBQUM7WUFDRixJQUFJLE9BQU8sR0FBRyxNQUFNLElBQUEsZ0NBQWlCLEVBQ3BDO2dCQUNDLElBQUksRUFBRSxPQUFPO2FBQ2IsRUFDRCxXQUFXLENBQ1gsQ0FBQztZQUNGLElBQUksUUFBUSxHQUFHO2dCQUNkLElBQUksRUFBRSxJQUFJLENBQUMsUUFBUTtnQkFDbkIscUJBQXFCLEVBQUUsSUFBSSxDQUFDLHFCQUFxQjtnQkFDakQsU0FBUyxFQUFFLE9BQU8sQ0FBQyxFQUFFO2dCQUNyQixTQUFTLEVBQUUsSUFBSTthQUNmLENBQUM7WUFDRixNQUFNLElBQUksR0FBRyxNQUFNLElBQUEsNEJBQWdCLEVBQUMsUUFBUSxFQUFFLFNBQVMsRUFBRSxXQUFXLENBQUMsQ0FBQztZQUN0RSxJQUFJLFVBQVUsR0FBRztnQkFDaEIsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxPQUFPLENBQUMsRUFBRTtpQkFDZDtnQkFDRCxJQUFJLEVBQUU7b0JBQ0wsYUFBYSxFQUFFLElBQUksQ0FBQyxJQUFJLENBQUMsRUFBRTtpQkFDM0I7YUFDRCxDQUFDO1lBQ0YsT0FBTyxHQUFHLE1BQU0sSUFBQSxnQ0FBaUIsRUFBQyxVQUFVLEVBQUUsV0FBVyxDQUFDLENBQUM7WUFDM0QsMkJBQVksQ0FBQyxJQUFJLENBQUMsa0NBQWtDLEdBQUcsT0FBTyxDQUFDLEVBQUUsRUFBRTtnQkFDbEUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxFQUFFO2dCQUN0QixZQUFZLEVBQUUsT0FBTyxDQUFDLElBQUk7Z0JBQzFCLFlBQVksRUFBRSxTQUFTO2dCQUN2QixTQUFTLEVBQUUsUUFBUTtnQkFDbkIsR0FBRyxFQUFFO29CQUNKLFNBQVMsRUFBRSxPQUFPLENBQUMsbUJBQW1CLENBQUMsU0FBUztvQkFDaEQsUUFBUSxFQUFFLE9BQU8sQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRO29CQUM5QyxhQUFhLEVBQUUsT0FBTyxDQUFDLGFBQWE7b0JBQ3BDLHFCQUFxQixFQUFFLE9BQU8sQ0FBQyxxQkFBcUI7b0JBQ3BELGtCQUFrQixFQUFFLE9BQU8sQ0FBQyxrQkFBa0I7aUJBQzlDO2FBQ0QsQ0FBQyxDQUFDO1lBQ0gsT0FBTyxFQUFFLE9BQU8sRUFBRSxJQUFJLEVBQUUsbUJBQW1CLEVBQUUsQ0FBQztRQUMvQyxDQUFDLEVBQ0Q7WUFDQyxPQUFPLEVBQUUsSUFBSTtZQUNiLE9BQU8sRUFBRSxLQUFLO1NBQ2QsQ0FDRCxDQUFDO1FBRUYsSUFBQSwrQkFBZ0IsRUFBQyxFQUFFLEtBQUssRUFBRSxPQUFPLENBQUMsS0FBSyxFQUFFLE9BQU8sRUFBRSxPQUFPLEVBQUUsbUJBQW1CLEVBQUUsbUJBQW1CLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FBQztRQUVqSCxPQUFPLEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRSxtQkFBbUIsRUFBRSxDQUFDO0lBQy9DLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBRWQsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQW5HRCxrREFtR0M7QUFFTSxLQUFLLFVBQVUsdUJBQXVCLENBQzVDLElBUUcsRUFDSCxTQUFpQjtJQUVqQixJQUFJLENBQUM7UUFDSixJQUFJLFFBQVEsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3RDLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixJQUFJLElBQUksR0FBRyxNQUFNLE9BQU8sQ0FBQyxVQUFVLENBQ2xDLElBQUksQ0FBQyxHQUFHLENBQ1AsS0FBSyxFQUFFLElBUU4sRUFBRSxFQUFFO2dCQUNKLElBQUksR0FBRztvQkFDTixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7b0JBQzdCLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtvQkFDdkIscUJBQXFCLEVBQUUsSUFBSSxDQUFDLHFCQUFxQjtvQkFDakQsa0JBQWtCLEVBQUUsSUFBSSxDQUFDLGtCQUFrQjtvQkFDM0MsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO29CQUM3QixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7b0JBQ3ZCLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtpQkFDZixDQUFDO2dCQUNGLE1BQU0sbUJBQW1CLEdBQXlDLE1BQU0sSUFBQSwyQ0FBZ0MsRUFDdkc7b0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQyxxQkFBcUIsRUFBRTtvQkFDekMsT0FBTyxFQUFFLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFO2lCQUMzQyxFQUNELFdBQVcsQ0FDWCxDQUFDO2dCQUNGLElBQUksQ0FBQyxtQkFBbUI7b0JBQUUsTUFBTSxJQUFJLDBCQUFXLENBQUMsaUNBQWlDLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO2dCQUN6SCxNQUFNLFVBQVUsR0FBRyxtQkFBbUIsQ0FBQyxVQUFVLENBQUM7Z0JBQ2xELE1BQU0sUUFBUSxHQUFHLG1CQUFtQixDQUFDLFFBQVEsRUFBRSxRQUFRLENBQUM7Z0JBQ3hELE1BQU0sT0FBTyxHQUFHLElBQUksQ0FBQyxJQUFJO29CQUN4QixDQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTt3QkFDckIsT0FBTyxDQUFDLENBQUMsS0FBSyxDQUFDO29CQUNoQixDQUFDLENBQUM7b0JBQ0YsQ0FBQyxDQUFDLEVBQUUsQ0FBQztnQkFDTixJQUFJLENBQUMsVUFBVSxJQUFJLENBQUMsUUFBUTtvQkFDM0IsTUFBTSxJQUFJLDBCQUFXLENBQUMsa0dBQWtHLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO2dCQUNqSyxJQUFJLE9BQU8sR0FBRztvQkFDYixJQUFJLEVBQUUsSUFBSSxDQUFDLFdBQVc7b0JBQ3RCLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7b0JBQ2pELGtCQUFrQixFQUFFLElBQUksQ0FBQyxrQkFBa0I7b0JBQzNDLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVztvQkFDN0IsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO29CQUN2QixJQUFJLEVBQUUsT0FBTztpQkFDYixDQUFDO2dCQUNGLElBQUksT0FBTyxHQUFHLE1BQU0sSUFBQSxnQ0FBaUIsRUFDcEM7b0JBQ0MsSUFBSSxFQUFFLE9BQU87aUJBQ2IsRUFDRCxXQUFXLENBQ1gsQ0FBQztnQkFDRixJQUFJLFFBQVEsR0FBRztvQkFDZCxJQUFJLEVBQUUsSUFBSSxDQUFDLFFBQVE7b0JBQ25CLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7b0JBQ2pELFNBQVMsRUFBRSxPQUFPLENBQUMsRUFBRTtvQkFDckIsU0FBUyxFQUFFLElBQUk7aUJBQ2YsQ0FBQztnQkFDRixNQUFNLElBQUksR0FBRyxNQUFNLElBQUEsNEJBQWdCLEVBQUMsUUFBUSxFQUFFLFNBQVMsRUFBRSxXQUFXLENBQUMsQ0FBQztnQkFDdEUsSUFBSSxVQUFVLEdBQUc7b0JBQ2hCLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsT0FBTyxDQUFDLEVBQUU7cUJBQ2Q7b0JBQ0QsSUFBSSxFQUFFO3dCQUNMLGFBQWEsRUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLEVBQUU7cUJBQzNCO2lCQUNELENBQUM7Z0JBQ0YsT0FBTyxHQUFHLE1BQU0sSUFBQSxnQ0FBaUIsRUFBQyxVQUFVLENBQUMsQ0FBQztnQkFDOUMsMkJBQVksQ0FBQyxJQUFJLENBQUMsa0NBQWtDLEdBQUcsT0FBTyxDQUFDLEVBQUUsRUFBRTtvQkFDbEUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxFQUFFO29CQUN0QixZQUFZLEVBQUUsT0FBTyxDQUFDLElBQUk7b0JBQzFCLFlBQVksRUFBRSxTQUFTO29CQUN2QixTQUFTLEVBQUUsUUFBUTtvQkFDbkIsR0FBRyxFQUFFO3dCQUNKLFNBQVMsRUFBRSxPQUFPLENBQUMsbUJBQW1CLENBQUMsU0FBUzt3QkFDaEQsUUFBUSxFQUFFLE9BQU8sQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRO3dCQUM5QyxhQUFhLEVBQUUsT0FBTyxDQUFDLGFBQWE7d0JBQ3BDLHFCQUFxQixFQUFFLE9BQU8sQ0FBQyxxQkFBcUI7d0JBQ3BELGtCQUFrQixFQUFFLE9BQU8sQ0FBQyxrQkFBa0I7cUJBQzlDO2lCQUNELENBQUMsQ0FBQztnQkFDSCxPQUFPLEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRSxtQkFBbUIsRUFBRSxDQUFDO1lBQy9DLENBQUMsQ0FDRCxDQUNELENBQUM7WUFDRixPQUFPLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxRQUFRLEVBQUUsRUFBRTtnQkFDNUIsSUFBSSxRQUFRLENBQUMsTUFBTSxLQUFLLFVBQVUsSUFBSSxRQUFRLENBQUMsTUFBTSxFQUFFLENBQUM7b0JBQ3ZELFFBQVEsQ0FBQyxNQUFNLEdBQUcsRUFBRSxPQUFPLEVBQUUsUUFBUSxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsS0FBSyxFQUFFLFFBQVEsQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUM7Z0JBQ3RGLENBQUM7Z0JBQ0QsT0FBTyxRQUFRLENBQUM7WUFDakIsQ0FBQyxDQUFDLENBQUM7UUFDSixDQUFDLEVBQ0QsRUFBRSxPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxLQUFLLEVBQUUsQ0FDakMsQ0FBQztRQUVGLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxPQUFPLEVBQUUsRUFBRTtZQUN4QixJQUFJLE9BQU8sQ0FBQyxNQUFNLEtBQUssV0FBVyxFQUFFLENBQUM7Z0JBQ3BDLElBQUEsd0JBQWEsRUFBQyxFQUFFLElBQUksRUFBRSxPQUFPLENBQUMsS0FBSyxDQUFDLElBQUksRUFBRSxFQUFFLGFBQWEsQ0FBQyxDQUFDO1lBQzVELENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztRQUVILE9BQU8sUUFBUSxDQUFDO0lBQ2pCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBRWQsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQXhIRCwwREF3SEM7QUFFTSxLQUFLLFVBQVUsbUJBQW1CLENBQUMsTUFXekM7SUFDQSxJQUFJLENBQUM7UUFDSixNQUFNLENBQUMsSUFBSSxHQUFHO1lBQ2IsSUFBSSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsSUFBSTtZQUN0QixhQUFhLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxhQUFhO1lBQ3hDLHFCQUFxQixFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCO1lBQ3hELGtCQUFrQixFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsa0JBQWtCO1lBQ2xELFdBQVcsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFdBQVc7WUFDcEMsUUFBUSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsUUFBUTtZQUM5QixJQUFJLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJO1NBQ3RCLENBQUM7UUFDRixNQUFNLEVBQUUsY0FBYyxFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUNsRCxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsTUFBTSxPQUFPLEdBQUcsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJO2dCQUMvQixDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUU7b0JBQzVCLE9BQU8sQ0FBQyxDQUFDLEtBQUssQ0FBQztnQkFDaEIsQ0FBQyxDQUFDO2dCQUNGLENBQUMsQ0FBQyxNQUFPLENBQUMsT0FBUSxDQUFDLElBQUksQ0FBQztZQUN6QixJQUFJLE9BQU8sR0FBUTtnQkFDbEIsR0FBRyxNQUFNLENBQUMsSUFBSTtnQkFDZCxJQUFJLEVBQUUsT0FBTzthQUNiLENBQUM7WUFDRixJQUFJLE1BQU0sRUFBRSxJQUFJLEVBQUUsYUFBYSxJQUFJLE1BQU0sRUFBRSxJQUFJLEVBQUUsYUFBYSxLQUFLLE1BQU0sRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFLENBQUM7Z0JBQ25HLE1BQU0sSUFBSSwwQkFBVyxDQUFDLG9DQUFvQyxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztZQUNuRyxDQUFDO1lBQ0QsSUFDQyxNQUFNLENBQUMsSUFBSSxDQUFDLHFCQUFxQjtnQkFDakMsTUFBTSxDQUFDLE9BQU87Z0JBQ2QsTUFBTSxFQUFFLElBQUksRUFBRSxxQkFBcUIsS0FBSyxNQUFNLEVBQUUsT0FBTyxFQUFFLHFCQUFxQixFQUM3RSxDQUFDO2dCQUNGLE1BQU0sbUJBQW1CLEdBQXlDLE1BQU0sSUFBQSwyQ0FBZ0MsRUFDdkc7b0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCLEVBQUU7b0JBQ2hELE9BQU8sRUFBRSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRTtpQkFDM0MsRUFDRCxXQUFXLENBQ1gsQ0FBQztnQkFDRixJQUFJLENBQUMsbUJBQW1CO29CQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLGlDQUFpQyxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztnQkFDekgsTUFBTSxVQUFVLEdBQUcsbUJBQW1CLENBQUMsVUFBVSxDQUFDO2dCQUNsRCxNQUFNLFFBQVEsR0FBRyxtQkFBbUIsQ0FBQyxRQUFRLEVBQUUsUUFBUSxDQUFDO2dCQUN4RCxJQUFJLENBQUMsVUFBVSxJQUFJLENBQUMsUUFBUTtvQkFDM0IsTUFBTSxJQUFJLDBCQUFXLENBQUMsa0dBQWtHLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO2dCQUVqSyxJQUFJLEtBQUssR0FBRyxNQUFNLElBQUEsMkJBQWdCLEVBQ2pDO29CQUNDLEtBQUssRUFBRTt3QkFDTixTQUFTLEVBQUU7NEJBQ1YsTUFBTSxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsRUFBRTt5QkFDM0I7d0JBQ0QsRUFBRSxFQUFFOzRCQUNILEdBQUcsRUFBRTtnQ0FDSixNQUFNLEVBQUUsTUFBTSxDQUFDLE9BQU8sQ0FBQyxhQUFhLElBQUksRUFBRTs2QkFDMUM7eUJBQ0Q7cUJBQ0Q7aUJBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FBQztnQkFDRixLQUFLLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxJQUFJLEVBQUUsRUFBRTtvQkFDeEIsTUFBTSxJQUFBLHlCQUFjLEVBQ25CO3dCQUNDLEtBQUssRUFBRTs0QkFDTixFQUFFLEVBQUUsSUFBSSxDQUFDLEVBQUU7eUJBQ1g7d0JBQ0QsSUFBSSxFQUFFOzRCQUNMLE9BQU8sRUFBRTtnQ0FDUixVQUFVLEVBQUUsSUFBSTs2QkFDaEI7eUJBQ0Q7cUJBQ0QsRUFDRCxXQUFXLENBQ1gsQ0FBQztnQkFDSCxDQUFDLENBQUMsQ0FBQztnQkFDSCxJQUFJLE1BQU0sQ0FBQyxPQUFPLENBQUMsYUFBYSxFQUFFLENBQUM7b0JBQ2xDLE1BQU0sSUFBQSx5QkFBYyxFQUNuQjt3QkFDQyxLQUFLLEVBQUU7NEJBQ04sRUFBRSxFQUFFLE1BQU0sQ0FBQyxPQUFPLENBQUMsYUFBYTt5QkFDaEM7d0JBQ0QsSUFBSSxFQUFFOzRCQUNMLHFCQUFxQixFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMscUJBQXFCO3lCQUN4RDtxQkFDRCxFQUNELFdBQVcsQ0FDWCxDQUFDO2dCQUNILENBQUM7WUFDRixDQUFDO1lBQ0QsSUFBSSxNQUFNLEVBQUUsT0FBTyxFQUFFLFFBQVEsSUFBSSxPQUFPLEVBQUUsUUFBUSxFQUFFLE1BQU0sS0FBSyxRQUFRLEVBQUUsQ0FBQztnQkFDekUsT0FBTyxDQUFDLFFBQVEsR0FBRyxFQUFFLEdBQUksTUFBTSxDQUFDLE9BQU8sQ0FBQyxRQUFnQyxFQUFFLEdBQUcsT0FBTyxDQUFDLFFBQVEsQ0FBQyxJQUFJLEVBQUUsQ0FBQztZQUN0RyxDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsT0FBTyxDQUFDLFFBQVEsR0FBRyxPQUFPLENBQUMsUUFBUSxFQUFFLElBQUksQ0FBQztZQUMzQyxDQUFDO1lBQ0QsTUFBTSxjQUFjLEdBQUcsTUFBTSxJQUFBLGdDQUFpQixFQUM3QztnQkFDQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsTUFBTSxDQUFDLE9BQVEsQ0FBQyxFQUFFLEVBQUU7Z0JBQ2pDLElBQUksRUFBRSxPQUFPO2FBQ2IsRUFDRCxXQUFXLENBQ1gsQ0FBQztZQUNGLDJCQUFZLENBQUMsSUFBSSxDQUFDLGdDQUFnQyxHQUFHLGNBQWMsRUFBRSxFQUFFLEVBQUU7Z0JBQ3hFLFVBQVUsRUFBRSxjQUFjLEVBQUUsRUFBRTtnQkFDOUIsWUFBWSxFQUFFLGNBQWMsRUFBRSxJQUFJO2dCQUNsQyxZQUFZLEVBQUUsU0FBUztnQkFDdkIsU0FBUyxFQUFFLFFBQVE7Z0JBQ25CLEdBQUcsRUFBRTtvQkFDSixTQUFTLEVBQUUsY0FBYyxFQUFFLG1CQUFtQixFQUFFLFNBQVM7b0JBQ3pELFFBQVEsRUFBRSxjQUFjLEVBQUUsbUJBQW1CLEVBQUUsUUFBUTtvQkFDdkQsYUFBYSxFQUFFLGNBQWMsRUFBRSxhQUFhO29CQUM1QyxxQkFBcUIsRUFBRSxjQUFjLEVBQUUscUJBQXFCO29CQUM1RCxrQkFBa0IsRUFBRSxjQUFjLEVBQUUsa0JBQWtCO2lCQUN0RDthQUNELENBQUMsQ0FBQztZQUNILE9BQU8sRUFBRSxjQUFjLEVBQUUsQ0FBQztRQUMzQixDQUFDLEVBQ0Q7WUFDQyxPQUFPLEVBQUUsSUFBSTtZQUNiLE9BQU8sRUFBRSxLQUFLO1NBQ2QsQ0FDRCxDQUFDO1FBRUYsSUFBQSwrQkFBZ0IsRUFBQyxFQUFFLE9BQU8sRUFBRSxjQUFjLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FBQztRQUV4RCxPQUFPLEVBQUUsY0FBYyxFQUFFLENBQUM7SUFDM0IsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFFZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBMUlELGtEQTBJQztBQUVNLEtBQUssVUFBVSx1QkFBdUIsQ0FBQyxNQVc3QztJQUNBLElBQUksQ0FBQztRQUNKLElBQUksYUFBYSxHQUFVLEVBQUUsQ0FBQztRQUM5QixJQUFJLFFBQVEsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3RDLEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixJQUFJLElBQUksR0FBRyxNQUFNLE9BQU8sQ0FBQyxVQUFVLENBQ2xDLE1BQU0sQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUNkLEtBQUssRUFBRSxJQVNOLEVBQUUsRUFBRTtnQkFDSixJQUFJLE9BQU8sR0FBRyxNQUFNLElBQUEsa0NBQW1CLEVBQUMsSUFBSSxDQUFDLEVBQUUsQ0FBQyxDQUFDO2dCQUNqRCxNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsSUFBSTtvQkFDeEIsQ0FBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUU7d0JBQ3JCLE9BQU8sQ0FBQyxDQUFDLEtBQUssQ0FBQztvQkFDaEIsQ0FBQyxDQUFDO29CQUNGLENBQUMsQ0FBQyxPQUFRLENBQUMsSUFBSSxDQUFDO2dCQUNqQixJQUFJLE9BQU8sR0FBUTtvQkFDbEIsR0FBRyxNQUFNLENBQUMsSUFBSTtvQkFDZCxJQUFJLEVBQUUsT0FBTztvQkFDYixjQUFjLEVBQUUsU0FBUztvQkFDekIsc0JBQXNCLEVBQUUsU0FBUztvQkFDakMsRUFBRSxFQUFFLFNBQVM7aUJBQ2IsQ0FBQztnQkFDRixJQUFJLElBQUksRUFBRSxhQUFhLElBQUksSUFBSSxFQUFFLGFBQWEsS0FBSyxPQUFPLEVBQUUsYUFBYSxFQUFFLENBQUM7b0JBQzNFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLG9DQUFvQyxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztnQkFDbkcsQ0FBQztnQkFDRCxJQUFJLElBQUksQ0FBQyxxQkFBcUIsSUFBSSxPQUFPLElBQUksSUFBSSxFQUFFLHFCQUFxQixLQUFLLE9BQU8sRUFBRSxxQkFBcUIsRUFBRSxDQUFDO29CQUM3RyxNQUFNLG1CQUFtQixHQUF5QyxNQUFNLElBQUEsMkNBQWdDLEVBQ3ZHO3dCQUNDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxJQUFJLENBQUMscUJBQXFCLEVBQUU7d0JBQ3pDLE9BQU8sRUFBRSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRTtxQkFDM0MsRUFDRCxXQUFXLENBQ1gsQ0FBQztvQkFDRixJQUFJLENBQUMsbUJBQW1CO3dCQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLGlDQUFpQyxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQUMsQ0FBQztvQkFDekgsTUFBTSxVQUFVLEdBQUcsbUJBQW1CLENBQUMsVUFBVSxDQUFDO29CQUNsRCxNQUFNLFFBQVEsR0FBRyxtQkFBbUIsQ0FBQyxRQUFRLEVBQUUsUUFBUSxDQUFDO29CQUN4RCxJQUFJLENBQUMsVUFBVSxJQUFJLENBQUMsUUFBUTt3QkFDM0IsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLGtHQUFrRyxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQ3hJLENBQUM7b0JBRUgsSUFBSSxLQUFLLEdBQUcsTUFBTSxJQUFBLDJCQUFnQixFQUNqQzt3QkFDQyxLQUFLLEVBQUU7NEJBQ04sU0FBUyxFQUFFO2dDQUNWLE1BQU0sRUFBRSxPQUFPLEVBQUUsRUFBRTs2QkFDbkI7NEJBQ0QsRUFBRSxFQUFFO2dDQUNILEdBQUcsRUFBRTtvQ0FDSixNQUFNLEVBQUUsT0FBTyxDQUFDLGFBQWEsSUFBSSxFQUFFO2lDQUNuQzs2QkFDRDt5QkFDRDtxQkFDRCxFQUNELFdBQVcsQ0FDWCxDQUFDO29CQUNGLEtBQUssQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLElBQUksRUFBRSxFQUFFO3dCQUN4QixNQUFNLElBQUEseUJBQWMsRUFDbkI7NEJBQ0MsS0FBSyxFQUFFO2dDQUNOLEVBQUUsRUFBRSxJQUFJLENBQUMsRUFBRTs2QkFDWDs0QkFDRCxJQUFJLEVBQUU7Z0NBQ0wsT0FBTyxFQUFFO29DQUNSLFVBQVUsRUFBRSxJQUFJO2lDQUNoQjs2QkFDRDt5QkFDRCxFQUNELFdBQVcsQ0FDWCxDQUFDO29CQUNILENBQUMsQ0FBQyxDQUFDO29CQUNILElBQUksT0FBTyxDQUFDLGFBQWEsRUFBRSxDQUFDO3dCQUMzQixNQUFNLElBQUEseUJBQWMsRUFBQzs0QkFDcEIsS0FBSyxFQUFFO2dDQUNOLEVBQUUsRUFBRSxPQUFPLENBQUMsYUFBYTs2QkFDekI7NEJBQ0QsSUFBSSxFQUFFO2dDQUNMLHFCQUFxQixFQUFFLElBQUksQ0FBQyxxQkFBcUI7NkJBQ2pEO3lCQUNELENBQUMsQ0FBQztvQkFDSixDQUFDO2dCQUNGLENBQUM7Z0JBQ0QsSUFBSSxPQUFPLEVBQUUsUUFBUSxJQUFJLE9BQU8sRUFBRSxRQUFRLEVBQUUsTUFBTSxLQUFLLFFBQVEsRUFBRSxDQUFDO29CQUNqRSxPQUFPLENBQUMsUUFBUSxHQUFHLEVBQUUsR0FBSSxPQUFPLENBQUMsUUFBZ0MsRUFBRSxHQUFHLE9BQU8sQ0FBQyxRQUFRLENBQUMsSUFBSSxFQUFFLENBQUM7Z0JBQy9GLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxPQUFPLENBQUMsUUFBUSxHQUFHLE9BQU8sRUFBRSxRQUFRLEVBQUUsSUFBSSxDQUFDO2dCQUM1QyxDQUFDO2dCQUNELE1BQU0sY0FBYyxHQUFHLE1BQU0sSUFBQSxnQ0FBaUIsRUFDN0M7b0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLE9BQVEsQ0FBQyxFQUFFLEVBQUU7b0JBQzFCLElBQUksRUFBRSxPQUFPO2lCQUNiLEVBQ0QsV0FBVyxDQUNYLENBQUM7Z0JBQ0YsMkJBQVksQ0FBQyxJQUFJLENBQUMsZ0NBQWdDLEdBQUcsY0FBYyxFQUFFLEVBQUUsRUFBRTtvQkFDeEUsVUFBVSxFQUFFLGNBQWMsRUFBRSxFQUFFO29CQUM5QixZQUFZLEVBQUUsY0FBYyxFQUFFLElBQUk7b0JBQ2xDLFlBQVksRUFBRSxTQUFTO29CQUN2QixTQUFTLEVBQUUsUUFBUTtvQkFDbkIsR0FBRyxFQUFFO3dCQUNKLFNBQVMsRUFBRSxjQUFjLEVBQUUsbUJBQW1CLEVBQUUsU0FBUzt3QkFDekQsUUFBUSxFQUFFLGNBQWMsRUFBRSxtQkFBbUIsRUFBRSxRQUFRO3dCQUN2RCxhQUFhLEVBQUUsY0FBYyxFQUFFLGFBQWE7d0JBQzVDLHFCQUFxQixFQUFFLGNBQWMsRUFBRSxxQkFBcUI7d0JBQzVELGtCQUFrQixFQUFFLGNBQWMsRUFBRSxrQkFBa0I7cUJBQ3REO2lCQUNELENBQUMsQ0FBQztnQkFDSCxPQUFPLEVBQUUsY0FBYyxFQUFFLENBQUM7WUFDM0IsQ0FBQyxDQUNELENBQ0QsQ0FBQztZQUNGLE9BQU8sSUFBSSxDQUFDO1FBQ2IsQ0FBQyxFQUNELEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFLENBQ2pDLENBQUM7UUFDRixRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7WUFDeEIsSUFBSSxPQUFPLENBQUMsTUFBTSxLQUFLLFdBQVcsRUFBRSxDQUFDO2dCQUNwQyxJQUFBLCtCQUFnQixFQUNmO29CQUNDLE9BQU8sRUFBRSxPQUFPLENBQUMsS0FBSyxDQUFDLGNBQWM7aUJBQ3JDLEVBQ0QsYUFBYSxDQUNiLENBQUM7WUFDSCxDQUFDO1lBQ0QsSUFBSSxPQUFPLENBQUMsTUFBTSxLQUFLLFVBQVUsSUFBSSxPQUFPLENBQUMsTUFBTSxFQUFFLENBQUM7Z0JBQ3JELE9BQU8sQ0FBQyxNQUFNLEdBQUcsRUFBRSxPQUFPLEVBQUUsT0FBTyxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsS0FBSyxFQUFFLE9BQU8sQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUM7WUFDbkYsQ0FBQztZQUNELE9BQU8sT0FBTyxDQUFDO1FBQ2hCLENBQUMsQ0FBQyxDQUFDO1FBQ0gsT0FBTyxFQUFFLFFBQVEsRUFBRSxhQUFhLEVBQUUsQ0FBQztJQUNwQyxDQUFDO0lBQUMsT0FBTyxHQUFHLEVBQUUsQ0FBQztRQUVkLE1BQU0sR0FBRyxDQUFDO0lBQ1gsQ0FBQztBQUNGLENBQUM7QUF6SkQsMERBeUpDO0FBRU0sS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxPQUF3QyxFQUN4QyxPQUFzRztJQUV0RyxJQUFJLENBQUM7UUFDSixNQUFNLEVBQUUsY0FBYyxFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUNsRCxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsSUFBSSxLQUEyQixDQUFDO1lBQ2hDLElBQUksT0FBTyxFQUFFLGFBQWEsRUFBRSxDQUFDO2dCQUM1QixLQUFLLEdBQUcsTUFBTSxJQUFBLDJCQUFnQixFQUM3QjtvQkFDQyxLQUFLLEVBQUU7d0JBQ04sU0FBUyxFQUFFOzRCQUNWLE1BQU0sRUFBRSxPQUFPLEVBQUUsRUFBRTt5QkFDbkI7d0JBQ0QsRUFBRSxFQUFFOzRCQUNILEdBQUcsRUFBRTtnQ0FDSixNQUFNLEVBQUUsT0FBTyxFQUFFLGFBQWE7NkJBQzlCO3lCQUNEO3FCQUNEO2lCQUNELEVBQ0QsV0FBVyxDQUNYLENBQUM7WUFDSCxDQUFDO2lCQUNJLENBQUM7Z0JBQ0wsS0FBSyxHQUFHLE1BQU0sSUFBQSwyQkFBZ0IsRUFDN0I7b0JBQ0MsS0FBSyxFQUFFO3dCQUNOLFNBQVMsRUFBRTs0QkFDVixNQUFNLEVBQUUsT0FBTyxFQUFFLEVBQUU7eUJBQ25CO3FCQUNEO2lCQUNELEVBQ0QsV0FBVyxDQUNYLENBQUM7WUFDSCxDQUFDO1lBQ0QsS0FBSyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsSUFBSSxFQUFFLEVBQUU7Z0JBQ3hCLE1BQU0sSUFBQSx5QkFBYyxFQUNuQjtvQkFDQyxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLElBQUksQ0FBQyxFQUFFO3FCQUNYO29CQUNELElBQUksRUFBRTt3QkFDTCxPQUFPLEVBQUU7NEJBQ1IsVUFBVSxFQUFFLElBQUk7eUJBQ2hCO3FCQUNEO2lCQUNELEVBQ0QsV0FBVyxDQUNYLENBQUM7WUFDSCxDQUFDLENBQUMsQ0FBQztZQUNILElBQUksT0FBTyxFQUFFLGFBQWEsRUFBRSxDQUFDO2dCQUM1QixJQUFJLEtBQUssR0FBRyxNQUFNLGNBQUssQ0FBQyxJQUFJLENBQUMsZ0JBQWdCLENBQUM7b0JBQzdDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFO29CQUNyQyxPQUFPLEVBQUUsRUFBRSxPQUFPLEVBQUUsSUFBSSxFQUFFO2lCQUMxQixDQUFDLENBQUM7Z0JBQ0gsSUFBSSxLQUFLLENBQUMsT0FBTyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztvQkFDOUIsTUFBTSxJQUFJLDBCQUFXLENBQ3BCLHNJQUFzSSxFQUFFLHlCQUFVLENBQUMseUJBQXlCLENBQzVLLENBQUM7Z0JBQ0gsQ0FBQztnQkFDRCxJQUFJLEtBQUssQ0FBQyxFQUFFLEVBQUUsQ0FBQztvQkFDZCxJQUFJLElBQUksR0FBRyxNQUFNLElBQUEseUJBQWMsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFLEVBQUUsRUFBRSxXQUFXLENBQUMsQ0FBQztvQkFDeEYsSUFBSSxJQUFJLElBQUksT0FBTyxFQUFFLENBQUM7d0JBQ3JCLE1BQU0sSUFBQSxnQ0FBcUIsRUFBQyxPQUFPLENBQUMsQ0FBQzt3QkFDckMsTUFBTSxJQUFBLCtCQUFvQixFQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQztvQkFDM0MsQ0FBQztnQkFDRixDQUFDO1lBQ0YsQ0FBQztZQUNELE1BQU0sY0FBYyxHQUFHLE1BQU0sSUFBQSxnQ0FBaUIsRUFDN0M7Z0JBQ0MsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUU7YUFDMUIsRUFDRCxXQUFXLENBQ1gsQ0FBQztZQUNGLDJCQUFZLENBQUMsSUFBSSxDQUFDLGdDQUFnQyxHQUFHLGNBQWMsRUFBRSxFQUFFLEVBQUU7Z0JBQ3hFLFVBQVUsRUFBRSxjQUFjLEVBQUUsRUFBRTtnQkFDOUIsWUFBWSxFQUFFLGNBQWMsRUFBRSxJQUFJO2dCQUNsQyxZQUFZLEVBQUUsU0FBUztnQkFDdkIsU0FBUyxFQUFFLFFBQVE7Z0JBQ25CLEdBQUcsRUFBRTtvQkFDSixTQUFTLEVBQUUsY0FBYyxFQUFFLG1CQUFtQixFQUFFLFNBQVM7b0JBQ3pELFFBQVEsRUFBRSxjQUFjLEVBQUUsbUJBQW1CLEVBQUUsUUFBUTtvQkFDdkQsYUFBYSxFQUFFLGNBQWMsRUFBRSxhQUFhO29CQUM1QyxxQkFBcUIsRUFBRSxjQUFjLEVBQUUscUJBQXFCO29CQUM1RCxrQkFBa0IsRUFBRSxjQUFjLEVBQUUsa0JBQWtCO2lCQUN0RDthQUNELENBQUMsQ0FBQztZQUNILE9BQU8sRUFBRSxjQUFjLEVBQUUsQ0FBQztRQUMzQixDQUFDLEVBQ0Q7WUFDQyxPQUFPLEVBQUUsSUFBSTtZQUNiLE9BQU8sRUFBRSxLQUFLO1NBQ2QsQ0FDRCxDQUFDO1FBRUYsT0FBTyxjQUFjLENBQUM7SUFDdkIsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFFZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBdEdELGtEQXNHQyJ9