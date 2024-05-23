"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcUserDefinedDeviceUpdateMany = exports.srvcUserDefinedDeviceUpdate = exports.srvcUserDefinedDeviceReadMany = exports.srvcUserDefinedDeviceReadFirstorThrow = exports.srvcUserDefinedDeviceReadFirst = exports.srvcUserDefinedDeviceReadManyById = exports.srvcUserDefinedDeviceReadById = exports.srvcUserDefinedDeviceRead = exports.srvcUserDefinedDeviceDeleteMany = exports.srvcUserDefinedDeviceDelete = exports.srvcUserDefinedDeviceCreateMany = exports.srvcUserDefinedDeviceCreate = exports.srvcUserDefinedDeviceCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//userDefinedDevice will have accurate data of
// Notifications:
let include = {
    Device: {
        select: {
            id: true,
            deviceName: true,
            serialNumber: true,
            itemId: true,
            organizationId: true,
            projectId: true,
        },
    }, //{cud}
};
function srvcUserDefinedDeviceCacheByObject(userDefinedDevices) {
    if (userDefinedDevices) {
        userDefinedDevices.map((e) => {
            if (e?.id) {
                prisma_1.mongo.userDefinedDevice
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((userDefinedDevice) => {
                    if (userDefinedDevice)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "userDefinedDevice_" + e.id, data: userDefinedDevice }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "userDefinedDevice_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcUserDefinedDeviceCacheByObject = srvcUserDefinedDeviceCacheByObject;
/**
 * Creates an userDefinedDevice and an associated account in a database.
 *
 * @param {mongoPrisma.UserDefinedDeviceCreateArgs} query - An object containing userDefinedDevice and account data.
 * @returns {Promise<srvcUserDefinedDeviceCreateType>} - A Promise that resolves to the created userDefinedDevice.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcUserDefinedDeviceCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let userDefinedDevice = await client.userDefinedDevice.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "userDefinedDevice_" + userDefinedDevice.id, data: userDefinedDevice }]);
        (0, index_1.srvcDeviceCacheByObject)([userDefinedDevice.Device]);
    }
    return userDefinedDevice;
}
exports.srvcUserDefinedDeviceCreate = srvcUserDefinedDeviceCreate;
/**
 * Creates an userDefinedDevice and an associated account in a database.
 *
 * @param {mongoPrisma.UserDefinedDeviceCreateManyArgs} query - An object containing userDefinedDevice and account data.
 * @returns {Promise<srvcUserDefinedDeviceCreateManyType>} - A Promise that resolves to the created userDefinedDevice.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcUserDefinedDeviceCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.userDefinedDevice.createMany(query);
    let where = query.data;
    let userDefinedDevices = await client.userDefinedDevice.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        userDefinedDevices.map((userDefinedDevice) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "userDefinedDevice_" + userDefinedDevice.id, data: userDefinedDevice }]);
            (0, index_1.srvcDeviceCacheByObject)([userDefinedDevice.Device]);
        });
    }
    return userDefinedDevices;
}
exports.srvcUserDefinedDeviceCreateMany = srvcUserDefinedDeviceCreateMany;
/**
 * Deletes an userDefinedDevice, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.UserDefinedDeviceDeleteArgs} query - An object containing information related to the userDefinedDevice to be deleted.
 * @returns {Promise<srvcUserDefinedDeviceDeleteType>} - A Promise that resolves to the deleted userDefinedDevice if successful.
 * @throws {Error} - If the userDefinedDevice or associated entities are not found or the operation is not valid.
 */
async function srvcUserDefinedDeviceDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let userDefinedDevice = await client.userDefinedDevice.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "userDefinedDevice_" + userDefinedDevice.id }]);
        (0, index_1.srvcDeviceCacheByObject)([userDefinedDevice.Device]);
    }
    return userDefinedDevice;
}
exports.srvcUserDefinedDeviceDelete = srvcUserDefinedDeviceDelete;
/**
 * Deletes an userDefinedDevice, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.UserDefinedDeviceDeleteManyArgs} query - An object containing information related to the userDefinedDevice to be deleted.
 * @returns {Promise<srvcUserDefinedDeviceDeleteManyType>} - A Promise that resolves to the deleted userDefinedDevice if successful.
 * @throws {Error} - If the userDefinedDevice or associated entities are not found or the operation is not valid.
 */
async function srvcUserDefinedDeviceDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let userDefinedDevices = await client.userDefinedDevice.findMany({
        where: query.where,
        include: include,
    });
    await client.userDefinedDevice.deleteMany(query);
    if (!mongoTx) {
        userDefinedDevices.map((userDefinedDevice) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "userDefinedDevice_" + userDefinedDevice.id }]);
            (0, index_1.srvcDeviceCacheByObject)([userDefinedDevice.Device]);
        });
    }
    return userDefinedDevices;
}
exports.srvcUserDefinedDeviceDeleteMany = srvcUserDefinedDeviceDeleteMany;
/**
 * Finds and retrieves an userDefinedDevice from a database based on specified criteria.
 *
 * @param {mongoPrisma.UserDefinedDeviceFindUniqueArgs} query - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserDefinedDeviceRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.userDefinedDevice.findUnique(query);
}
exports.srvcUserDefinedDeviceRead = srvcUserDefinedDeviceRead;
/**
 * Finds and retrieves an userDefinedDevice from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadByIdType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserDefinedDeviceReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let userDefinedDevice = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "userDefinedDevice_" + id }]);
        if (!userDefinedDevice[0]) {
            userDefinedDevice = await client.userDefinedDevice.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (userDefinedDevice) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "userDefinedDevice_" + id, data: userDefinedDevice }]);
            }
            return userDefinedDevice;
        }
        else {
            return userDefinedDevice[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcUserDefinedDeviceReadById = srvcUserDefinedDeviceReadById;
/**
 * Finds and retrieves userDefinedDevices from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadManyByIdType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserDefinedDeviceReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let userDefinedDevices = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let userDefinedDevice = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "userDefinedDevice_" + id }]);
                if (!userDefinedDevice[0]) {
                    userDefinedDevice = await client.userDefinedDevice.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (userDefinedDevice) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "userDefinedDevice_" + id, data: userDefinedDevice }]);
                    }
                    userDefinedDevices.push(userDefinedDevice);
                }
                else {
                    userDefinedDevices.push(userDefinedDevice[0]);
                }
            }
            else {
                userDefinedDevices.push(null);
            }
        }));
        return userDefinedDevices;
    }
    else {
        return [null];
    }
}
exports.srvcUserDefinedDeviceReadManyById = srvcUserDefinedDeviceReadManyById;
/**
 * Finds and retrieves first userDefinedDevice from a database based on specified criteria.
 *
 * @param {mongoPrisma.UserDefinedDeviceFindFirstArgs} query - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadFirstType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserDefinedDeviceReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.userDefinedDevice.findFirst(query);
}
exports.srvcUserDefinedDeviceReadFirst = srvcUserDefinedDeviceReadFirst;
/**
 * Finds and retrieves first userDefinedDevice from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.UserDefinedDeviceFindFirstOrThrowArgs} query - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadFirstorThrowType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserDefinedDeviceReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.userDefinedDevice.findFirstOrThrow(query);
}
exports.srvcUserDefinedDeviceReadFirstorThrow = srvcUserDefinedDeviceReadFirstorThrow;
/**
 * Finds and retrieves userDefinedDevices from a database based on specified criteria.
 *
 * @param {mongoPrisma.UserDefinedDeviceFindManyArgs} query - An object containing search criteria and options for userDefinedDevice retrieval.
 * @returns {Promise<srvcUserDefinedDeviceReadManyType>} - A Promise that resolves to an array of userDefinedDevices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserDefinedDeviceReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.userDefinedDevice.findMany(query);
}
exports.srvcUserDefinedDeviceReadMany = srvcUserDefinedDeviceReadMany;
/**
 * Updates a userDefinedDevice in a database based on the provided data.
 *
 * @param {mongoPrisma.UserDefinedDeviceUpdateArgs} query - An object containing information for updating the userDefinedDevice.
 * @returns {Promise<srvcUserDefinedDeviceUpdateType>} - A Promise that resolves to the updated userDefinedDevice if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcUserDefinedDeviceUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let userDefinedDevice = await client.userDefinedDevice.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "userDefinedDevice_" + userDefinedDevice.id, data: userDefinedDevice }]);
        (0, index_1.srvcDeviceCacheByObject)([userDefinedDevice.Device]);
    }
    return userDefinedDevice;
}
exports.srvcUserDefinedDeviceUpdate = srvcUserDefinedDeviceUpdate;
/**
 * Updates userDefinedDevices in a database based on the provided data.
 *
 * @param {mongoPrisma.UserDefinedDeviceUpdateManyArgs} query - An object containing information for updating the userDefinedDevice.
 * @returns {Promise<srvcUserDefinedDeviceUpdateManyType>} - A Promise that resolves to the updated userDefinedDevice if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcUserDefinedDeviceUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.userDefinedDevice.updateMany(query);
    let userDefinedDevices = await client.userDefinedDevice.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        userDefinedDevices.map((userDefinedDevice) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "userDefinedDevice_" + userDefinedDevice.id, data: userDefinedDevice }]);
            (0, index_1.srvcDeviceCacheByObject)([userDefinedDevice.Device]);
        });
    }
    return userDefinedDevices;
}
exports.srvcUserDefinedDeviceUpdateMany = srvcUserDefinedDeviceUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy11c2VyRGVmaW5lZERldmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtdXNlckRlZmluZWREZXZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBQTBGO0FBRTFGLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUF5QmxDLDhDQUE4QztBQUM5QyxpQkFBaUI7QUFFakIsSUFBSSxPQUFPLEdBQUc7SUFDYixNQUFNLEVBQUU7UUFDUCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLFlBQVksRUFBRSxJQUFJO1lBQ2xCLE1BQU0sRUFBRSxJQUFJO1lBQ1osY0FBYyxFQUFFLElBQUk7WUFDcEIsU0FBUyxFQUFFLElBQUk7U0FDZjtLQUNELEVBQUUsT0FBTztDQUNWLENBQUM7QUFFRixTQUFnQixrQ0FBa0MsQ0FBQyxrQkFBeUI7SUFDM0UsSUFBSSxrQkFBa0IsRUFBRSxDQUFDO1FBQ3hCLGtCQUFrQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ2pDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxpQkFBaUI7cUJBQ3JCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGlCQUFpQixFQUFFLEVBQUU7b0JBQzNCLElBQUksaUJBQWlCO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxvQkFBb0IsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxpQkFBaUIsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzVHLElBQUEsMEJBQWUsRUFBQyxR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