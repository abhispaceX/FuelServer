"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAutomationLogUpdateMany = exports.srvcAutomationLogUpdate = exports.srvcAutomationLogReadMany = exports.srvcAutomationLogReadFirstorThrow = exports.srvcAutomationLogReadFirst = exports.srvcAutomationLogReadManyById = exports.srvcAutomationLogReadById = exports.srvcAutomationLogRead = exports.srvcAutomationLogDeleteMany = exports.srvcAutomationLogDelete = exports.srvcAutomationLogCreateMany = exports.srvcAutomationLogCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ActionSequences: true,
    Routine: true,
    Scene: true,
    Trigger: true,
};
/**
 * Creates an automationLog and an associated account in a database.
 *
 * @param {postgresPrisma.AutomationLogCreateArgs} query - An object containing automationLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created automationLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAutomationLogCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let automationLog = await client.automationLog.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: automationLog.id, data: automationLog }]);
    return automationLog;
}
exports.srvcAutomationLogCreate = srvcAutomationLogCreate;
/**
 * Creates an automationLog and an associated account in a database.
 *
 * @param {postgresPrisma.AutomationLogCreateManyArgs} query - An object containing automationLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created automationLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAutomationLogCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.automationLog.createMany(query);
    let where = query.data;
    let automationLogs = await client.automationLog.findMany({
        where: where,
        include: include
    });
    for (let automationLog of automationLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: automationLog.id, data: automationLog }]);
    }
    return automationLogs;
}
exports.srvcAutomationLogCreateMany = srvcAutomationLogCreateMany;
/**
 * Deletes an automationLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AutomationLogDeleteArgs} query - An object containing information related to the automationLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted automationLog if successful.
 * @throws {Error} - If the automationLog or associated entities are not found or the operation is not valid.
 */
async function srvcAutomationLogDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let automationLog = await client.automationLog.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: automationLog.id }]);
    return automationLog;
}
exports.srvcAutomationLogDelete = srvcAutomationLogDelete;
/**
 * Deletes an automationLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AutomationLogDeleteManyArgs} query - An object containing information related to the automationLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted automationLog if successful.
 * @throws {Error} - If the automationLog or associated entities are not found or the operation is not valid.
 */
async function srvcAutomationLogDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let automationLogs = await client.automationLog.findMany({
        where: query.where,
        include: include
    });
    await client.automationLog.deleteMany(query);
    for (let automationLog of automationLogs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: automationLog.id }]);
    }
    return automationLogs;
}
exports.srvcAutomationLogDeleteMany = srvcAutomationLogDeleteMany;
/**
 * Finds and retrieves an automationLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.AutomationLogFindUniqueArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAutomationLogRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.automationLog.findUnique(query);
}
exports.srvcAutomationLogRead = srvcAutomationLogRead;
/**
 * Finds and retrieves an automationLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAutomationLogReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let automationLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!automationLog[0]) {
        automationLog = await client.automationLog.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (automationLog) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: automationLog }]);
        }
        return automationLog;
    }
    return automationLog[0];
}
exports.srvcAutomationLogReadById = srvcAutomationLogReadById;
/**
 * Finds and retrieves automationLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAutomationLogReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let automationLogs = [];
    await Promise.all(ids.map(async (id) => {
        let automationLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!automationLog[0]) {
            automationLog = await client.automationLog.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (automationLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: automationLog }]);
            }
            automationLogs.push(automationLog);
        }
        else {
            automationLogs.push(automationLog[0]);
        }
    }));
    return automationLogs;
}
exports.srvcAutomationLogReadManyById = srvcAutomationLogReadManyById;
/**
 * Finds and retrieves first automationLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.AutomationLogFindFirstArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAutomationLogReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.automationLog.findFirst(query);
}
exports.srvcAutomationLogReadFirst = srvcAutomationLogReadFirst;
/**
 * Finds and retrieves first automationLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.AutomationLogFindFirstOrThrowArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAutomationLogReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.automationLog.findFirstOrThrow(query);
}
exports.srvcAutomationLogReadFirstorThrow = srvcAutomationLogReadFirstorThrow;
/**
 * Finds and retrieves automationLogs from a database based on specified criteria.
 *
 * @param {postgresPrisma.AutomationLogFindManyArgs} query - An object containing search criteria and options for automationLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of automationLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAutomationLogReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.automationLog.findMany(query);
}
exports.srvcAutomationLogReadMany = srvcAutomationLogReadMany;
/**
 * Updates a automationLog in a database based on the provided data.
 *
 * @param {postgresPrisma.AutomationLogUpdateArgs} query - An object containing information for updating the automationLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated automationLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAutomationLogUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let automationLog = await client.automationLog.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: automationLog.id, data: automationLog }]);
    return automationLog;
}
exports.srvcAutomationLogUpdate = srvcAutomationLogUpdate;
/**
 * Updates automationLogs in a database based on the provided data.
 *
 * @param {postgresPrisma.AutomationLogUpdateManyArgs} query - An object containing information for updating the automationLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated automationLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAutomationLogUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.automationLog.updateMany(query);
    let automationLogs = await client.automationLog.findMany({
        where: query.where,
        include: include
    });
    for (let automationLog of automationLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: automationLog.id, data: automationLog }]);
    }
    return automationLogs;
}
exports.srvcAutomationLogUpdateMany = srvcAutomationLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hdXRvbWF0aW9uTG9nLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hdXRvbWF0aW9uTG9nLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFLckMsSUFBSSxPQUFPLEdBQUc7SUFDVixlQUFlLEVBQUUsSUFBSTtJQUNyQixPQUFPLEVBQUUsSUFBSTtJQUNiLEtBQUssRUFBRSxJQUFJO0lBQ1gsT0FBTyxFQUFFLElBQUk7Q0FDaEIsQ0FBQTtBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FBRSxLQUE2QyxFQUFFLFVBQXNDO0lBQ25JLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGFBQWEsQ0FBQyxNQUFNLENBQUM7UUFDckQsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxhQUFhLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxhQUFhLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDeEUsT0FBTyxhQUFhLENBQUE7QUFDckIsQ0FBQztBQVJELDBEQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDJCQUEyQixDQUFFLEtBQWlELEVBQUUsVUFBc0M7SUFDM0ksSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsYUFBYSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUM3QyxJQUFJLEtBQUssR0FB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