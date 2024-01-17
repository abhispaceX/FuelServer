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
        include: include,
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
        include: include,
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
        include: include,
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
        include: include,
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let automationLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!automationLog[0]) {
            automationLog = await client.automationLog.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (automationLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: automationLog }]);
            }
            return automationLog;
        }
        else {
            return automationLog[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let automationLogs = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let automationLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!automationLog[0]) {
                    automationLog = await client.automationLog.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (automationLog) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: automationLog }]);
                    }
                    automationLogs.push(automationLog);
                }
                else {
                    automationLogs.push(automationLog[0]);
                }
            }
            else {
                automationLogs.push(null);
            }
        }));
        return automationLogs;
    }
    else {
        return [null];
    }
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
        include: include,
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
        include: include,
    });
    for (let automationLog of automationLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: automationLog.id, data: automationLog }]);
    }
    return automationLogs;
}
exports.srvcAutomationLogUpdateMany = srvcAutomationLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hdXRvbWF0aW9uTG9nLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hdXRvbWF0aW9uTG9nLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFHckMsSUFBSSxPQUFPLEdBQUc7SUFDYixlQUFlLEVBQUUsSUFBSTtJQUNyQixPQUFPLEVBQUUsSUFBSTtJQUNiLEtBQUssRUFBRSxJQUFJO0lBQ1gsT0FBTyxFQUFFLElBQUk7Q0FDYixDQUFDO0FBRUY7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUFDLEtBQTZDLEVBQUUsVUFBc0M7SUFDbEksSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxhQUFhLEdBQUcsTUFBTSxNQUFNLENBQUMsYUFBYSxDQUFDLE1BQU0sQ0FBQztRQUNyRCxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGFBQWEsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUMzRSxPQUFPLGFBQWEsQ0FBQztBQUN0QixDQUFDO0FBUkQsMERBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsMkJBQTJCLENBQUMsS0FBaUQsRUFBRSxVQUFzQztJQUMxSSxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQzdDLElBQUksS0FBSyxHQUFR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