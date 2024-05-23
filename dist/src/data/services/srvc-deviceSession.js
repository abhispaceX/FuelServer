"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcDeviceSessionUpdateMany = exports.srvcDeviceSessionUpdate = exports.srvcDeviceSessionReadMany = exports.srvcDeviceSessionReadFirstorThrow = exports.srvcDeviceSessionReadFirst = exports.srvcDeviceSessionReadManyById = exports.srvcDeviceSessionReadById = exports.srvcDeviceSessionRead = exports.srvcDeviceSessionDeleteMany = exports.srvcDeviceSessionDelete = exports.srvcDeviceSessionCreateMany = exports.srvcDeviceSessionCreate = exports.srvcDeviceSessionCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    DeviceSessionConfig: {
        select: {
            id: true,
        },
    },
    Device: {
        select: {
            id: true,
            deviceName: true,
            serialNumber: true,
            itemId: true,
            organizationId: true,
            projectId: true,
        },
    },
    ActiveAction: {
        select: {
            id: true,
        },
    },
    Transactions: {
        select: {
            id: true,
        },
    },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kZXZpY2VTZXNzaW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1kZXZpY2VTZXNzaW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQVlpQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBNkNsQyxJQUFJLE9BQU8sR0FBRztJQUNiLG1CQUFtQixFQUFFO1FBQ3BCLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1NBQ1I7S0FDRDtJQUNELE1BQU0sRUFBRTtRQUNQLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsVUFBVSxFQUFFLElBQUk7WUFDaEIsWUFBWSxFQUFFLElBQUk7WUFDbEIsTUFBTSxFQUFFLElBQUk7WUFDWixjQUFjLEVBQUUsSUFBSTtZQUNwQixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0Q7SUFDRCxZQUFZLEVBQUU7UUFDYixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtTQUNSO0tBQ0Q7SUFDRCxZQUFZLEVBQUU7UUFDYixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtTQUNSO0tBQ0Q7Q0FDRCxDQUFDO0FBRUYsU0FBZ0IsOEJBQThCLENBQUMsY0FBcUI7SUFDbkUsSUFBSSxjQUFjLEVBQUUsQ0FBQztRQUNwQixjQUFjLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDN0IsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLGFBQWE7cUJBQ2pCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO2lCQUNELENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsYUFBYSxFQUFFLEVBQUU7b0JBQ3ZCLElBQUksYUFBYTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZ0JBQWdCLEdBQUcsYUFBYSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsYUFBYSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDNUcsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGdCQUFnQixHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ3BFLENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFqQkQsd0VBaUJDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUFDLEtBQTBDLEVBQUUsT0FBZ0M7SUFDekgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLGFBQWEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsTUFBTSxDQUFDO1FBQ3JELElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZ0JBQWdCLEdBQUcsYUFBYSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsYUFBYSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQzlGLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxhQUFhLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO0lBQzFFLElBQUEsK0JBQXVCLEVBQUMsQ0FBQyxhQUFhLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQztJQUNoRCxJQUFBLCtCQUF1QixFQUFDLENBQUMsYUFBYSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUM7SUFDdEQsT0FBTyxhQUFhLENBQUM7QUFDdEIsQ0FBQztBQVhELDBEQVdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDJCQUEyQixDQUNoRCxLQUE4QyxFQUM5QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE1BQU0sTUFBTSxDQUFDLGFBQWEsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDN0MsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFDLElBQUksQ0FBQztJQUM1QixJQUFJLGNBQWMsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsUUFBUSxDQUFDO1FBQ3hELEtBQUssRUFBRSxLQUFLO1FBQ1osT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLGFBQWEsSUFBSSxjQUFjLEVBQUUsQ0FBQztRQUMxQyxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZ0JBQWdCLEdBQUcsYUFBYSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsYUFBYSxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQzlGLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxhQUFhLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO1FBQzFFLElBQUEsK0JBQXVCLEVBQUMsQ0FBQyxhQUFhLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQztRQUNoRCxJQUFBLCtCQUF1QixFQUFDLENBQUMsYUFBYSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUM7SUFDdkQsQ0FBQztJQUNELE9BQU8sY0FBYyxDQUFDO0FBQ3ZCLENBQUM7QUFsQkQsa0VBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUFDLEtBQTBDLEVBQUUsT0FBZ0M7SUFDekgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLGFBQWEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsTUFBTSxDQUFDO1FBQ3JELEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZ0JBQWdCLEdBQUcsYUFBYSxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUMxRSxJQUFBLDRDQUFvQyxFQUFDLENBQUMsYUFBYSxDQUFDLG1CQUFtQixDQUFDLENBQUMsQ0FBQztJQUMxRSxJQUFBLCtCQUF1QixFQUFDLENBQUMsYUFBYSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUM7SUFDaEQsSUFBQSwrQkFBdUIsRUFBQyxDQUFDLGFBQWEsQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDO0lBQ3RELE9BQU8sYUFBYSxDQUFDO0FBQ3RCLENBQUM7QUFYRCwwREFXQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwyQkFBMkIsQ0FDaEQsS0FBOEMsRUFDOUMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLGNBQWMsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsUUFBUSxDQUFDO1FBQ3hELEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQzdDLEtBQUssSUFBSSxhQUFhLElBQUksY0FBYyxFQUFFLENBQUM7UUFDMUMsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGdCQUFnQixHQUFHLGFBQWEsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDMUUsSUFBQSw0Q0FBb0MsRUFBQyxDQUFDLGFBQWEsQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLENBQUM7UUFDMUUsSUFBQSwrQkFBdUIsRUFBQyxDQUFDLGFBQWEsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDO1FBQ2hELElBQUEsK0JBQXVCLEVBQUMsQ0FBQyxhQUFhLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQztJQUN2RCxDQUFDO0lBQ0QsT0FBTyxjQUFjLENBQUM7QUFDdkIsQ0FBQztBQWpCRCxrRUFpQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUMsS0FBOEMsRUFBRSxPQUFnQztJQUMzSCxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE9BQU8sTUFBTSxNQUFNLENBQUMsYUFBYSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNyRCxDQUFDO0FBSEQsc0RBR0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUseUJBQXlCLENBQUMsRUFBVSxFQUFFLE9BQWdDO0lBQzNGLElBQUksRUFBRSxFQUFFLENBQUM7UUFDUixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO1FBQ3ZDLElBQUksYUFBYSxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGdCQUFnQixHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUN6RixJQUFJLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDdkIsYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGFBQWEsQ0FBQyxVQUFVLENBQUM7Z0JBQ3JELEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsRUFBRTtpQkFDTjtnQkFDRCxPQUFPLEVBQUUsT0FBTzthQUNoQixDQUFDLENBQUM7WUFDSCxJQUFJLGFBQWEsRUFBRSxDQUFDO2dCQUNuQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZ0JBQWdCLEdBQUcsRUFBRSxFQUFFLElBQUksRUFBRSxhQUFhLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDakYsQ0FBQztZQUNELE9BQU8sYUFBYSxDQUFDO1FBQ3RCLENBQUM7YUFBTSxDQUFDO1lBQ1AsSUFBSSxhQUFhLENBQUMsQ0FBQyxDQUFDLEVBQUUscUJBQXFCLEVBQUUsQ0FBQztnQkFDN0MsYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixHQUFHLElBQUEsdUNBQStCLEVBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQyxFQUFFLHFCQUFxQixDQUFDLENBQUM7Z0JBQ2hILE9BQU8sYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLGFBQWEsQ0FBQztZQUMzRCxDQUFDO1lBQ0QsSUFBSSxhQUFhLENBQUMsQ0FBQyxDQUFDLEVBQUUsUUFBUSxFQUFFLENBQUM7Z0JBQ2hDLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxNQUFNLEdBQUcsSUFBQSwwQkFBa0IsRUFBQyxhQUFhLENBQUMsQ0FBQyxDQUFDLEVBQUUsUUFBUSxDQUFDLENBQUM7Z0JBQ3pFLE9BQU8sYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUM7Z0JBQ3BDLE9BQU8sYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxVQUFVLENBQUM7Z0JBQzFDLE9BQU8sYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQztnQkFDaEQsT0FBTyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLFlBQVksQ0FBQztnQkFDNUMsT0FBTyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLGVBQWUsQ0FBQztnQkFDL0MsT0FBTyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLFVBQVUsQ0FBQztnQkFDMUMsT0FBTyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLGNBQWMsQ0FBQztZQUMvQyxDQUFDO1lBQ0QsSUFBSSxhQUFhLENBQUMsQ0FBQyxDQUFDLEVBQUUsY0FBYyxFQUFFLENBQUM7Z0JBQ3RDLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxZQUFZLEdBQUcsSUFBQSwwQkFBa0IsRUFBQyxhQUFhLENBQUMsQ0FBQyxDQUFDLEVBQUUsY0FBYyxDQUFDLENBQUM7Z0JBQ3JGLE9BQU8sYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxZQUFZLENBQUM7Z0JBQ2xELE9BQU8sYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxhQUFhLENBQUM7Z0JBQ25ELE9BQU8sYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxjQUFjLENBQUM7WUFDckQsQ0FBQztZQUNELE9BQU8sYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ3pCLENBQUM7SUFDRixDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU8sSUFBSSxDQUFDO0lBQ2IsQ0FBQztBQUNGLENBQUM7QUF6Q0QsOERBeUNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDZCQUE2QixDQUFDLEdBQWEsRUFBRSxPQUFnQztJQUNsRyxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1FBQzNCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7UUFDdkMsSUFBSSxjQUFjLEdBQVEsRUFBRSxDQUFDO1FBQzdCLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FDaEIsR0FBRyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUU7WUFDcEIsSUFBSSxFQUFFLEVBQUUsQ0FBQztnQkFDUixJQUFJLGFBQWEsR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxnQkFBZ0IsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ3pGLElBQUksQ0FBQyxhQUFhLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDdkIsYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGFBQWEsQ0FBQyxVQUFVLENBQUM7d0JBQ3JELEtBQUssRUFBRTs0QkFDTixFQUFFLEVBQUUsRUFBRTt5QkFDTjt3QkFDRCxPQUFPLEVBQUUsT0FBTztxQkFDaEIsQ0FBQyxDQUFDO29CQUNILElBQUksYUFBYSxFQUFFLENBQUM7d0JBQ25CLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxnQkFBZ0IsR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLGFBQWEsRUFBRSxDQUFDLENBQUMsQ0FBQztvQkFDakYsQ0FBQztvQkFDRCxjQUFjLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxDQUFDO2dCQUNwQyxDQUFDO3FCQUFNLENBQUM7b0JBQ1AsSUFBSSxhQUFhLENBQUMsQ0FBQyxDQUFDLEVBQUUscUJBQXFCLEVBQUUsQ0FBQzt3QkFDN0MsYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixHQUFHLElBQUEsdUNBQStCLEVBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQyxFQUFFLHFCQUFxQixDQUFDLENBQUM7d0JBQ2hILE9BQU8sYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLGFBQWEsQ0FBQztvQkFDM0QsQ0FBQztvQkFDRCxJQUFJLGFBQWEsQ0FBQyxDQUFDLENBQUMsRUFBRSxRQUFRLEVBQUUsQ0FBQzt3QkFDaEMsYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLE1BQU0sR0FBRyxJQUFBLDBCQUFrQixFQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUMsRUFBRSxRQUFRLENBQUMsQ0FBQzt3QkFDekUsT0FBTyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQzt3QkFDcEMsT0FBTyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLFVBQVUsQ0FBQzt3QkFDMUMsT0FBTyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLGdCQUFnQixDQUFDO3dCQUNoRCxPQUFPLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsWUFBWSxDQUFDO3dCQUM1QyxPQUFPLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsZUFBZSxDQUFDO3dCQUMvQyxPQUFPLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsVUFBVSxDQUFDO3dCQUMxQyxPQUFPLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsY0FBYyxDQUFDO29CQUMvQyxDQUFDO29CQUNELElBQUksYUFBYSxDQUFDLENBQUMsQ0FBQyxFQUFFLGNBQWMsRUFBRSxDQUFDO3dCQUN0QyxhQUFhLENBQUMsQ0FBQyxDQUFDLENBQUMsWUFBWSxHQUFHLElBQUEsMEJBQWtCLEVBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQyxFQUFFLGNBQWMsQ0FBQyxDQUFDO3dCQUNyRixPQUFPLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUMsWUFBWSxDQUFDO3dCQUNsRCxPQUFPLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUMsYUFBYSxDQUFDO3dCQUNuRCxPQUFPLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUMsY0FBYyxDQUFDO29CQUNyRCxDQUFDO29CQUNELGNBQWMsQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQ3ZDLENBQUM7WUFDRixDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsY0FBYyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUMzQixDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQ0YsQ0FBQztRQUNGLE9BQU8sY0FBYyxDQUFDO0lBQ3ZCLENBQUM7U0FBTSxDQUFDO1FBQ1AsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ2YsQ0FBQztBQUNGLENBQUM7QUFuREQsc0VBbURDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDBCQUEwQixDQUMvQyxLQUE2QyxFQUM3QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE9BQU8sTUFBTSxNQUFNLENBQUMsYUFBYSxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNwRCxDQUFDO0FBTkQsZ0VBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUNBQWlDLENBQ3RELEtBQW9ELEVBQ3BELE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsZ0JBQWdCLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDM0QsQ0FBQztBQU5ELDhFQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHlCQUF5QixDQUM5QyxLQUE0QyxFQUM1QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE9BQU8sTUFBTSxNQUFNLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNuRCxDQUFDO0FBTkQsOERBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQUMsS0FBMEMsRUFBRSxPQUFnQztJQUN6SCxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGFBQWEsQ0FBQyxNQUFNLENBQUM7UUFDckQsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZ0JBQWdCLEdBQUcsYUFBYSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsYUFBYSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQzlGLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxhQUFhLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO0lBQzFFLElBQUEsK0JBQXVCLEVBQUMsQ0FBQyxhQUFhLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQztJQUNoRCxJQUFBLCtCQUF1QixFQUFDLENBQUMsYUFBYSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUM7SUFDdEQsT0FBTyxhQUFhLENBQUM7QUFDdEIsQ0FBQztBQVpELDBEQVlDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDJCQUEyQixDQUNoRCxLQUE4QyxFQUM5QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE1BQU0sTUFBTSxDQUFDLGFBQWEsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDN0MsSUFBSSxjQUFjLEdBQUcsTUFBTSxNQUFNLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQztRQUN4RCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLGFBQWEsSUFBSSxjQUFjLEVBQUUsQ0FBQztRQUMxQyxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZ0JBQWdCLEdBQUcsYUFBYSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsYUFBYSxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQzlGLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxhQUFhLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO1FBQzFFLElBQUEsK0JBQXVCLEVBQUMsQ0FBQyxhQUFhLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQztRQUNoRCxJQUFBLCtCQUF1QixFQUFDLENBQUMsYUFBYSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUM7SUFDdkQsQ0FBQztJQUNELE9BQU8sY0FBYyxDQUFDO0FBQ3ZCLENBQUM7QUFqQkQsa0VBaUJDIn0=