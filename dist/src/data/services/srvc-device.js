"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcDeviceUpdateMany = exports.srvcDeviceUpdate = exports.srvcDeviceReadMany = exports.srvcDeviceReadFirstorThrow = exports.srvcDeviceReadFirst = exports.srvcDeviceReadManyById = exports.srvcDeviceReadById = exports.srvcDeviceRead = exports.srvcDeviceDeleteMany = exports.srvcDeviceDelete = exports.srvcDeviceCreateMany = exports.srvcDeviceCreate = exports.srvcDeviceCacheByObject = exports.srvcDeviceCache = exports.srvcDeviceUpdateProject = exports.srvcDeviceUpdateOrganization = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//device will have accurate data of
// AccessPolicy: true
// Components: true
// ConnectionPolicy: true
// Dashboard:
// InteractionLogs:
// Item: false
//removed interactionLogs
let include = {
    AccessPolicy: {
        select: {
            id: true,
            name: true,
            deviceId: true,
        },
    }, //{ud}//{d}
    UserDefinedDevice: {
        select: {
            id: true,
            name: true,
            deviceId: true,
        },
    },
    ConnectionPolicy: {
        select: {
            id: true,
            connectionString: true,
            connectionType: true,
            communicationType: true,
            deviceId: true,
        },
    }, //{ud}
    Dashboards: true, //{}
    InteractionLogs: {
        select: {
            id: true,
            deviceId: true,
        },
    }, //{}
    Item: {
        select: {
            id: true,
            name: true,
            communicationPolicyId: true,
            isSecure: true,
            vendorId: true,
            organizationId: true,
            gatewayId: true,
        },
    }, //{cud}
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
async function srvcDeviceUpdateOrganization(organization) {
    try {
        if (!organization)
            throw new Error("Invalid Organization, Could not update Organization");
        let devices = await srvcDeviceReadMany({ where: { organizationId: organization.id } });
        let deviceIds = devices.map((e) => e.id);
        let updatedOrganization = await (0, index_1.srvcOrganizationUpdate)({ where: { id: organization.id }, data: { DeviceIds: { set: deviceIds } } });
        return updatedOrganization;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcDeviceUpdateOrganization = srvcDeviceUpdateOrganization;
async function srvcDeviceUpdateProject(projectId) {
    try {
        let project = await (0, index_1.srvcProjectReadById)(projectId);
        if (!project)
            throw new Error("Invalid ProjectId, Could not update Project");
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
    else {
        query.include = {
            Components: {
                orderBy: {
                    componentNumber: "asc",
                },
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
    else {
        query.include = {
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
    else {
        query.include = {
            Components: {
                orderBy: {
                    componentNumber: "asc",
                },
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
    else {
        query.include = {
            Components: {
                orderBy: {
                    componentNumber: "asc",
                },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kZXZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWRldmljZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0EwQmlCO0FBRWpCLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFrR2xDLG1DQUFtQztBQUNuQyxxQkFBcUI7QUFDckIsbUJBQW1CO0FBQ25CLHlCQUF5QjtBQUN6QixhQUFhO0FBQ2IsbUJBQW1CO0FBQ25CLGNBQWM7QUFFZCx5QkFBeUI7QUFDekIsSUFBSSxPQUFPLEdBQUc7SUFDYixZQUFZLEVBQUU7UUFDYixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsUUFBUSxFQUFFLElBQUk7U0FDZDtLQUNELEVBQUUsV0FBVztJQUNkLGlCQUFpQixFQUFFO1FBQ2xCLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0Q7SUFDRCxnQkFBZ0IsRUFBRTtRQUNqQixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLGdCQUFnQixFQUFFLElBQUk7WUFDdEIsY0FBYyxFQUFFLElBQUk7WUFDcEIsaUJBQWlCLEVBQUUsSUFBSTtZQUN2QixRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0QsRUFBRSxNQUFNO0lBQ1QsVUFBVSxFQUFFLElBQUksRUFBRSxJQUFJO0lBQ3RCLGVBQWUsRUFBRTtRQUNoQixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFFBQVEsRUFBRSxJQUFJO1NBQ2Q7S0FDRCxFQUFFLElBQUk7SUFDUCxJQUFJLEVBQUU7UUFDTCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YscUJBQXFCLEVBQUUsSUFBSTtZQUMzQixRQUFRLEVBQUUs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