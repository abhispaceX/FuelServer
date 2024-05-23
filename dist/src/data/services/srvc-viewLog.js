"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcViewLogUpdateMany = exports.srvcViewLogUpdate = exports.srvcViewLogReadMany = exports.srvcViewLogReadFirstorThrow = exports.srvcViewLogReadFirst = exports.srvcViewLogReadManyById = exports.srvcViewLogReadById = exports.srvcViewLogRead = exports.srvcViewLogDeleteMany = exports.srvcViewLogDelete = exports.srvcViewLogCreateMany = exports.srvcViewLogCreate = exports.srvcViewLogCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    HighlightedViews: {
        select: {
            id: true,
            deviceId: true,
        },
    },
    HistoricViewLogs: {
        select: {
            id: true,
            deviceId: true,
        },
    },
    SessionViewLogs: {
        select: {
            id: true,
            deviceId: true,
        },
    },
};
function srvcViewLogCacheByObject(viewLogs) {
    if (viewLogs) {
        viewLogs.map((e) => {
            if (e?.id) {
                prisma_1.mongo.viewLog
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((viewLog) => {
                    if (viewLog)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "viewLog_" + viewLog.id, data: viewLog }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "viewLog_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcViewLogCacheByObject = srvcViewLogCacheByObject;
/**
 * Creates an viewLog and an associated account in a database.
 *
 * @param {mongoPrisma.ViewLogCreateArgs} query - An object containing viewLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created viewLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcViewLogCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let viewLog = await client.viewLog.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "viewLog_" + viewLog.id, data: viewLog }]);
    return viewLog;
}
exports.srvcViewLogCreate = srvcViewLogCreate;
/**
 * Creates an viewLog and an associated account in a database.
 *
 * @param {mongoPrisma.ViewLogCreateManyArgs} query - An object containing viewLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created viewLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcViewLogCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.viewLog.createMany(query);
    let where = query.data;
    let viewLogs = await client.viewLog.findMany({
        where: where,
        include: include,
    });
    for (let viewLog of viewLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "viewLog_" + viewLog.id, data: viewLog }]);
    }
    return viewLogs;
}
exports.srvcViewLogCreateMany = srvcViewLogCreateMany;
/**
 * Deletes an viewLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ViewLogDeleteArgs} query - An object containing information related to the viewLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted viewLog if successful.
 * @throws {Error} - If the viewLog or associated entities are not found or the operation is not valid.
 */
async function srvcViewLogDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let viewLog = await client.viewLog.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "viewLog_" + viewLog.id }]);
    return viewLog;
}
exports.srvcViewLogDelete = srvcViewLogDelete;
/**
 * Deletes an viewLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ViewLogDeleteManyArgs} query - An object containing information related to the viewLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted viewLog if successful.
 * @throws {Error} - If the viewLog or associated entities are not found or the operation is not valid.
 */
async function srvcViewLogDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let viewLogs = await client.viewLog.findMany({
        where: query.where,
        include: include,
    });
    await client.viewLog.deleteMany(query);
    for (let viewLog of viewLogs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "viewLog_" + viewLog.id }]);
    }
    return viewLogs;
}
exports.srvcViewLogDeleteMany = srvcViewLogDeleteMany;
/**
 * Finds and retrieves an viewLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.ViewLogFindUniqueArgs} query - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcViewLogRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.viewLog.findUnique(query);
}
exports.srvcViewLogRead = srvcViewLogRead;
/**
 * Finds and retrieves an viewLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcViewLogReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let viewLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "viewLog_" + id }]);
        if (!viewLog[0]) {
            viewLog = await client.viewLog.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (viewLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "viewLog_" + id, data: viewLog }]);
            }
            return viewLog;
        }
        else {
            return viewLog[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcViewLogReadById = srvcViewLogReadById;
/**
 * Finds and retrieves viewLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcViewLogReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let viewLogs = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let viewLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "viewLog_" + id }]);
                if (!viewLog[0]) {
                    viewLog = await client.viewLog.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (viewLog) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "viewLog_" + id, data: viewLog }]);
                    }
                    viewLogs.push(viewLog);
                }
                else {
                    viewLogs.push(viewLog[0]);
                }
            }
            else {
                viewLogs.push(null);
            }
        }));
        return viewLogs;
    }
    else {
        return [null];
    }
}
exports.srvcViewLogReadManyById = srvcViewLogReadManyById;
/**
 * Finds and retrieves first viewLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.ViewLogFindFirstArgs} query - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcViewLogReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.viewLog.findFirst(query);
}
exports.srvcViewLogReadFirst = srvcViewLogReadFirst;
/**
 * Finds and retrieves first viewLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ViewLogFindFirstOrThrowArgs} query - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcViewLogReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.viewLog.findFirstOrThrow(query);
}
exports.srvcViewLogReadFirstorThrow = srvcViewLogReadFirstorThrow;
/**
 * Finds and retrieves viewLogs from a database based on specified criteria.
 *
 * @param {mongoPrisma.ViewLogFindManyArgs} query - An object containing search criteria and options for viewLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of viewLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcViewLogReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.viewLog.findMany(query);
}
exports.srvcViewLogReadMany = srvcViewLogReadMany;
/**
 * Updates a viewLog in a database based on the provided data.
 *
 * @param {mongoPrisma.ViewLogUpdateArgs} query - An object containing information for updating the viewLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated viewLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcViewLogUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let viewLog = await client.viewLog.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "viewLog_" + viewLog.id, data: viewLog }]);
    return viewLog;
}
exports.srvcViewLogUpdate = srvcViewLogUpdate;
/**
 * Updates viewLogs in a database based on the provided data.
 *
 * @param {mongoPrisma.ViewLogUpdateManyArgs} query - An object containing information for updating the viewLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated viewLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcViewLogUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.viewLog.updateMany(query);
    let viewLogs = await client.viewLog.findMany({
        where: query.where,
        include: include,
    });
    for (let viewLog of viewLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "viewLog_" + viewLog.id, data: viewLog }]);
    }
    return viewLogs;
}
exports.srvcViewLogUpdateMany = srvcViewLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy12aWV3TG9nLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy12aWV3TG9nLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFrQ2xDLElBQUksT0FBTyxHQUFHO0lBQ2IsZ0JBQWdCLEVBQUU7UUFDakIsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0Q7SUFDRCxnQkFBZ0IsRUFBRTtRQUNqQixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFFBQVEsRUFBRSxJQUFJO1NBQ2Q7S0FDRDtJQUNELGVBQWUsRUFBRTtRQUNoQixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFFBQVEsRUFBRSxJQUFJO1NBQ2Q7S0FDRDtDQUNELENBQUM7QUFFRixTQUFnQix3QkFBd0IsQ0FBQyxRQUFlO0lBQ3ZELElBQUksUUFBUSxFQUFFLENBQUM7UUFDZCxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDdkIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLE9BQU87cUJBQ1gsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7b0JBQ2pCLElBQUksT0FBTzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsVUFBVSxHQUFHLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3BGLElBQUEsMEJBQWUsRUFBQyxRQUFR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