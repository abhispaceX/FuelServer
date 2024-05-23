"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcServiceLogUpdateMany = exports.srvcServiceLogUpdate = exports.srvcServiceLogReadMany = exports.srvcServiceLogReadFirstorThrow = exports.srvcServiceLogReadFirst = exports.srvcServiceLogReadManyById = exports.srvcServiceLogReadById = exports.srvcServiceLogRead = exports.srvcServiceLogDeleteMany = exports.srvcServiceLogDelete = exports.srvcServiceLogCreateMany = exports.srvcServiceLogCreate = exports.srvcServiceLogCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    MaintenanceReports: true,
    ServiceStaff: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
        },
    },
};
function srvcServiceLogCacheByObject(serviceLogs) {
    if (serviceLogs) {
        serviceLogs.map((e) => {
            if (e?.id) {
                prisma_1.postgres.serviceLog
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((serviceLog) => {
                    if (serviceLog)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceLog_" + serviceLog.id, data: serviceLog }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "serviceLog_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcServiceLogCacheByObject = srvcServiceLogCacheByObject;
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceLog_" + serviceLog.id, data: serviceLog }]);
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
        include: include,
    });
    for (let serviceLog of serviceLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceLog_" + serviceLog.id, data: serviceLog }]);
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "serviceLog_" + serviceLog.id }]);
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
        include: include,
    });
    await client.serviceLog.deleteMany(query);
    for (let serviceLog of serviceLogs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "serviceLog_" + serviceLog.id }]);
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let serviceLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "serviceLog_" + id }]);
        if (!serviceLog[0]) {
            serviceLog = await client.serviceLog.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (serviceLog) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceLog_" + id, data: serviceLog }]);
            }
            return serviceLog;
        }
        else {
            return serviceLog[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let serviceLogs = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let serviceLog = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "serviceLog_" + id }]);
                if (!serviceLog[0]) {
                    serviceLog = await client.serviceLog.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (serviceLog) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceLog_" + id, data: serviceLog }]);
                    }
                    serviceLogs.push(serviceLog);
                }
                else {
                    serviceLogs.push(serviceLog[0]);
                }
            }
            else {
                serviceLogs.push(null);
            }
        }));
        return serviceLogs;
    }
    else {
        return [null];
    }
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceLog_" + serviceLog.id, data: serviceLog }]);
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
        include: include,
    });
    for (let serviceLog of serviceLogs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceLog_" + serviceLog.id, data: serviceLog }]);
    }
    return serviceLogs;
}
exports.srvcServiceLogUpdateMany = srvcServiceLogUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZXJ2aWNlTG9nLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZXJ2aWNlTG9nLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFvQnJDLElBQUksT0FBTyxHQUFHO0lBQ2Isa0JBQWtCLEVBQUUsSUFBSTtJQUN4QixZQUFZLEVBQUU7UUFDYixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFNBQVMsRUFBRSxJQUFJO1lBQ2YsUUFBUSxFQUFFLElBQUk7U0FDZDtLQUNEO0NBQ0QsQ0FBQztBQUVGLFNBQWdCLDJCQUEyQixDQUFDLFdBQWtCO0lBQzdELElBQUksV0FBVyxFQUFFLENBQUM7UUFDakIsV0FBVyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzFCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsVUFBVTtxQkFDakIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsVUFBVSxFQUFFLEVBQUU7b0JBQ3BCLElBQUksVUFBVTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsYUFBYSxHQUFHLFVBQVUsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFVBQVUsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ2hHLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxhQUFhLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDakUsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxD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