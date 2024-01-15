"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcServiceLogUpdateMany = exports.srvcServiceLogUpdate = exports.srvcServiceLogReadMany = exports.srvcServiceLogReadFirstorThrow = exports.srvcServiceLogReadFirst = exports.srvcServiceLogReadManyById = exports.srvcServiceLogReadById = exports.srvcServiceLogRead = exports.srvcServiceLogDeleteMany = exports.srvcServiceLogDelete = exports.srvcServiceLogCreateMany = exports.srvcServiceLogCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    MaintenanceReports: true,
    ServiceStaff: true,
};
/**
 * Creates an serviceLog and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceLogCreateArgs} query - An object containing serviceLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcServiceLogCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceLog = await client.serviceLog.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: serviceLog.id, data: serviceLog }]);
    return serviceLog;
}
exports.srvcServiceLogCreate = srvcServiceLogCreate;
/**
 * Creates an serviceLog and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceLogCreateManyArgs} query - An object containing serviceLog and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceLog.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcServiceLogCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.serviceLog.createMany(query);
    let where = query.data;
    let serviceLogs = await client.serviceLog.findMany({
        where: where,
        include: include
    });
    for (let serviceLog of serviceLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: serviceLog.id, data: serviceLog }]);
    }
    return serviceLogs;
}
exports.srvcServiceLogCreateMany = srvcServiceLogCreateMany;
/**
 * Deletes an serviceLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceLogDeleteArgs} query - An object containing information related to the serviceLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceLog if successful.
 * @throws {Error} - If the serviceLog or associated entities are not found or the operation is not valid.
 */
async function srvcServiceLogDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceLog = await client.serviceLog.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: serviceLog.id }]);
    return serviceLog;
}
exports.srvcServiceLogDelete = srvcServiceLogDelete;
/**
 * Deletes an serviceLog, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceLogDeleteManyArgs} query - An object containing information related to the serviceLog to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceLog if successful.
 * @throws {Error} - If the serviceLog or associated entities are not found or the operation is not valid.
 */
async function srvcServiceLogDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceLogs = await client.serviceLog.findMany({
        where: query.where,
        include: include
    });
    await client.serviceLog.deleteMany(query);
    for (let serviceLog of serviceLogs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: serviceLog.id }]);
    }
    return serviceLogs;
}
exports.srvcServiceLogDeleteMany = srvcServiceLogDeleteMany;
/**
 * Finds and retrieves an serviceLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceLogFindUniqueArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceLogRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.serviceLog.findUnique(query);
}
exports.srvcServiceLogRead = srvcServiceLogRead;
/**
 * Finds and retrieves an serviceLog from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceLogReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!serviceLog[0]) {
        serviceLog = await client.serviceLog.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (serviceLog) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: serviceLog }]);
        }
        return serviceLog;
    }
    return serviceLog[0];
}
exports.srvcServiceLogReadById = srvcServiceLogReadById;
/**
 * Finds and retrieves serviceLogs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceLogReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceLogs = [];
    await Promise.all(ids.map(async (id) => {
        let serviceLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!serviceLog[0]) {
            serviceLog = await client.serviceLog.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (serviceLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: serviceLog }]);
            }
            serviceLogs.push(serviceLog);
        }
        else {
            serviceLogs.push(serviceLog[0]);
        }
    }));
    return serviceLogs;
}
exports.srvcServiceLogReadManyById = srvcServiceLogReadManyById;
/**
 * Finds and retrieves first serviceLog from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceLogFindFirstArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceLogReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.serviceLog.findFirst(query);
}
exports.srvcServiceLogReadFirst = srvcServiceLogReadFirst;
/**
 * Finds and retrieves first serviceLog from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ServiceLogFindFirstOrThrowArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceLogReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.serviceLog.findFirstOrThrow(query);
}
exports.srvcServiceLogReadFirstorThrow = srvcServiceLogReadFirstorThrow;
/**
 * Finds and retrieves serviceLogs from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceLogFindManyArgs} query - An object containing search criteria and options for serviceLog retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceLogs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceLogReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.serviceLog.findMany(query);
}
exports.srvcServiceLogReadMany = srvcServiceLogReadMany;
/**
 * Updates a serviceLog in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceLogUpdateArgs} query - An object containing information for updating the serviceLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcServiceLogUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceLog = await client.serviceLog.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: serviceLog.id, data: serviceLog }]);
    return serviceLog;
}
exports.srvcServiceLogUpdate = srvcServiceLogUpdate;
/**
 * Updates serviceLogs in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceLogUpdateManyArgs} query - An object containing information for updating the serviceLog.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceLog if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcServiceLogUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.serviceLog.updateMany(query);
    let serviceLogs = await client.serviceLog.findMany({
        where: query.where,
        include: include
    });
    for (let serviceLog of serviceLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: serviceLog.id, data: serviceLog }]);
    }
    return serviceLogs;
}
exports.srvcServiceLogUpdateMany = srvcServiceLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZXJ2aWNlTG9nLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZXJ2aWNlTG9nLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFLckMsSUFBSSxPQUFPLEdBQUc7SUFDVixrQkFBa0IsRUFBRSxJQUFJO0lBQ3hCLFlBQVksRUFBRSxJQUFJO0NBQ3JCLENBQUE7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsb0JBQW9CLENBQUUsS0FBMEMsRUFBRSxVQUFzQztJQUM3SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLFVBQVUsR0FBRyxNQUFNLE1BQU0sQ0FBQyxVQUFVLENBQUMsTUFBTSxDQUFDO1FBQy9DLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsVUFBVSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsVUFBVSxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQ2xFLE9BQU8sVUFBVSxDQUFBO0FBQ2xCLENBQUM7QUFSRCxvREFRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx3QkFBd0IsQ0FBRSxLQUE4QyxFQUFFLFVBQXNDO0lBQ3JJLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLFVBQVUsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDMUMsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFDLElBQUksQ0FBQTtJQUMzQixJQUFJLFdBQVcsR0FBRyxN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