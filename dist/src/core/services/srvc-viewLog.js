"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcViewLogUpdateMany = exports.srvcViewLogUpdate = exports.srvcViewLogReadMany = exports.srvcViewLogReadFirstorThrow = exports.srvcViewLogReadFirst = exports.srvcViewLogReadManyById = exports.srvcViewLogReadById = exports.srvcViewLogRead = exports.srvcViewLogDeleteMany = exports.srvcViewLogDelete = exports.srvcViewLogCreateMany = exports.srvcViewLogCreate = exports.srvcViewLogCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    HighlightedViews: index_1.interactionLogInclude,
    HistoricViewLogs: index_1.interactionLogInclude,
    SessionViewLogs: index_1.interactionLogInclude,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy12aWV3TG9nLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvcmUvc2VydmljZXMvc3J2Yy12aWV3TG9nLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUFnRztBQUNoRyxrREFBc0Q7QUFDdEQsc0NBQWtDO0FBa0NsQyxJQUFJLE9BQU8sR0FBRztJQUNiLGdCQUFnQixFQUFFLDZCQUFxQjtJQUN2QyxnQkFBZ0IsRUFBRSw2QkFBcUI7SUFDdkMsZUFBZSxFQUFFLDZCQUFxQjtDQUN0QyxDQUFDO0FBRUYsU0FBZ0Isd0JBQXdCLENBQUMsUUFBZTtJQUN2RCxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQ2QsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ3ZCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxPQUFPO3FCQUNYLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLE9BQU8sRUFBRSxFQUFFO29CQUNqQixJQUFJLE9BQU87d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNwRixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsVUFBVSxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQzlELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFsQkQsNERBa0JDO0FBRUQ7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