"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSessionUpdateMany = exports.srvcSessionUpdate = exports.srvcSessionReadMany = exports.srvcSessionReadFirstorThrow = exports.srvcSessionReadFirst = exports.srvcSessionReadManyById = exports.srvcSessionReadById = exports.srvcSessionRead = exports.srvcSessionDeleteMany = exports.srvcSessionDelete = exports.srvcSessionCreateMany = exports.srvcSessionCreate = exports.srvcSessionCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const srvc_sessionConfig_1 = require("./srvc-sessionConfig");
let include = {
    SessionConfig: true,
    Device: true,
    ActiveAction: true,
    Transactions: true,
};
function srvcSessionCacheByObject(sessions) {
    if (sessions) {
        sessions.map((e) => {
            if (e?.id) {
                prisma_1.mongo.session
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                })
                    .then((session) => {
                    if (session)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: session.id, data: session }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcSessionCacheByObject = srvcSessionCacheByObject;
/**
 * Creates an session and an associated account in a database.
 *
 * @param {mongoPrisma.SessionCreateArgs} query - An object containing session and account data.
 * @returns {Promise<srvcSessionCreateType>} - A Promise that resolves to the created session.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSessionCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let session = await client.session.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: session.id, data: session }]);
    (0, srvc_sessionConfig_1.srvcSessionConfigCacheByObject)([session.SessionConfig]);
    (0, index_1.srvcDeviceCacheByObject)([session.Device]);
    (0, index_1.srvcActionCacheByObject)([session.ActiveAction]);
    return session;
}
exports.srvcSessionCreate = srvcSessionCreate;
/**
 * Creates an session and an associated account in a database.
 *
 * @param {mongoPrisma.SessionCreateManyArgs} query - An object containing session and account data.
 * @returns {Promise<srvcSessionCreateManyType>} - A Promise that resolves to the created session.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSessionCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.session.createMany(query);
    let where = query.data;
    let sessions = await client.session.findMany({
        where: where,
        include: include,
    });
    for (let session of sessions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: session.id, data: session }]);
        (0, srvc_sessionConfig_1.srvcSessionConfigCacheByObject)([session.SessionConfig]);
        (0, index_1.srvcDeviceCacheByObject)([session.Device]);
        (0, index_1.srvcActionCacheByObject)([session.ActiveAction]);
    }
    return sessions;
}
exports.srvcSessionCreateMany = srvcSessionCreateMany;
/**
 * Deletes an session, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SessionDeleteArgs} query - An object containing information related to the session to be deleted.
 * @returns {Promise<srvcSessionDeleteType>} - A Promise that resolves to the deleted session if successful.
 * @throws {Error} - If the session or associated entities are not found or the operation is not valid.
 */
async function srvcSessionDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let session = await client.session.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: session.id }]);
    (0, srvc_sessionConfig_1.srvcSessionConfigCacheByObject)([session.SessionConfig]);
    (0, index_1.srvcDeviceCacheByObject)([session.Device]);
    (0, index_1.srvcActionCacheByObject)([session.ActiveAction]);
    return session;
}
exports.srvcSessionDelete = srvcSessionDelete;
/**
 * Deletes an session, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SessionDeleteManyArgs} query - An object containing information related to the session to be deleted.
 * @returns {Promise<srvcSessionDeleteManyType>} - A Promise that resolves to the deleted session if successful.
 * @throws {Error} - If the session or associated entities are not found or the operation is not valid.
 */
async function srvcSessionDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let sessions = await client.session.findMany({
        where: query.where,
        include: include,
    });
    await client.session.deleteMany(query);
    for (let session of sessions) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: session.id }]);
        (0, srvc_sessionConfig_1.srvcSessionConfigCacheByObject)([session.SessionConfig]);
        (0, index_1.srvcDeviceCacheByObject)([session.Device]);
        (0, index_1.srvcActionCacheByObject)([session.ActiveAction]);
    }
    return sessions;
}
exports.srvcSessionDeleteMany = srvcSessionDeleteMany;
/**
 * Finds and retrieves an session from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionFindUniqueArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.session.findUnique(query);
}
exports.srvcSessionRead = srvcSessionRead;
/**
 * Finds and retrieves an session from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadByIdType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let session = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!session[0]) {
            session = await client.session.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (session) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: session }]);
            }
            return session;
        }
        else {
            if (session[0]?.sessionConfigId) {
                session[0].SessionConfig = (0, srvc_sessionConfig_1.srvcSessionConfigReadById)(session[0]?.sessionConfigId);
                delete session[0].SessionConfig.Session;
            }
            if (session[0]?.deviceId) {
                session[0].Device = (0, index_1.srvcDeviceReadById)(session[0]?.deviceId);
                delete session[0].Device.Item;
                delete session[0].Device.Components;
                delete session[0].Device.ConnectionPolicy;
                delete session[0].Device.AccessPolicy;
                delete session[0].Device.InteractionLogs;
                delete session[0].Device.Dashboards;
                delete session[0].Device.Sessions;
            }
            if (session[0]?.activeActionId) {
                session[0].ActiveAction = (0, index_1.srvcActionReadById)(session[0]?.activeActionId);
                delete session[0].ActiveAction.Transactions;
                delete session[0].ActiveAction.Notifications;
                delete session[0].ActiveAction.Sessions;
            }
            return session[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcSessionReadById = srvcSessionReadById;
/**
 * Finds and retrieves sessions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadManyByIdType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let sessions = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let session = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!session[0]) {
                    session = await client.session.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (session) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: session }]);
                    }
                    sessions.push(session);
                }
                else {
                    if (session[0]?.sessionConfigId) {
                        session[0].SessionConfig = (0, srvc_sessionConfig_1.srvcSessionConfigReadById)(session[0]?.sessionConfigId);
                        delete session[0].SessionConfig.Session;
                    }
                    if (session[0]?.deviceId) {
                        session[0].Device = (0, index_1.srvcDeviceReadById)(session[0]?.deviceId);
                        delete session[0].Device.Item;
                        delete session[0].Device.Components;
                        delete session[0].Device.ConnectionPolicy;
                        delete session[0].Device.AccessPolicy;
                        delete session[0].Device.InteractionLogs;
                        delete session[0].Device.Dashboards;
                        delete session[0].Device.Sessions;
                    }
                    if (session[0]?.activeActionId) {
                        session[0].ActiveAction = (0, index_1.srvcActionReadById)(session[0]?.activeActionId);
                        delete session[0].ActiveAction.Transactions;
                        delete session[0].ActiveAction.Notifications;
                        delete session[0].ActiveAction.Sessions;
                    }
                    sessions.push(session[0]);
                }
            }
            else {
                sessions.push(null);
            }
        }));
        return sessions;
    }
    else {
        return [null];
    }
}
exports.srvcSessionReadManyById = srvcSessionReadManyById;
/**
 * Finds and retrieves first session from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionFindFirstArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadFirstType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.session.findFirst(query);
}
exports.srvcSessionReadFirst = srvcSessionReadFirst;
/**
 * Finds and retrieves first session from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.SessionFindFirstOrThrowArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadFirstorThrowType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.session.findFirstOrThrow(query);
}
exports.srvcSessionReadFirstorThrow = srvcSessionReadFirstorThrow;
/**
 * Finds and retrieves sessions from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionFindManyArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<srvcSessionReadManyType>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.session.findMany(query);
}
exports.srvcSessionReadMany = srvcSessionReadMany;
/**
 * Updates a session in a database based on the provided data.
 *
 * @param {mongoPrisma.SessionUpdateArgs} query - An object containing information for updating the session.
 * @returns {Promise<srvcSessionUpdateType>} - A Promise that resolves to the updated session if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSessionUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let session = await client.session.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: session.id, data: session }]);
    (0, srvc_sessionConfig_1.srvcSessionConfigCacheByObject)([session.SessionConfig]);
    (0, index_1.srvcDeviceCacheByObject)([session.Device]);
    (0, index_1.srvcActionCacheByObject)([session.ActiveAction]);
    return session;
}
exports.srvcSessionUpdate = srvcSessionUpdate;
/**
 * Updates sessions in a database based on the provided data.
 *
 * @param {mongoPrisma.SessionUpdateManyArgs} query - An object containing information for updating the session.
 * @returns {Promise<srvcSessionUpdateManyType>} - A Promise that resolves to the updated session if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSessionUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.session.updateMany(query);
    let sessions = await client.session.findMany({
        where: query.where,
        include: include,
    });
    for (let session of sessions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: session.id, data: session }]);
        (0, srvc_sessionConfig_1.srvcSessionConfigCacheByObject)([session.SessionConfig]);
        (0, index_1.srvcDeviceCacheByObject)([session.Device]);
        (0, index_1.srvcActionCacheByObject)([session.ActiveAction]);
    }
    return sessions;
}
exports.srvcSessionUpdateMany = srvcSessionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1tZ1Nlc3Npb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLW1nU2Vzc2lvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBMkk7QUFDM0ksa0RBQXNEO0FBQ3RELHNDQUFrQztBQUVsQyw2REFBaUc7QUFlakcsSUFBSSxPQUFPLEdBQUc7SUFDVixhQUFhLEVBQUUsSUFBSTtJQUNuQixNQUFNLEVBQUUsSUFBSTtJQUNaLFlBQVksRUFBRSxJQUFJO0lBQ2xCLFlBQVksRUFBRSxJQUFJO0NBQ3JCLENBQUE7QUFFRCxTQUFnQix3QkFBd0IsQ0FBQyxRQUErQjtJQUN2RSxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQ2QsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXNCLEVBQUUsRUFBRTtZQUN2QyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxjQUFLLENBQUMsT0FBTztxQkFDWCxVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtpQkFDRCxDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLE9BQU8sRUFBRSxFQUFFO29CQUNqQixJQUFJLE9BQU87d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3ZFLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFDO0FBakJELDREQWlCQztBQUVEOzs7Ozs7R0FNRztBQUNJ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