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