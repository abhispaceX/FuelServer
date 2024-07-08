"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcInteractionLogUpdateMany = exports.srvcInteractionLogUpdate = exports.srvcInteractionLogReadMany = exports.srvcInteractionLogReadFirstorThrow = exports.srvcInteractionLogReadFirst = exports.srvcInteractionLogReadManyById = exports.srvcInteractionLogReadById = exports.srvcInteractionLogRead = exports.srvcInteractionLogDeleteMany = exports.srvcInteractionLogDelete = exports.srvcInteractionLogCreateMany = exports.srvcInteractionLogCreate = exports.srvcInteractionLogCacheByObject = exports.interactionLogInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.interactionLogInclude = {
    select: {
        id: true,
        deviceId: true,
    },
};
let include = {
    Device: index_1.deviceInclude,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pbnRlcmFjdGlvbkxvZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL3NlcnZpY2VzL3NydmMtaW50ZXJhY3Rpb25Mb2cudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQWdGO0FBQ2hGLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFRckIsUUFBQSxxQkFBcUIsR0FBRztJQUNwQyxNQUFNLEVBQUU7UUFDUCxFQUFFLEVBQUUsSUFBSTtRQUNSLFFBQVEsRUFBRSxJQUFJO0tBQ2Q7Q0FDRCxDQUFDO0FBK0NGLElBQUksT0FBTyxHQUFHO0lBQ2IsTUFBTSxFQUFFLHFCQUFhO0lBQ3JCLHNCQUFzQixFQUFFLElBQUk7SUFDNUIsa0JBQWtCLEVBQUUsSUFBSTtJQUN4QixtQkFBbUIsRUFBRSxJQUFJO0lBQ3pCLGVBQWUsRUFBRSxJQUFJO0lBQ3JCLGtCQUFrQixFQUFFLElBQUk7SUFDeEIsY0FBYyxFQUFFLElBQUk7Q0FDcEIsQ0FBQztBQUVGLFNBQWdCLCtCQUErQixDQUFDLGVBQXNCO0lBQ3JFLElBQUksZUFBZSxFQUFFLENBQUM7UUFDckIsZUFBZSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzlCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxjQUFjO3FCQUNsQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxjQUFjLEVBQUUsRUFBRTtvQkFDeEIsSUFBSSxjQUFjO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxpQkFBaUIsR0FBRyxjQUFjLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxjQUFjLEVBQUUsQ0FBQyxDQUFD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