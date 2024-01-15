"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcInteractionLogUpdateMany = exports.srvcInteractionLogUpdate = exports.srvcInteractionLogReadMany = exports.srvcInteractionLogReadFirstorThrow = exports.srvcInteractionLogReadFirst = exports.srvcInteractionLogReadManyById = exports.srvcInteractionLogReadById = exports.srvcInteractionLogRead = exports.srvcInteractionLogDeleteMany = exports.srvcInteractionLogDelete = exports.srvcInteractionLogCreateMany = exports.srvcInteractionLogCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Device: true,
    HighlightedActivityLog: true,
    HighlightedViewLog: true,
    HistoricActivityLog: true,
    HistoricViewLog: true,
    SessionActivityLog: true,
    SessionViewLog: true,
};
/**
 * Creates an interactionLog and an associated account in a database.
 *
 * @param {mongoPrisma.InteractionLogCreateArgs} query - An object containing interactionLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created interactionLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcInteractionLogCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let interactionLog = await client.interactionLog.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: interactionLog.id, data: interactionLog }]);
    return interactionLog;
}
exports.srvcInteractionLogCreate = srvcInteractionLogCreate;
/**
 * Creates an interactionLog and an associated account in a database.
 *
 * @param {mongoPrisma.InteractionLogCreateManyArgs} query - An object containing interactionLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created interactionLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcInteractionLogCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.interactionLog.createMany(query);
    let where = query.data;
    let interactionLogs = await client.interactionLog.findMany({
        where: where,
        include: include
    });
    for (let interactionLog of interactionLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: interactionLog.id, data: interactionLog }]);
    }
    return interactionLogs;
}
exports.srvcInteractionLogCreateMany = srvcInteractionLogCreateMany;
/**
 * Deletes an interactionLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.InteractionLogDeleteArgs} query - An object containing information related to the interactionLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted interactionLog if successful.
 * @throws {Error} - If the interactionLog or associated entities are not found or the operation is not valid.
 */
async function srvcInteractionLogDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let interactionLog = await client.interactionLog.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: interactionLog.id }]);
    return interactionLog;
}
exports.srvcInteractionLogDelete = srvcInteractionLogDelete;
/**
 * Deletes an interactionLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.InteractionLogDeleteManyArgs} query - An object containing information related to the interactionLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted interactionLog if successful.
 * @throws {Error} - If the interactionLog or associated entities are not found or the operation is not valid.
 */
async function srvcInteractionLogDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let interactionLogs = await client.interactionLog.findMany({
        where: query.where,
        include: include
    });
    await client.interactionLog.deleteMany(query);
    for (let interactionLog of interactionLogs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: interactionLog.id }]);
    }
    return interactionLogs;
}
exports.srvcInteractionLogDeleteMany = srvcInteractionLogDeleteMany;
/**
 * Finds and retrieves an interactionLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.InteractionLogFindUniqueArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcInteractionLogRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.interactionLog.findUnique(query);
}
exports.srvcInteractionLogRead = srvcInteractionLogRead;
/**
 * Finds and retrieves an interactionLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcInteractionLogReadById(id, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let interactionLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!interactionLog[0]) {
        interactionLog = await client.interactionLog.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (interactionLog) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: interactionLog }]);
        }
        return interactionLog;
    }
    return interactionLog[0];
}
exports.srvcInteractionLogReadById = srvcInteractionLogReadById;
/**
 * Finds and retrieves interactionLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcInteractionLogReadManyById(ids, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let interactionLogs = [];
    await Promise.all(ids.map(async (id) => {
        let interactionLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!interactionLog[0]) {
            interactionLog = await client.interactionLog.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (interactionLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: interactionLog }]);
            }
            interactionLogs.push(interactionLog);
        }
        else {
            interactionLogs.push(interactionLog[0]);
        }
    }));
    return interactionLogs;
}
exports.srvcInteractionLogReadManyById = srvcInteractionLogReadManyById;
/**
 * Finds and retrieves first interactionLog from a database based on specified criteria.
 *
 * @param {mongoPrisma.InteractionLogFindFirstArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcInteractionLogReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.interactionLog.findFirst(query);
}
exports.srvcInteractionLogReadFirst = srvcInteractionLogReadFirst;
/**
 * Finds and retrieves first interactionLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.InteractionLogFindFirstOrThrowArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcInteractionLogReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.interactionLog.findFirstOrThrow(query);
}
exports.srvcInteractionLogReadFirstorThrow = srvcInteractionLogReadFirstorThrow;
/**
 * Finds and retrieves interactionLogs from a database based on specified criteria.
 *
 * @param {mongoPrisma.InteractionLogFindManyArgs} query - An object containing search criteria and options for interactionLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of interactionLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcInteractionLogReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.interactionLog.findMany(query);
}
exports.srvcInteractionLogReadMany = srvcInteractionLogReadMany;
/**
 * Updates a interactionLog in a database based on the provided data.
 *
 * @param {mongoPrisma.InteractionLogUpdateArgs} query - An object containing information for updating the interactionLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated interactionLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcInteractionLogUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let interactionLog = await client.interactionLog.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: interactionLog.id, data: interactionLog }]);
    return interactionLog;
}
exports.srvcInteractionLogUpdate = srvcInteractionLogUpdate;
/**
 * Updates interactionLogs in a database based on the provided data.
 *
 * @param {mongoPrisma.InteractionLogUpdateManyArgs} query - An object containing information for updating the interactionLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated interactionLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcInteractionLogUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.interactionLog.updateMany(query);
    let interactionLogs = await client.interactionLog.findMany({
        where: query.where,
        include: include
    });
    for (let interactionLog of interactionLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: interactionLog.id, data: interactionLog }]);
    }
    return interactionLogs;
}
exports.srvcInteractionLogUpdateMany = srvcInteractionLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pbnRlcmFjdGlvbkxvZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaW50ZXJhY3Rpb25Mb2cudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFrQztBQUtsQyxJQUFJLE9BQU8sR0FBRztJQUNiLE1BQU0sRUFBRSxJQUFJO0lBQ1osc0JBQXNCLEVBQUUsSUFBSTtJQUM1QixrQkFBa0IsRUFBRSxJQUFJO0lBQ3hCLG1CQUFtQixFQUFFLElBQUk7SUFDekIsZUFBZSxFQUFFLElBQUk7SUFDckIsa0JBQWtCLEVBQUUsSUFBSTtJQUN4QixjQUFjLEVBQUUsSUFBSTtDQUNwQixDQUFBO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHdCQUF3QixDQUFFLEtBQTJDLEVBQUUsT0FBZ0M7SUFDNUgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLGNBQWMsR0FBRyxNQUFNLE1BQU0sQ0FBQyxjQUFjLENBQUMsTUFBTSxDQUFDO1FBQ3ZELElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsY0FBYyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsY0FBYyxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzFFLE9BQU8sY0FBYyxDQUFBO0FBQ3RCLENBQUM7QUFSRCw0REFRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSw0QkFBNEIsQ0FBRSxLQUErQyxFQUFFLE9BQWdDO0lBQ3BJLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFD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