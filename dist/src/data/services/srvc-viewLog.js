"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcViewLogUpdateMany = exports.srvcViewLogUpdate = exports.srvcViewLogReadMany = exports.srvcViewLogReadFirstorThrow = exports.srvcViewLogReadFirst = exports.srvcViewLogReadManyById = exports.srvcViewLogReadById = exports.srvcViewLogRead = exports.srvcViewLogDeleteMany = exports.srvcViewLogDelete = exports.srvcViewLogCreateMany = exports.srvcViewLogCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    HighlightedViews: true,
    HistoricViewLogs: true,
    SessionViewLogs: true,
};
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: viewLog.id, data: viewLog }]);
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
        include: include
    });
    for (let viewLog of viewLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: viewLog.id, data: viewLog }]);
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: viewLog.id }]);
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
        include: include
    });
    await client.viewLog.deleteMany(query);
    for (let viewLog of viewLogs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: viewLog.id }]);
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let viewLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!viewLog[0]) {
        viewLog = await client.viewLog.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (viewLog) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: viewLog }]);
        }
        return viewLog;
    }
    return viewLog[0];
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let viewLogs = [];
    await Promise.all(ids.map(async (id) => {
        let viewLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!viewLog[0]) {
            viewLog = await client.viewLog.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (viewLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: viewLog }]);
            }
            viewLogs.push(viewLog);
        }
        else {
            viewLogs.push(viewLog[0]);
        }
    }));
    return viewLogs;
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: viewLog.id, data: viewLog }]);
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
        include: include
    });
    for (let viewLog of viewLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: viewLog.id, data: viewLog }]);
    }
    return viewLogs;
}
exports.srvcViewLogUpdateMany = srvcViewLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy12aWV3TG9nLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy12aWV3TG9nLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFLbEMsSUFBSSxPQUFPLEdBQUc7SUFDVixnQkFBZ0IsRUFBRSxJQUFJO0lBQ3RCLGdCQUFnQixFQUFFLElBQUk7SUFDdEIsZUFBZSxFQUFFLElBQUk7Q0FDeEIsQ0FBQTtBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FBRSxLQUFvQyxFQUFFLE9BQWdDO0lBQzlHLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQztRQUN6QyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTtJQUM1RCxPQUFPLE9BQU8sQ0FBQTtBQUNmLENBQUM7QUFSRCw4Q0FRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBRSxLQUF3QyxFQUFFLE9BQWdDO0lBQ3RILElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN2QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFBO0lBQzNCLElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUM7UUFDNUMsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFJLElBQUksT0FBTyxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQzdCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDN0QsQ0FBQztJQUNELE9BQU8sUUFBUSxDQUFBO0FBQ2hCLENBQUM7QUFaRCxzREFZQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FBRSxLQUFvQyxFQUFFLE9BQWdDO0lBQzlHLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQztRQUN6QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUMsQ0FBQyxDQUFDLENBQUM7SUFDL0MsT0FBTyxPQUFPLENBQUE7QUFDZixDQUFDO0FBUkQsOENBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUUsS0FBd0MsRUFBRSxPQUFnQztJQUN0SCxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUM7UUFDNUMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDdkMsS0FBSSxJQUFJLE9BQU8sSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUM3QixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBQyxDQUFDLENBQUMsQ0FBQTtJQUMvQyxDQUFDO0lBQ0QsT0FBTyxRQUFRLENBQUE7QUFDaEIsQ0FBQztBQVhELHNEQVdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGVBQWUsQ0FBRSxLQUF3QyxFQUFFLE9BQWdDO0lBQ2hILElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQy9DLENBQUM7QUFIRCwwQ0FHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FBRSxFQUFVLEVBQUUsT0FBZ0M7SUFDdEYsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLE9BQU8sR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxFQUFFLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDN0QsSUFBRyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBQyxDQUFDO1FBQ2YsT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUM7WUFDekMsS0FBSyxFQUFFO2dCQUNOLEVBQUUsRUFBRSxFQUFFO2FBQ047WUFDRCxPQUFPLEVBQUUsT0FBTztTQUNoQixDQUFDLENBQUM7UUFDSCxJQUFHLE9BQU8sRUFBQyxDQUFDO1lBQ1gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO1FBQ3JELENBQUM7UUFDRCxPQUFPLE9BQU8sQ0FBQTtJQUNmLENBQUM7SUFDRCxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQTtBQUNsQixDQUFDO0FBaEJELGtEQWdCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FBRSxHQUFhLEVBQUUsT0FBZ0M7SUFDN0YsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFFBQVEsR0FBUSxFQUFFLENBQUE7SUFDdEIsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO1FBQ3RDLElBQUksT0FBTyxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLEVBQUUsRUFBQyxDQUFDLENBQUMsQ0FBQTtRQUM3RCxJQUFHLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFDLENBQUM7WUFDZixPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQztnQkFDekMsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxFQUFFO2lCQUNOO2dCQUNELE9BQU8sRUFBRSxPQUFPO2FBQ2hCLENBQUMsQ0FBQztZQUNILElBQUcsT0FBTyxFQUFDLENBQUM7Z0JBQ1gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO1lBQ3JELENBQUM7WUFDRCxRQUFRLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFBO1FBQ3ZCLENBQUM7YUFDSSxDQUFDO1lBQ0wsUUFBUSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQTtRQUMxQixDQUFDO0lBQ0YsQ0FBQyxDQUFDLENBQUMsQ0FBQztJQUNKLE9BQU8sUUFBUSxDQUFBO0FBQ2hCLENBQUM7QUF0QkQsMERBc0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUFFLEtBQXVDLEVBQUUsT0FBZ0M7SUFDcEgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDOUMsQ0FBQztBQUhELG9EQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDJCQUEyQixDQUFFLEtBQThDLEVBQUUsT0FBZ0M7SUFDbEksSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxnQkFBZ0IsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNyRCxDQUFDO0FBSEQsa0VBR0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQUUsS0FBc0MsRUFBRSxPQUFnQztJQUNsSCxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE9BQU8sTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUM3QyxDQUFDO0FBSEQsa0RBR0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUUsS0FBb0MsRUFBRSxPQUFnQztJQUM5RyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUM7UUFDekMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzVELE9BQU8sT0FBTyxDQUFBO0FBQ2YsQ0FBQztBQVRELDhDQVNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFFLEtBQXdDLEVBQUUsT0FBZ0M7SUFDdEgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3ZDLElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUM7UUFDNUMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILEtBQUksSUFBSSxPQUFPLElBQUksUUFBUSxFQUFFLENBQUM7UUFDN0IsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTtJQUM3RCxDQUFDO0lBQ0QsT0FBTyxRQUFRLENBQUE7QUFDaEIsQ0FBQztBQVhELHNEQVdDIn0=