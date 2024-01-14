"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActivityLogUpdateMany = exports.srvcActivityLogUpdate = exports.srvcActivityLogReadMany = exports.srvcActivityLogReadFirstorThrow = exports.srvcActivityLogReadFirst = exports.srvcActivityLogReadManyById = exports.srvcActivityLogReadById = exports.srvcActivityLogRead = exports.srvcActivityLogDeleteMany = exports.srvcActivityLogDelete = exports.srvcActivityLogCreateMany = exports.srvcActivityLogCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    HighlightedActivities: true,
    HistoricActivityLogs: true,
    SessionActivityLogs: true
};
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: activityLog.id, data: activityLog }]);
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
        include: include
    });
    for (let activityLog of activityLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: activityLog.id, data: activityLog }]);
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: activityLog.id }]);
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
        include: include
    });
    await client.activityLog.deleteMany(query);
    for (let activityLog of activityLogs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: activityLog.id }]);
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let activityLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!activityLog[0]) {
        activityLog = await client.activityLog.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (activityLog) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: activityLog }]);
        }
        return activityLog;
    }
    return activityLog[0];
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let activityLogs = [];
    await Promise.all(ids.map(async (id) => {
        let activityLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!activityLog[0]) {
            activityLog = await client.activityLog.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (activityLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: activityLog }]);
            }
            activityLogs.push(activityLog);
        }
        else {
            activityLogs.push(activityLog[0]);
        }
    }));
    return activityLogs;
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: activityLog.id, data: activityLog }]);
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
        include: include
    });
    for (let activityLog of activityLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: activityLog.id, data: activityLog }]);
    }
    return activityLogs;
}
exports.srvcActivityLogUpdateMany = srvcActivityLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpdml0eUxvZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWN0aXZpdHlMb2cudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFrQztBQUtsQyxJQUFJLE9BQU8sR0FBRztJQUNWLHFCQUFxQixFQUFFLElBQUk7SUFDM0Isb0JBQW9CLEVBQUUsSUFBSTtJQUMxQixtQkFBbUIsRUFBRSxJQUFJO0NBQzVCLENBQUE7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUUsS0FBd0MsRUFBRSxPQUFnQztJQUN0SCxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksV0FBVyxHQUFHLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxNQUFNLENBQUM7UUFDakQsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxXQUFXLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDcEUsT0FBTyxXQUFXLENBQUE7QUFDbkIsQ0FBQztBQVJELHNEQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHlCQUF5QixDQUFFLEtBQTRDLEVBQUUsT0FBZ0M7SUFDOUgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQzNDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENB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