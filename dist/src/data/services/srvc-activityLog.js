"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActivityLogUpdateMany = exports.srvcActivityLogUpdate = exports.srvcActivityLogReadMany = exports.srvcActivityLogReadFirstorThrow = exports.srvcActivityLogReadFirst = exports.srvcActivityLogReadManyById = exports.srvcActivityLogReadById = exports.srvcActivityLogRead = exports.srvcActivityLogDeleteMany = exports.srvcActivityLogDelete = exports.srvcActivityLogCreateMany = exports.srvcActivityLogCreate = exports.srvcActivityLogCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    HighlightedActivities: {
        select: {
            id: true,
            deviceId: true,
        },
    },
    HistoricActivityLogs: {
        select: {
            id: true,
            deviceId: true,
        },
    },
    SessionActivityLogs: {
        select: {
            id: true,
            deviceId: true,
        },
    },
};
function srvcActivityLogCacheByObject(activityLogs) {
    if (activityLogs) {
        activityLogs.map((e) => {
            if (e?.id) {
                prisma_1.mongo.activityLog
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((activityLog) => {
                    if (activityLog)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "activityLog_" + e.id, data: activityLog }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "activityLog_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcActivityLogCacheByObject = srvcActivityLogCacheByObject;
/**
 * Creates an activityLog and an associated account in a database.
 *
 * @param {mongoPrisma.ActivityLogCreateArgs} query - An object containing activityLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created activityLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActivityLogCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let activityLog = await client.activityLog.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "activityLog_" + activityLog.id, data: activityLog }]);
    return activityLog;
}
exports.srvcActivityLogCreate = srvcActivityLogCreate;
/**
 * Creates an activityLog and an associated account in a database.
 *
 * @param {mongoPrisma.ActivityLogCreateManyArgs} query - An object containing activityLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created activityLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActivityLogCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.activityLog.createMany(query);
    let where = query.data;
    let activityLogs = await client.activityLog.findMany({
        where: where,
        include: include,
    });
    for (let activityLog of activityLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "activityLog_" + activityLog.id, data: activityLog }]);
    }
    return activityLogs;
}
exports.srvcActivityLogCreateMany = srvcActivityLogCreateMany;
/**
 * Deletes an activityLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActivityLogDeleteArgs} query - An object containing information related to the activityLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted activityLog if successful.
 * @throws {Error} - If the activityLog or associated entities are not found or the operation is not valid.
 */
async function srvcActivityLogDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let activityLog = await client.activityLog.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "activityLog_" + activityLog.id }]);
    return activityLog;
}
exports.srvcActivityLogDelete = srvcActivityLogDelete;
/**
 * Deletes an activityLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActivityLogDeleteManyArgs} query - An object containing information related to the activityLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted activityLog if successful.
 * @throws {Error} - If the activityLog or associated entities are not found or the operation is not valid.
 */
async function srvcActivityLogDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let activityLogs = await client.activityLog.findMany({
        where: query.where,
        include: include,
    });
    await client.activityLog.deleteMany(query);
    for (let activityLog of activityLogs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "activityLog_" + activityLog.id }]);
    }
    return activityLogs;
}
exports.srvcActivityLogDeleteMany = srvcActivityLogDeleteMany;
/**
 * Finds and retrieves an activityLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActivityLogFindUniqueArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActivityLogRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.activityLog.findUnique(query);
}
exports.srvcActivityLogRead = srvcActivityLogRead;
/**
 * Finds and retrieves an activityLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActivityLogReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let activityLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "activityLog_" + id }]);
        if (!activityLog[0]) {
            activityLog = await client.activityLog.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (activityLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "activityLog_" + id, data: activityLog }]);
            }
            return activityLog;
        }
        else {
            return activityLog[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcActivityLogReadById = srvcActivityLogReadById;
/**
 * Finds and retrieves activityLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActivityLogReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let activityLogs = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let activityLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "activityLog_" + id }]);
                if (!activityLog[0]) {
                    activityLog = await client.activityLog.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (activityLog) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "activityLog_" + id, data: activityLog }]);
                    }
                    activityLogs.push(activityLog);
                }
                else {
                    activityLogs.push(activityLog[0]);
                }
            }
            else {
                activityLogs.push(null);
            }
        }));
        return activityLogs;
    }
    else {
        return [null];
    }
}
exports.srvcActivityLogReadManyById = srvcActivityLogReadManyById;
/**
 * Finds and retrieves first activityLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActivityLogFindFirstArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActivityLogReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.activityLog.findFirst(query);
}
exports.srvcActivityLogReadFirst = srvcActivityLogReadFirst;
/**
 * Finds and retrieves first activityLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ActivityLogFindFirstOrThrowArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActivityLogReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.activityLog.findFirstOrThrow(query);
}
exports.srvcActivityLogReadFirstorThrow = srvcActivityLogReadFirstorThrow;
/**
 * Finds and retrieves activityLogs from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActivityLogFindManyArgs} query - An object containing search criteria and options for activityLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of activityLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActivityLogReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.activityLog.findMany(query);
}
exports.srvcActivityLogReadMany = srvcActivityLogReadMany;
/**
 * Updates a activityLog in a database based on the provided data.
 *
 * @param {mongoPrisma.ActivityLogUpdateArgs} query - An object containing information for updating the activityLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated activityLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActivityLogUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let activityLog = await client.activityLog.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "activityLog_" + activityLog.id, data: activityLog }]);
    return activityLog;
}
exports.srvcActivityLogUpdate = srvcActivityLogUpdate;
/**
 * Updates activityLogs in a database based on the provided data.
 *
 * @param {mongoPrisma.ActivityLogUpdateManyArgs} query - An object containing information for updating the activityLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated activityLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActivityLogUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.activityLog.updateMany(query);
    let activityLogs = await client.activityLog.findMany({
        where: query.where,
        include: include,
    });
    for (let activityLog of activityLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "activityLog_" + activityLog.id, data: activityLog }]);
    }
    return activityLogs;
}
exports.srvcActivityLogUpdateMany = srvcActivityLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpdml0eUxvZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWN0aXZpdHlMb2cudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFrQztBQWtDbEMsSUFBSSxPQUFPLEdBQUc7SUFDYixxQkFBcUIsRUFBRTtRQUN0QixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFFBQVEsRUFBRSxJQUFJO1NBQ2Q7S0FDRDtJQUNELG9CQUFvQixFQUFFO1FBQ3JCLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsUUFBUSxFQUFFLElBQUk7U0FDZDtLQUNEO0lBQ0QsbUJBQW1CLEVBQUU7UUFDcEIsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0Q7Q0FDRCxDQUFDO0FBRUYsU0FBZ0IsNEJBQTRCLENBQUMsWUFBbUI7SUFDL0QsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUNsQixZQUFZLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDM0IsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLFdBQVc7cUJBQ2YsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUU7b0JBQ3JCLElBQUksV0FBVzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzFGLElBQUEsMEJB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