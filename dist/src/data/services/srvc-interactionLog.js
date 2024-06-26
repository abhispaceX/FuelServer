"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcInteractionLogUpdateMany = exports.srvcInteractionLogUpdate = exports.srvcInteractionLogReadMany = exports.srvcInteractionLogReadFirstorThrow = exports.srvcInteractionLogReadFirst = exports.srvcInteractionLogReadManyById = exports.srvcInteractionLogReadById = exports.srvcInteractionLogRead = exports.srvcInteractionLogDeleteMany = exports.srvcInteractionLogDelete = exports.srvcInteractionLogCreateMany = exports.srvcInteractionLogCreate = exports.srvcInteractionLogCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Device: {
        select: {
            id: true,
            deviceName: true,
            serialNumber: true,
            itemId: true,
            organizationId: true,
            projectId: true,
        },
    },
    HighlightedActivityLog: true,
    HighlightedViewLog: true,
    HistoricActivityLog: true,
    HistoricViewLog: true,
    SessionActivityLog: true,
    SessionViewLog: true,
};
function srvcInteractionLogCacheByObject(interactionLogs) {
    if (interactionLogs) {
        interactionLogs.map((e) => {
            if (e?.id) {
                prisma_1.mongo.interactionLog
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((interactionLog) => {
                    if (interactionLog)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "interactionLog_" + interactionLog.id, data: interactionLog }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "interactionLog_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcInteractionLogCacheByObject = srvcInteractionLogCacheByObject;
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "interactionLog_" + interactionLog.id, data: interactionLog }]);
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
        include: include,
    });
    for (let interactionLog of interactionLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "interactionLog_" + interactionLog.id, data: interactionLog }]);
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "interactionLog_" + interactionLog.id }]);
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
        include: include,
    });
    await client.interactionLog.deleteMany(query);
    for (let interactionLog of interactionLogs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "interactionLog_" + interactionLog.id }]);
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
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let interactionLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "interactionLog_" + id }]);
        if (!interactionLog[0]) {
            interactionLog = await client.interactionLog.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (interactionLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "interactionLog_" + id, data: interactionLog }]);
            }
            return interactionLog;
        }
        else {
            return interactionLog[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let interactionLogs = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let interactionLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "interactionLog_" + id }]);
                if (!interactionLog[0]) {
                    interactionLog = await client.interactionLog.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (interactionLog) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "interactionLog_" + id, data: interactionLog }]);
                    }
                    interactionLogs.push(interactionLog);
                }
                else {
                    interactionLogs.push(interactionLog[0]);
                }
            }
            else {
                interactionLogs.push(null);
            }
        }));
        return interactionLogs;
    }
    else {
        return [null];
    }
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "interactionLog_" + interactionLog.id, data: interactionLog }]);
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
        include: include,
    });
    for (let interactionLog of interactionLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "interactionLog_" + interactionLog.id, data: interactionLog }]);
    }
    return interactionLogs;
}
exports.srvcInteractionLogUpdateMany = srvcInteractionLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pbnRlcmFjdGlvbkxvZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaW50ZXJhY3Rpb25Mb2cudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFrQztBQWlEbEMsSUFBSSxPQUFPLEdBQUc7SUFDYixNQUFNLEVBQUU7UUFDUCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLFlBQVksRUFBRSxJQUFJO1lBQ2xCLE1BQU0sRUFBRSxJQUFJO1lBQ1osY0FBYyxFQUFFLElBQUk7WUFDcEIsU0FBUyxFQUFFLElBQUk7U0FDZjtLQUNEO0lBQ0Qsc0JBQXNCLEVBQUUsSUFBSTtJQUM1QixrQkFBa0IsRUFBRSxJQUFJO0lBQ3hCLG1CQUFtQixFQUFFLElBQUk7SUFDekIsZUFBZSxFQUFFLElBQUk7SUFDckIsa0JBQWtCLEVBQUUsSUFBSTtJQUN4QixjQUFjLEVBQUUsSUFBSTtDQUNwQixDQUFDO0FBRUYsU0FBZ0IsK0JBQStCLENBQUMsZUFBc0I7SUFDckUsSUFBSSxlQUFlLEVBQUUsQ0FBQztRQUNyQixlQUFlLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDOUIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLGNBQWM7cUJBQ2xCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGNBQWMsRUFBRSxFQUFFO29CQUN4QixJQUFJLGNBQWM7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGlCQUFpQixHQUFHLGNBQWMsQ0FBQyxFQUFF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