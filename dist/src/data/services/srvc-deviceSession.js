"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcDeviceSessionUpdateMany = exports.srvcDeviceSessionUpdate = exports.srvcDeviceSessionReadMany = exports.srvcDeviceSessionReadFirstorThrow = exports.srvcDeviceSessionReadFirst = exports.srvcDeviceSessionReadManyById = exports.srvcDeviceSessionReadById = exports.srvcDeviceSessionRead = exports.srvcDeviceSessionDeleteMany = exports.srvcDeviceSessionDelete = exports.srvcDeviceSessionCreateMany = exports.srvcDeviceSessionCreate = exports.srvcDeviceSessionCacheByObject = exports.deviceSessionInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.deviceSessionInclude = {
    select: {
        id: true,
        deviceSessionConfigId: true,
        deviceId: true,
        activeActionId: true,
    },
};
let include = {
    DeviceSessionConfig: index_1.deviceSessionConfigInclude,
    Device: index_1.deviceInclude,
    ActiveAction: index_1.actionInclude,
    Transactions: index_1.transactionInclude,
};
function srvcDeviceSessionCacheByObject(deviceSessions) {
    if (deviceSessions) {
        deviceSessions.map((e) => {
            if (e?.id) {
                prisma_1.mongo.deviceSession
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                })
                    .then((deviceSession) => {
                    if (deviceSession)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSession_" + deviceSession.id, data: deviceSession }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "deviceSession_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcDeviceSessionCacheByObject = srvcDeviceSessionCacheByObject;
/**
 * Creates an deviceSession and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceSessionCreateArgs} query - An object containing deviceSession and account data.
 * @returns {Promise<srvcDeviceSessionCreateType>} - A Promise that resolves to the created deviceSession.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcDeviceSessionCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let deviceSession = await client.deviceSession.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSession_" + deviceSession.id, data: deviceSession }]);
    (0, index_1.srvcDeviceSessionConfigCacheByObject)([deviceSession.DeviceSessionConfig]);
    (0, index_1.srvcDeviceCacheByObject)([deviceSession.Device]);
    (0, index_1.srvcActionCacheByObject)([deviceSession.ActiveAction]);
    return deviceSession;
}
exports.srvcDeviceSessionCreate = srvcDeviceSessionCreate;
/**
 * Creates an deviceSession and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceSessionCreateManyArgs} query - An object containing deviceSession and account data.
 * @returns {Promise<srvcDeviceSessionCreateManyType>} - A Promise that resolves to the created deviceSession.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcDeviceSessionCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.deviceSession.createMany(query);
    let where = query.data;
    let deviceSessions = await client.deviceSession.findMany({
        where: where,
        include: include,
    });
    for (let deviceSession of deviceSessions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSession_" + deviceSession.id, data: deviceSession }]);
        (0, index_1.srvcDeviceSessionConfigCacheByObject)([deviceSession.DeviceSessionConfig]);
        (0, index_1.srvcDeviceCacheByObject)([deviceSession.Device]);
        (0, index_1.srvcActionCacheByObject)([deviceSession.ActiveAction]);
    }
    return deviceSessions;
}
exports.srvcDeviceSessionCreateMany = srvcDeviceSessionCreateMany;
/**
 * Deletes an deviceSession, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceSessionDeleteArgs} query - An object containing information related to the deviceSession to be deleted.
 * @returns {Promise<srvcDeviceSessionDeleteType>} - A Promise that resolves to the deleted deviceSession if successful.
 * @throws {Error} - If the deviceSession or associated entities are not found or the operation is not valid.
 */
async function srvcDeviceSessionDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let deviceSession = await client.deviceSession.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "deviceSession_" + deviceSession.id }]);
    (0, index_1.srvcDeviceSessionConfigCacheByObject)([deviceSession.DeviceSessionConfig]);
    (0, index_1.srvcDeviceCacheByObject)([deviceSession.Device]);
    (0, index_1.srvcActionCacheByObject)([deviceSession.ActiveAction]);
    return deviceSession;
}
exports.srvcDeviceSessionDelete = srvcDeviceSessionDelete;
/**
 * Deletes an deviceSession, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceSessionDeleteManyArgs} query - An object containing information related to the deviceSession to be deleted.
 * @returns {Promise<srvcDeviceSessionDeleteManyType>} - A Promise that resolves to the deleted deviceSession if successful.
 * @throws {Error} - If the deviceSession or associated entities are not found or the operation is not valid.
 */
async function srvcDeviceSessionDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let deviceSessions = await client.deviceSession.findMany({
        where: query.where,
        include: include,
    });
    await client.deviceSession.deleteMany(query);
    for (let deviceSession of deviceSessions) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "deviceSession_" + deviceSession.id }]);
        (0, index_1.srvcDeviceSessionConfigCacheByObject)([deviceSession.DeviceSessionConfig]);
        (0, index_1.srvcDeviceCacheByObject)([deviceSession.Device]);
        (0, index_1.srvcActionCacheByObject)([deviceSession.ActiveAction]);
    }
    return deviceSessions;
}
exports.srvcDeviceSessionDeleteMany = srvcDeviceSessionDeleteMany;
/**
 * Finds and retrieves an deviceSession from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionFindUniqueArgs} query - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.deviceSession.findUnique(query);
}
exports.srvcDeviceSessionRead = srvcDeviceSessionRead;
/**
 * Finds and retrieves an deviceSession from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadByIdType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let deviceSession = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "deviceSession_" + id }]);
        if (!deviceSession[0]) {
            deviceSession = await client.deviceSession.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (deviceSession) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSession_" + id, data: deviceSession }]);
            }
            return deviceSession;
        }
        else {
            if (deviceSession[0]?.deviceSessionConfigId) {
                deviceSession[0].DeviceSessionConfig = (0, index_1.srvcDeviceSessionConfigReadById)(deviceSession[0]?.deviceSessionConfigId);
                delete deviceSession[0].DeviceSessionConfig.DeviceSession;
            }
            if (deviceSession[0]?.deviceId) {
                deviceSession[0].Device = (0, index_1.srvcDeviceReadById)(deviceSession[0]?.deviceId);
                delete deviceSession[0].Device.Item;
                delete deviceSession[0].Device.Components;
                delete deviceSession[0].Device.ConnectionPolicy;
                delete deviceSession[0].Device.AccessPolicy;
                delete deviceSession[0].Device.InteractionLogs;
                delete deviceSession[0].Device.Dashboards;
                delete deviceSession[0].Device.DeviceSessions;
            }
            if (deviceSession[0]?.activeActionId) {
                deviceSession[0].ActiveAction = (0, index_1.srvcActionReadById)(deviceSession[0]?.activeActionId);
                delete deviceSession[0].ActiveAction.Transactions;
                delete deviceSession[0].ActiveAction.Notifications;
                delete deviceSession[0].ActiveAction.DeviceSessions;
            }
            return deviceSession[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcDeviceSessionReadById = srvcDeviceSessionReadById;
/**
 * Finds and retrieves deviceSessions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadManyByIdType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let deviceSessions = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let deviceSession = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "deviceSession_" + id }]);
                if (!deviceSession[0]) {
                    deviceSession = await client.deviceSession.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (deviceSession) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSession_" + id, data: deviceSession }]);
                    }
                    deviceSessions.push(deviceSession);
                }
                else {
                    if (deviceSession[0]?.deviceSessionConfigId) {
                        deviceSession[0].DeviceSessionConfig = (0, index_1.srvcDeviceSessionConfigReadById)(deviceSession[0]?.deviceSessionConfigId);
                        delete deviceSession[0].DeviceSessionConfig.DeviceSession;
                    }
                    if (deviceSession[0]?.deviceId) {
                        deviceSession[0].Device = (0, index_1.srvcDeviceReadById)(deviceSession[0]?.deviceId);
                        delete deviceSession[0].Device.Item;
                        delete deviceSession[0].Device.Components;
                        delete deviceSession[0].Device.ConnectionPolicy;
                        delete deviceSession[0].Device.AccessPolicy;
                        delete deviceSession[0].Device.InteractionLogs;
                        delete deviceSession[0].Device.Dashboards;
                        delete deviceSession[0].Device.DeviceSessions;
                    }
                    if (deviceSession[0]?.activeActionId) {
                        deviceSession[0].ActiveAction = (0, index_1.srvcActionReadById)(deviceSession[0]?.activeActionId);
                        delete deviceSession[0].ActiveAction.Transactions;
                        delete deviceSession[0].ActiveAction.Notifications;
                        delete deviceSession[0].ActiveAction.DeviceSessions;
                    }
                    deviceSessions.push(deviceSession[0]);
                }
            }
            else {
                deviceSessions.push(null);
            }
        }));
        return deviceSessions;
    }
    else {
        return [null];
    }
}
exports.srvcDeviceSessionReadManyById = srvcDeviceSessionReadManyById;
/**
 * Finds and retrieves first deviceSession from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionFindFirstArgs} query - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadFirstType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.deviceSession.findFirst(query);
}
exports.srvcDeviceSessionReadFirst = srvcDeviceSessionReadFirst;
/**
 * Finds and retrieves first deviceSession from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.DeviceSessionFindFirstOrThrowArgs} query - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadFirstorThrowType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.deviceSession.findFirstOrThrow(query);
}
exports.srvcDeviceSessionReadFirstorThrow = srvcDeviceSessionReadFirstorThrow;
/**
 * Finds and retrieves deviceSessions from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionFindManyArgs} query - An object containing search criteria and options for deviceSession retrieval.
 * @returns {Promise<srvcDeviceSessionReadManyType>} - A Promise that resolves to an array of deviceSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.deviceSession.findMany(query);
}
exports.srvcDeviceSessionReadMany = srvcDeviceSessionReadMany;
/**
 * Updates a deviceSession in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceSessionUpdateArgs} query - An object containing information for updating the deviceSession.
 * @returns {Promise<srvcDeviceSessionUpdateType>} - A Promise that resolves to the updated deviceSession if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcDeviceSessionUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let deviceSession = await client.deviceSession.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSession_" + deviceSession.id, data: deviceSession }]);
    (0, index_1.srvcDeviceSessionConfigCacheByObject)([deviceSession.DeviceSessionConfig]);
    (0, index_1.srvcDeviceCacheByObject)([deviceSession.Device]);
    (0, index_1.srvcActionCacheByObject)([deviceSession.ActiveAction]);
    return deviceSession;
}
exports.srvcDeviceSessionUpdate = srvcDeviceSessionUpdate;
/**
 * Updates deviceSessions in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceSessionUpdateManyArgs} query - An object containing information for updating the deviceSession.
 * @returns {Promise<srvcDeviceSessionUpdateManyType>} - A Promise that resolves to the updated deviceSession if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcDeviceSessionUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.deviceSession.updateMany(query);
    let deviceSessions = await client.deviceSession.findMany({
        where: query.where,
        include: include,
    });
    for (let deviceSession of deviceSessions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSession_" + deviceSession.id, data: deviceSession }]);
        (0, index_1.srvcDeviceSessionConfigCacheByObject)([deviceSession.DeviceSessionConfig]);
        (0, index_1.srvcDeviceCacheByObject)([deviceSession.Device]);
        (0, index_1.srvcActionCacheByObject)([deviceSession.ActiveAction]);
    }
    return deviceSessions;
}
exports.srvcDeviceSessionUpdateMany = srvcDeviceSessionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kZXZpY2VTZXNzaW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1kZXZpY2VTZXNzaW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQWdCaUI7QUFDakIsa0RBQXNEO0FBQ3RELHNDQUFrQztBQVVyQixRQUFBLG9CQUFvQixHQUFHO0lBQ25DLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IscUJBQXFCLEVBQUUsSUFBSTtRQUMzQixRQUFRLEVBQUUsSUFBSTtRQUNkLGNBQWMsRUFBRSxJQUFJO0tBQ3BCO0NBQ0QsQ0FBQztBQTZDRixJQUFJLE9BQU8sR0FBRztJQUNiLG1CQUFtQixFQUFFLGtDQUEwQjtJQUMvQyxNQUFNLEVBQUUscUJBQWE7SUFDckIsWUFBWSxFQUFFLHFCQUFhO0lBQzNCLFlBQVksRUFBRSwwQkFBa0I7Q0FDaEMsQ0FBQztBQUVGLFNBQWdCLDhCQUE4QixDQUFDLGNBQXFCO0lBQ25FLElBQUksY0FBYyxFQUFFLENBQUM7UUFDcEIsY0FBYyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzdCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxhQUFhO3FCQUNqQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtpQkFDRCxDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGFBQWEsRUFBRSxFQUFFO29CQUN2QixJQUFJLGFBQWE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGdCQUFnQixHQUFHLGFBQWEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGFBQWEsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzVHLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FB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