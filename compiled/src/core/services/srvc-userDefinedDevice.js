"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcUserDefinedDeviceUpdateMany = exports.srvcUserDefinedDeviceUpdate = exports.srvcUserDefinedDeviceReadMany = exports.srvcUserDefinedDeviceReadFirstorThrow = exports.srvcUserDefinedDeviceReadFirst = exports.srvcUserDefinedDeviceReadManyById = exports.srvcUserDefinedDeviceReadById = exports.srvcUserDefinedDeviceRead = exports.srvcUserDefinedDeviceDeleteMany = exports.srvcUserDefinedDeviceDelete = exports.srvcUserDefinedDeviceCreateMany = exports.srvcUserDefinedDeviceCreate = exports.srvcUserDefinedDeviceCacheByObject = exports.userDefinedDeviceInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.userDefinedDeviceInclude = {
    select: {
        id: true,
        name: true,
        deviceId: true,
    },
};
//userDefinedDevice will have accurate data of
// Notifications:
let include = {
    Device: index_1.deviceInclude, //{cud}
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy11c2VyRGVmaW5lZERldmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL3NlcnZpY2VzL3NydmMtdXNlckRlZmluZWREZXZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBQXlHO0FBRXpHLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFRckIsUUFBQSx3QkFBd0IsR0FBRztJQUN2QyxNQUFNLEVBQUU7UUFDUCxFQUFFLEVBQUUsSUFBSTtRQUNSLElBQUksRUFBRSxJQUFJO1FBQ1YsUUFBUSxFQUFFLElBQUk7S0FDZDtDQUNELENBQUM7QUFtQkYsOENBQThDO0FBQzlDLGlCQUFpQjtBQUVqQixJQUFJLE9BQU8sR0FBRztJQUNiLE1BQU0sRUFBRSxxQkFBYSxFQUFFLE9BQU87Q0FDOUIsQ0FBQztBQUVGLFNBQWdCLGtDQUFrQyxDQUFDLGtCQUF5QjtJQUMzRSxJQUFJLGtCQUFrQixFQUFFLENBQUM7UUFDeEIsa0JBQWtCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDakMsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLGlCQUFpQjtxQkFDckIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsaUJBQWlCLEVBQUUsRUFBRTtvQkFDM0IsSUFBSSxpQkFBaUI7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLG9CQUFvQixHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGlCQUFpQixFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDNUcsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFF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