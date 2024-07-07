"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcDeviceUpdateMany = exports.srvcDeviceUpdate = exports.srvcDeviceReadMany = exports.srvcDeviceReadFirstorThrow = exports.srvcDeviceReadFirst = exports.srvcDeviceReadManyById = exports.srvcDeviceReadById = exports.srvcDeviceRead = exports.srvcDeviceDeleteMany = exports.srvcDeviceDelete = exports.srvcDeviceCreateMany = exports.srvcDeviceCreate = exports.srvcDeviceCacheByObject = exports.srvcDeviceCache = exports.srvcDeviceUpdateProject = exports.srvcDeviceUpdateCluster = exports.deviceInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const errorHandler_1 = require("../../core/utils/errors/errorHandler");
exports.deviceInclude = {
    select: {
        id: true,
        deviceName: true,
        serialNumber: true,
        itemId: true,
        clusterId: true,
        projectId: true,
    },
};
//device will have accurate data of
// AccessPolicy: true
// Components: true
// ConnectionPolicy: true
// Dashboard:
// InteractionLogs:
// Item: false
//removed interactionLogs
let include = {
    AccessPolicy: index_1.accessPolicyInclude, //{ud}//{d}
    UserDefinedDevice: index_1.userDefinedDeviceInclude,
    ConnectionPolicy: index_1.connectionPolicyInlucde, //{ud}
    Dashboards: true, //{}
    InteractionLogs: index_1.interactionLogInclude, //{}
    Item: index_1.itemInclude, //{cud}
    Actions: {
        select: {
            id: true,
        },
    },
    Transactions: {
        select: {
            id: true,
        },
    },
    DeviceSessions: {
        select: {
            id: true,
            deviceSessionConfigId: true,
            deviceId: true,
            activeActionId: true,
        },
    },
};
async function srvcDeviceUpdateCluster(cluster) {
    try {
        if (!cluster)
            throw new errorHandler_1.ServerError("Invalid Cluster, Could not update Cluster");
        let devices = await srvcDeviceReadMany({ where: { clusterId: cluster.id } });
        let deviceIds = devices.map((e) => e.id);
        let updatedCluster = await (0, index_1.srvcClusterUpdate)({ where: { id: cluster.id }, data: { DeviceIds: { set: deviceIds } } });
        return updatedCluster;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcDeviceUpdateCluster = srvcDeviceUpdateCluster;
async function srvcDeviceUpdateProject(projectId) {
    try {
        let project = await (0, index_1.srvcProjectReadById)(projectId);
        if (!project)
            throw new errorHandler_1.ServerError("Invalid ProjectId, Could not update Project");
        let devices = await prisma_1.mongo.device.findMany({ where: { projectId: projectId } });
        let deviceIds = devices.map((e) => e.id);
        let updatedProject = await (0, index_1.srvcProjectUpdate)({ where: { id: project.id }, data: { DeviceIds: { set: deviceIds } } });
        return updatedProject;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcDeviceUpdateProject = srvcDeviceUpdateProject;
function srvcDeviceCache(data, operation) {
    if (data && operation === "CREATE") {
        srvcDeviceCacheByObject([data.device]);
        (0, index_1.srvcComponentCacheByObject)(data.components);
        (0, index_1.srvcItemCacheByObject)([data.device.Item]);
        (0, index_1.srvcConnectionPolicyCacheByObject)([data.connectionPolicy]);
        (0, index_1.srvcAccessPolicyCacheByObject)([data.device.AccessPolicy]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([data.connectionPolicy.CommunicationPolicy]);
        (0, index_1.srvcCertificateCacheByObject)([data.connectionPolicy.Certificate]);
        (0, index_1.srvcVendorCacheByObject)([data.vendor]);
        (0, index_1.srvcProjectCacheByObject)([data.project]);
        if (data.components) {
            data.components.map((component) => {
                (0, index_1.srvcTransactionCacheByObject)(component.Transactions);
            });
        }
    }
    if (data && operation === "CREATE_MANY") {
        srvcDeviceCacheByObject([data.device]);
        (0, index_1.srvcComponentCacheByObject)(data.components);
        (0, index_1.srvcItemCacheByObject)([data.device.Item]);
        (0, index_1.srvcConnectionPolicyCacheByObject)([data.connectionPolicy]);
        (0, index_1.srvcAccessPolicyCacheByObject)([data.device.AccessPolicy]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([data.connectionPolicy.CommunicationPolicy]);
        (0, index_1.srvcCertificateCacheByObject)([data.connectionPolicy.Certificate]);
        if (data.components) {
            data.components.map((component) => {
                (0, index_1.srvcTransactionCacheByObject)(component.Transactions);
            });
        }
    }
}
exports.srvcDeviceCache = srvcDeviceCache;
function srvcDeviceCacheByObject(devices) {
    if (devices) {
        devices.map((e) => {
            if (e?.id) {
                prisma_1.mongo.device
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: {
                        ...include,
                        Components: {
                            select: {
                                id: true,
                                componentNumber: true,
                                deviceId: true,
                            },
                            orderBy: {
                                componentNumber: "asc",
                            },
                        },
                    },
                })
                    .then((device) => {
                    if (device)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "device_" + e.id, data: device }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "device_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcDeviceCacheByObject = srvcDeviceCacheByObject;
/**
 * Creates an device and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceCreateArgs} query - An object containing device and account data.
 * @returns {Promise<srvcDeviceCreateType>} - A Promise that resolves to the created device.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcDeviceCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let device = await client.device.create({
        data: query.data,
        include: {
            ...include,
            Components: {
                select: {
                    id: true,
                    componentNumber: true,
                    deviceId: true,
                },
                orderBy: {
                    componentNumber: "asc",
                },
            },
        },
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "device_" + device.id, data: device }]);
        (0, index_1.srvcItemCacheByObject)([device.Item]);
    }
    return device;
}
exports.srvcDeviceCreate = srvcDeviceCreate;
/**
 * Creates an device and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceCreateManyArgs} query - An object containing device and account data.
 * @returns {Promise<srvcDeviceCreateManyType>} - A Promise that resolves to the created device.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcDeviceCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.device.createMany(query);
    let where = query.data;
    let devices = await client.device.findMany({
        where: where,
        include: {
            ...include,
            Components: {
                select: {
                    id: true,
                    componentNumber: true,
                    deviceId: true,
                },
                orderBy: {
                    componentNumber: "asc",
                },
            },
        },
    });
    if (!mongoTx) {
        devices.map((device) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "device_" + device.id, data: device }]);
            (0, index_1.srvcItemCacheByObject)([device.Item]);
        });
    }
    return devices;
}
exports.srvcDeviceCreateMany = srvcDeviceCreateMany;
/**
 * Deletes an device, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceDeleteArgs} query - An object containing information related to the device to be deleted.
 * @returns {Promise<srvcDeviceDeleteType>} - A Promise that resolves to the deleted device if successful.
 * @throws {Error} - If the device or associated entities are not found or the operation is not valid.
 */
async function srvcDeviceDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    //! later need to change it to isDeleted functionality
    await client.transaction.deleteMany({
        where: {
            Device: query.where,
        },
    });
    let device = await client.device.delete({
        where: query.where,
        include: {
            ...include,
            Components: {
                select: {
                    id: true,
                    componentNumber: true,
                    deviceId: true,
                },
                orderBy: {
                    componentNumber: "asc",
                },
            },
        },
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "device_" + device.id }]);
        (0, index_1.srvcAccessPolicyCacheByObject)([device.AccessPolicy]);
        (0, index_1.srvcComponentCacheByObject)(device.Components);
        (0, index_1.srvcConnectionPolicyCacheByObject)([device.ConnectionPolicy]);
        (0, index_1.srvcItemCacheByObject)([device.Item]);
    }
    return device;
}
exports.srvcDeviceDelete = srvcDeviceDelete;
/**
 * Deletes an device, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceDeleteManyArgs} query - An object containing information related to the device to be deleted.
 * @returns {Promise<srvcDeviceDeleteManyType>} - A Promise that resolves to the deleted device if successful.
 * @throws {Error} - If the device or associated entities are not found or the operation is not valid.
 */
async function srvcDeviceDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let devices = await client.device.findMany({
        where: query.where,
        include: {
            ...include,
            Components: {
                select: {
                    id: true,
                    componentNumber: true,
                    deviceId: true,
                },
                orderBy: {
                    componentNumber: "asc",
                },
            },
        },
    });
    //! later need to change it to isDeleted functionality
    await client.transaction.deleteMany({
        where: {
            Device: query.where,
        },
    });
    await client.device.deleteMany(query);
    if (!mongoTx) {
        devices.map((device) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "device_" + device.id }]);
            (0, index_1.srvcAccessPolicyCacheByObject)([device.AccessPolicy]);
            (0, index_1.srvcComponentCacheByObject)(device.Components);
            (0, index_1.srvcConnectionPolicyCacheByObject)([device.ConnectionPolicy]);
            (0, index_1.srvcItemCacheByObject)([device.Item]);
        });
    }
    return devices;
}
exports.srvcDeviceDeleteMany = srvcDeviceDeleteMany;
/**
 * Finds and retrieves an device from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceFindUniqueArgs} query - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    if (query.include) {
        query.include.Components = {
            orderBy: {
                componentNumber: "asc",
            },
        };
    }
    return await client.device.findUnique(query);
}
exports.srvcDeviceRead = srvcDeviceRead;
/**
 * Finds and retrieves an device from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadByIdType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let device = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "device_" + id }]);
        if (!device[0]) {
            device = await client.device.findUnique({
                where: {
                    id: id,
                },
                include: {
                    ...include,
                    Components: {
                        select: {
                            id: true,
                            componentNumber: true,
                            deviceId: true,
                        },
                        orderBy: {
                            componentNumber: "asc",
                        },
                    },
                },
            });
            if (device) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "device_" + id, data: device }]);
            }
            return device;
        }
        else {
            if (device[0]?.itemId) {
                device[0].Item = await (0, index_1.srvcItemReadById)(device[0]?.itemId);
                delete device[0].Item.ActionTemplates;
                delete device[0].Item.AlexaConfigs;
                delete device[0].Item.CommunicationPolicy;
                delete device[0].Item.Dashboards;
                delete device[0].Item.Devices;
                delete device[0].Item.Gateway;
                delete device[0].Item.GoogleConfigs;
                delete device[0].Item.HomekitConfigs;
                delete device[0].Item.ItemConfiguration;
                delete device[0].Item.ItemType;
            }
            return device[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcDeviceReadById = srvcDeviceReadById;
/**
 * Finds and retrieves devices from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadManyByIdType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let devices = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let device = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "device_" + id }]);
                if (!device[0]) {
                    device = await client.device.findUnique({
                        where: {
                            id: id,
                        },
                        include: {
                            ...include,
                            Components: {
                                select: {
                                    id: true,
                                    componentNumber: true,
                                    deviceId: true,
                                },
                                orderBy: {
                                    componentNumber: "asc",
                                },
                            },
                        },
                    });
                    if (device) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "device_" + id, data: device }]);
                    }
                    devices.push(device);
                }
                else {
                    if (device[0]?.itemId) {
                        device[0].Item = await (0, index_1.srvcItemReadById)(device[0]?.itemId);
                        if (device[0].Item) {
                            delete device[0].Item.Device;
                            delete device[0].Item.ItemConfiguration;
                            delete device[0].Item.ItemType;
                            delete device[0].Item.CommunicationPolicy;
                            delete device[0].Item.Dashboard;
                        }
                    }
                    devices.push(device[0]);
                }
            }
            else {
                devices.push(null);
            }
        }));
        return devices;
    }
    else {
        return [null];
    }
}
exports.srvcDeviceReadManyById = srvcDeviceReadManyById;
/**
 * Finds and retrieves first device from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceFindFirstArgs} query - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadFirstType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    if (query.include) {
        query.include.Components = {
            orderBy: {
                componentNumber: "asc",
            },
        };
    }
    return await client.device.findFirst(query);
}
exports.srvcDeviceReadFirst = srvcDeviceReadFirst;
/**
 * Finds and retrieves first device from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.DeviceFindFirstOrThrowArgs} query - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadFirstorThrowType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    if (query.include) {
        query.include.Components = {
            orderBy: {
                componentNumber: "asc",
            },
        };
    }
    return await client.device.findFirstOrThrow(query);
}
exports.srvcDeviceReadFirstorThrow = srvcDeviceReadFirstorThrow;
/**
 * Finds and retrieves devices from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceFindManyArgs} query - An object containing search criteria and options for device retrieval.
 * @returns {Promise<srvcDeviceReadManyType>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    if (query.include) {
        query.include.Components = {
            orderBy: {
                componentNumber: "asc",
            },
        };
    }
    return await client.device.findMany(query);
}
exports.srvcDeviceReadMany = srvcDeviceReadMany;
/**
 * Updates a device in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceUpdateArgs} query - An object containing information for updating the device.
 * @returns {Promise<srvcDeviceUpdateType>} - A Promise that resolves to the updated device if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcDeviceUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let device = await client.device.update({
        where: query.where,
        data: query.data,
        include: {
            ...include,
            Components: {
                select: {
                    id: true,
                    componentNumber: true,
                    deviceId: true,
                },
                orderBy: {
                    componentNumber: "asc",
                },
            },
        },
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "device_" + device.id, data: device }]);
        (0, index_1.srvcAccessPolicyCacheByObject)([device.AccessPolicy]);
        (0, index_1.srvcConnectionPolicyCacheByObject)([device.ConnectionPolicy]);
        (0, index_1.srvcItemCacheByObject)([device.Item]);
    }
    return device;
}
exports.srvcDeviceUpdate = srvcDeviceUpdate;
/**
 * Updates devices in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceUpdateManyArgs} query - An object containing information for updating the device.
 * @returns {Promise<srvcDeviceUpdateManyType>} - A Promise that resolves to the updated device if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcDeviceUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.device.updateMany(query);
    let devices = await client.device.findMany({
        where: query.where,
        include: {
            ...include,
            Components: {
                select: {
                    id: true,
                    componentNumber: true,
                    deviceId: true,
                },
                orderBy: {
                    componentNumber: "asc",
                },
            },
        },
    });
    if (!mongoTx) {
        devices.map((device) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "device_" + device.id, data: device }]);
            (0, index_1.srvcAccessPolicyCacheByObject)([device.AccessPolicy]);
            (0, index_1.srvcConnectionPolicyCacheByObject)([device.ConnectionPolicy]);
            (0, index_1.srvcItemCacheByObject)([device.Item]);
        });
    }
    return devices;
}
exports.srvcDeviceUpdateMany = srvcDeviceUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kZXZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9zZXJ2aWNlcy9zcnZjLWRldmljZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0E2QmlCO0FBRWpCLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFDbEMsdUVBQW1FO0FBV3RELFFBQUEsYUFBYSxHQUFHO0lBQzVCLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IsVUFBVSxFQUFFLElBQUk7UUFDaEIsWUFBWSxFQUFFLElBQUk7UUFDbEIsTUFBTSxFQUFFLElBQUk7UUFDWixTQUFTLEVBQUUsSUFBSTtRQUNmLFNBQVMsRUFBRSxJQUFJO0tBQ2Y7Q0FDRCxDQUFDO0FBb0VGLG1DQUFtQztBQUNuQyxxQkFBcUI7QUFDckIsbUJBQW1CO0FBQ25CLHlCQUF5QjtBQUN6QixhQUFhO0FBQ2IsbUJBQW1CO0FBQ25CLGNBQWM7QUFFZCx5QkFBeUI7QUFDekIsSUFBSSxPQUFPLEdBQUc7SUFDYixZQUFZLEVBQUUsMkJBQW1CLEVBQUUsV0FBVztJQUM5QyxpQkFBaUIsRUFBRSxnQ0FBd0I7SUFDM0MsZ0JBQWdCLEVBQUUsK0JBQXVCLEVBQUUsTUFBTTtJQUNqRCxVQUFVLEVBQUUsSUFBSSxFQUFFLElBQUk7SUFDdEIsZUFBZSxFQUFFLDZCQUFxQixFQUFFLElBQUk7SUFDNUMsSUFBSSxFQUFFLG1CQUFXLEVBQUUsT0FBTztJQUMxQixPQUFPLEVBQUU7UUFDUixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtTQUNSO0tBQ0Q7SUFDRCxZQUFZLEVBQUU7UUFDYixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtTQUNSO0tBQ0Q7SUFDRCxjQUFjLEVBQUU7UUFDZixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLHFCQUFxQixFQUFFLElBQUk7WUFDM0IsUUFBUSxFQUFFLElBQUk7WUFDZCxjQUFjLEVBQUUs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