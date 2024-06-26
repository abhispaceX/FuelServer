"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActivityLogUpdateMany = exports.srvcActivityLogUpdate = exports.srvcActivityLogReadMany = exports.srvcActivityLogReadFirstorThrow = exports.srvcActivityLogReadFirst = exports.srvcActivityLogReadManyById = exports.srvcActivityLogReadById = exports.srvcActivityLogRead = exports.srvcActivityLogDeleteMany = exports.srvcActivityLogDelete = exports.srvcActivityLogCreateMany = exports.srvcActivityLogCreate = exports.srvcActivityLogCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    HighlightedActivities: index_1.interactionLogInclude,
    HistoricActivityLogs: index_1.interactionLogInclude,
    SessionActivityLogs: index_1.interactionLogInclude,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpdml0eUxvZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWN0aXZpdHlMb2cudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQWdHO0FBQ2hHLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFrQ2xDLElBQUksT0FBTyxHQUFHO0lBQ2IscUJBQXFCLEVBQUUsNkJBQXFCO0lBQzVDLG9CQUFvQixFQUFFLDZCQUFxQjtJQUMzQyxtQkFBbUIsRUFBRSw2QkFBcUI7Q0FDMUMsQ0FBQztBQUVGLFNBQWdCLDRCQUE0QixDQUFDLFlBQW1CO0lBQy9ELElBQUksWUFBWSxFQUFFLENBQUM7UUFDbEIsWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzNCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxXQUFXO3FCQUNmLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRSxFQUFFO29CQUNyQixJQUFJLFdBQVc7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUMxRixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2xFLENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFsQkQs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