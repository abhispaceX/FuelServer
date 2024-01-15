"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcDashboardUpdateMany = exports.srvcDashboardUpdate = exports.srvcDashboardReadMany = exports.srvcDashboardReadFirstorThrow = exports.srvcDashboardReadFirst = exports.srvcDashboardReadManyById = exports.srvcDashboardReadById = exports.srvcDashboardRead = exports.srvcDashboardDeleteMany = exports.srvcDashboardDelete = exports.srvcDashboardCreateMany = exports.srvcDashboardCreate = exports.srvcDashboardCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Analytics: true,
    Device: true,
    Item: true,
};
function srvcDashboardCacheByObject(dashboards) {
    if (dashboards) {
        dashboards.map((e) => {
            if (e?.id) {
                prisma_1.mongo.dashboard.findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include
                }).then(dashboards => {
                    (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: dashboards }]);
                });
            }
        });
    }
}
exports.srvcDashboardCacheByObject = srvcDashboardCacheByObject;
/**
 * Creates an dashboard and an associated account in a database.
 *
 * @param {mongoPrisma.DashboardCreateArgs} query - An object containing dashboard and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created dashboard.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcDashboardCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let dashboard = await client.dashboard.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: dashboard.id, data: dashboard }]);
    return dashboard;
}
exports.srvcDashboardCreate = srvcDashboardCreate;
/**
 * Creates an dashboard and an associated account in a database.
 *
 * @param {mongoPrisma.DashboardCreateManyArgs} query - An object containing dashboard and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created dashboard.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcDashboardCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.dashboard.createMany(query);
    let where = query.data;
    let dashboards = await client.dashboard.findMany({
        where: where,
        include: include
    });
    for (let dashboard of dashboards) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: dashboard.id, data: dashboard }]);
    }
    return dashboards;
}
exports.srvcDashboardCreateMany = srvcDashboardCreateMany;
/**
 * Deletes an dashboard, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DashboardDeleteArgs} query - An object containing information related to the dashboard to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted dashboard if successful.
 * @throws {Error} - If the dashboard or associated entities are not found or the operation is not valid.
 */
async function srvcDashboardDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let dashboard = await client.dashboard.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: dashboard.id }]);
    return dashboard;
}
exports.srvcDashboardDelete = srvcDashboardDelete;
/**
 * Deletes an dashboard, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DashboardDeleteManyArgs} query - An object containing information related to the dashboard to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted dashboard if successful.
 * @throws {Error} - If the dashboard or associated entities are not found or the operation is not valid.
 */
async function srvcDashboardDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let dashboards = await client.dashboard.findMany({
        where: query.where,
        include: include
    });
    await client.dashboard.deleteMany(query);
    for (let dashboard of dashboards) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: dashboard.id }]);
    }
    return dashboards;
}
exports.srvcDashboardDeleteMany = srvcDashboardDeleteMany;
/**
 * Finds and retrieves an dashboard from a database based on specified criteria.
 *
 * @param {mongoPrisma.DashboardFindUniqueArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDashboardRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.dashboard.findUnique(query);
}
exports.srvcDashboardRead = srvcDashboardRead;
/**
 * Finds and retrieves an dashboard from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDashboardReadById(id, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let dashboard = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!dashboard[0]) {
        dashboard = await client.dashboard.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (dashboard) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: dashboard }]);
        }
        return dashboard;
    }
    return dashboard[0];
}
exports.srvcDashboardReadById = srvcDashboardReadById;
/**
 * Finds and retrieves dashboards from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDashboardReadManyById(ids, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let dashboards = [];
    await Promise.all(ids.map(async (id) => {
        let dashboard = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!dashboard[0]) {
            dashboard = await client.dashboard.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (dashboard) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: dashboard }]);
            }
            dashboards.push(dashboard);
        }
        else {
            dashboards.push(dashboard[0]);
        }
    }));
    return dashboards;
}
exports.srvcDashboardReadManyById = srvcDashboardReadManyById;
/**
 * Finds and retrieves first dashboard from a database based on specified criteria.
 *
 * @param {mongoPrisma.DashboardFindFirstArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDashboardReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.dashboard.findFirst(query);
}
exports.srvcDashboardReadFirst = srvcDashboardReadFirst;
/**
 * Finds and retrieves first dashboard from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.DashboardFindFirstOrThrowArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDashboardReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.dashboard.findFirstOrThrow(query);
}
exports.srvcDashboardReadFirstorThrow = srvcDashboardReadFirstorThrow;
/**
 * Finds and retrieves dashboards from a database based on specified criteria.
 *
 * @param {mongoPrisma.DashboardFindManyArgs} query - An object containing search criteria and options for dashboard retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of dashboards that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDashboardReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.dashboard.findMany(query);
}
exports.srvcDashboardReadMany = srvcDashboardReadMany;
/**
 * Updates a dashboard in a database based on the provided data.
 *
 * @param {mongoPrisma.DashboardUpdateArgs} query - An object containing information for updating the dashboard.
 * @returns {Promise<Object>} - A Promise that resolves to the updated dashboard if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcDashboardUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let dashboard = await client.dashboard.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: dashboard.id, data: dashboard }]);
    return dashboard;
}
exports.srvcDashboardUpdate = srvcDashboardUpdate;
/**
 * Updates dashboards in a database based on the provided data.
 *
 * @param {mongoPrisma.DashboardUpdateManyArgs} query - An object containing information for updating the dashboard.
 * @returns {Promise<Object>} - A Promise that resolves to the updated dashboard if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcDashboardUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.dashboard.updateMany(query);
    let dashboards = await client.dashboard.findMany({
        where: query.where,
        include: include
    });
    for (let dashboard of dashboards) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: dashboard.id, data: dashboard }]);
    }
    return dashboards;
}
exports.srvcDashboardUpdateMany = srvcDashboardUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kYXNoYm9hcmQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWRhc2hib2FyZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQWtDO0FBS2xDLElBQUksT0FBTyxHQUFHO0lBQ1YsU0FBUyxFQUFFLElBQUk7SUFDZixNQUFNLEVBQUUsSUFBSTtJQUNaLElBQUksRUFBRSxJQUFJO0NBQ2IsQ0FBQTtBQUVELFNBQWdCLDBCQUEwQixDQUFDLFVBQWU7SUFDekQsSUFBRyxVQUFVLEVBQUUsQ0FBQztRQUNmLFVBQVUsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN6QixJQUFHLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDVixjQUFLLENBQUMsU0FBUyxDQUFDLFVBQVUsQ0FBQztvQkFDMUIsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQyxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsRUFBRTtvQkFDcEIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFVBQVUsRUFBQyxDQUFDLENBQUMsQ0FBQTtnQkFDMUQsQ0FBQyxDQUFDLENBQUE7WUFDSCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWZELGdFQWVDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFFLEtBQXNDLEVBQUUsT0FBZ0M7SUFDbEgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFNBQVMsR0FBRyxNQUFNLE1BQU0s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