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