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
    AccessPolicy: true, //{ud}
    //{d}
    ConnectionPolicy: true, //{ud}
    Dashboards: true, //{}
    InteractionLogs: true, //{}
    Item: true, //{cud}
    Actions: true,
    Transactions: true,
    Sessions: true,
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
                            orderBy: {
                                componentNumber: "asc",
                            }
                        },
                    },
                })
                    .then((device) => {
                    if (device)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: device }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
                orderBy: {
                    componentNumber: "asc",
                }
            },
        },
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: device.id, data: device }]);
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
                orderBy: {
                    componentNumber: "asc",
                }
            },
        },
    });
    if (!mongoTx) {
        devices.map((device) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: device.id, data: device }]);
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
            Device: query.where
        }
    });
    let device = await client.device.delete({
        where: query.where,
        include: {
            ...include,
            Components: {
                orderBy: {
                    componentNumber: "asc",
                }
            },
        },
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: device.id }]);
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
                orderBy: {
                    componentNumber: "asc",
                }
            },
        },
    });
    //! later need to change it to isDeleted functionality
    await client.transaction.deleteMany({
        where: {
            Device: query.where
        }
    });
    await client.device.deleteMany(query);
    if (!mongoTx) {
        devices.map((device) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: device.id }]);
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
                componentNumber: "asc"
            }
        };
    }
    else {
        query.include = {
            Components: {
                orderBy: {
                    componentNumber: "asc"
                }
            }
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
        let device = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!device[0]) {
            device = await client.device.findUnique({
                where: {
                    id: id,
                },
                include: {
                    ...include,
                    Components: {
                        orderBy: {
                            componentNumber: "asc",
                        }
                    },
                },
            });
            if (device) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: device }]);
            }
            return device;
        }
        else {
            if (device[0]?.itemId) {
                device[0].Item = await (0, index_1.srvcItemReadById)(device[0]?.itemId);
                delete device[0].Item.Device;
                delete device[0].Item.ItemConfiguration;
                delete device[0].Item.ItemType;
                delete device[0].Item.CommunicationPolicy;
                delete device[0].Item.Dashboard;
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
                let device = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!device[0]) {
                    device = await client.device.findUnique({
                        where: {
                            id: id,
                        },
                        include: {
                            ...include,
                            Components: {
                                orderBy: {
                                    componentNumber: "asc",
                                }
                            },
                        },
                    });
                    if (device) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: device }]);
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
                componentNumber: "asc"
            }
        };
    }
    else {
        query.include = {
            Components: {
                orderBy: {
                    componentNumber: "asc"
                }
            }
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
                componentNumber: "asc"
            }
        };
    }
    else {
        query.include = {
            Components: {
                orderBy: {
                    componentNumber: "asc"
                }
            }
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
                componentNumber: "asc"
            }
        };
    }
    else {
        query.include = {
            Components: {
                orderBy: {
                    componentNumber: "asc"
                }
            }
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
                orderBy: {
                    componentNumber: "asc",
                }
            },
        },
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: device.id, data: device }]);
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
                orderBy: {
                    componentNumber: "asc",
                }
            },
        },
    });
    if (!mongoTx) {
        devices.map((device) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: device.id, data: device }]);
            (0, index_1.srvcAccessPolicyCacheByObject)([device.AccessPolicy]);
            (0, index_1.srvcConnectionPolicyCacheByObject)([device.ConnectionPolicy]);
            (0, index_1.srvcItemCacheByObject)([device.Item]);
        });
    }
    return devices;
}
exports.srvcDeviceUpdateMany = srvcDeviceUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kZXZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWRldmljZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFZQSxtQ0FvQmlCO0FBRWpCLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFrRmxDLG1DQUFtQztBQUNuQyxxQkFBcUI7QUFDckIsbUJBQW1CO0FBQ25CLHlCQUF5QjtBQUN6QixhQUFhO0FBQ2IsbUJBQW1CO0FBQ25CLGNBQWM7QUFFZCx5QkFBeUI7QUFDekIsSUFBSSxPQUFPLEdBQUc7SUFDYixZQUFZLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDekIsS0FBSztJQUNOLGdCQUFnQixFQUFFLElBQUksRUFBRSxNQUFNO0lBQzlCLFVBQVUsRUFBRSxJQUFJLEVBQUUsSUFBSTtJQUN0QixlQUFlLEVBQUUsSUFBSSxFQUFFLElBQUk7SUFDM0IsSUFBSSxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ25CLE9BQU8sRUFBRSxJQUFJO0lBQ2IsWUFBWSxFQUFFLElBQUk7SUFDbEIsUUFBUSxFQUFFLElBQUk7Q0FDZCxDQUFDO0FBRUssS0FBSyxVQUFVLDRCQUE0QixDQUNqRCxZQUFnSDtJQUVoSCxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsWUFBWTtZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMscURBQXFELENBQUMsQ0FBQztRQUMxRixJQUFJLE9BQU8sR0FBRyxNQUFNLGtCQUFrQixDQUFDLEVBQUUsS0FBSyxFQUFFLEVBQUUsY0FBYyxFQUFFLFlBQVksQ0FBQyxFQUFFLEVBQUUsRUFBQyxDQUFDLENBQUM7UUFDdEYsSUFBSSxTQUFTLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBQ3pDLElBQUksbUJBQW1CLEdBQUcsTUFBTSxJQUFBLDhCQUFzQixFQUFDLEVBQUUsS0FBSyxFQUFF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