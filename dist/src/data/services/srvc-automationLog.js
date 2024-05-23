"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAutomationLogUpdateMany = exports.srvcAutomationLogUpdate = exports.srvcAutomationLogReadMany = exports.srvcAutomationLogReadFirstorThrow = exports.srvcAutomationLogReadFirst = exports.srvcAutomationLogReadManyById = exports.srvcAutomationLogReadById = exports.srvcAutomationLogRead = exports.srvcAutomationLogDeleteMany = exports.srvcAutomationLogDelete = exports.srvcAutomationLogCreateMany = exports.srvcAutomationLogCreate = exports.srvcAutomationLogCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ActionSequences: {
        select: {
            id: true,
            ActionId: true,
        },
    },
    Routine: true,
    Scene: true,
    Trigger: true,
};
function srvcAutomationLogCacheByObject(automationLogs) {
    if (automationLogs) {
        automationLogs.map((e) => {
            if (e?.id) {
                prisma_1.postgres.automationLog
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((automationLog) => {
                    if (automationLog)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "automationLog_" + e.id, data: automationLog }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "automationLog_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcAutomationLogCacheByObject = srvcAutomationLogCacheByObject;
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "automationLog_" + automationLog.id, data: automationLog }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "automationLog_" + automationLog.id, data: automationLog }]);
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
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "automationLog_" + automationLog.id }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "automationLog_" + automationLog.id }]);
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
        let automationLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "automationLog_" + id }]);
        if (!automationLog[0]) {
            automationLog = await client.automationLog.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (automationLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "automationLog_" + id, data: automationLog }]);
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
                let automationLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "automationLog_" + id }]);
                if (!automationLog[0]) {
                    automationLog = await client.automationLog.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (automationLog) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "automationLog_" + id, data: automationLog }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "automationLog_" + automationLog.id, data: automationLog }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "automationLog_" + automationLog.id, data: automationLog }]);
    }
    return automationLogs;
}
exports.srvcAutomationLogUpdateMany = srvcAutomationLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hdXRvbWF0aW9uTG9nLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hdXRvbWF0aW9uTG9nLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFrQ3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsZUFBZSxFQUFFO1FBQ2hCLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsUUFBUSxFQUFFLElBQUk7U0FDZDtLQUNEO0lBQ0QsT0FBTyxFQUFFLElBQUk7SUFDYixLQUFLLEVBQUUsSUFBSTtJQUNYLE9BQU8sRUFBRSxJQUFJO0NBQ2IsQ0FBQztBQUVGLFNBQWdCLDhCQUE4QixDQUFDLGNBQW1CO0lBQ2pFLElBQUksY0FBYyxFQUFFLENBQUM7UUFDcEIsY0FBYyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzdCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsYUFBYTtxQkFDcEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsYUFBYSxFQUFFLEVBQUU7b0JBQ3ZCLElBQUksYUFBYTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZ0JBQWdCLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsYUFBYSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDaEcsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGdCQUFnQixHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ3BFLENBQUMsQ0FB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