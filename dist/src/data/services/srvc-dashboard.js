"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcDashboardUpdateMany = exports.srvcDashboardUpdate = exports.srvcDashboardReadMany = exports.srvcDashboardReadFirstorThrow = exports.srvcDashboardReadFirst = exports.srvcDashboardReadManyById = exports.srvcDashboardReadById = exports.srvcDashboardRead = exports.srvcDashboardDeleteMany = exports.srvcDashboardDelete = exports.srvcDashboardCreateMany = exports.srvcDashboardCreate = exports.srvcDashboardCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Analytics: true,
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
    Item: {
        select: {
            id: true,
            name: true,
            communicationPolicyId: true,
            itemTypeId: true,
            isSecure: true,
            vendorId: true,
            organizationId: true,
            gatewayId: true,
        },
    },
};
function srvcDashboardCacheByObject(dashboards) {
    if (dashboards) {
        dashboards.map((e) => {
            if (e?.id) {
                prisma_1.mongo.dashboard
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((dashboards) => {
                    (0, mw_cache_1.handleCacheData)("Write", [{ key: "dashboard_" + e.id, data: dashboards }]);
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "dashboard_" + dashboard.id, data: dashboard }]);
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
        include: include,
    });
    for (let dashboard of dashboards) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "dashboard_" + dashboard.id, data: dashboard }]);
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "dashboard_" + dashboard.id }]);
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
        include: include,
    });
    await client.dashboard.deleteMany(query);
    for (let dashboard of dashboards) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "dashboard_" + dashboard.id }]);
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
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let dashboard = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "dashboard_" + id }]);
        if (!dashboard[0]) {
            dashboard = await client.dashboard.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (dashboard) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "dashboard_" + id, data: dashboard }]);
            }
            return dashboard;
        }
        else {
            return dashboard[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let dashboards = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let dashboard = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "dashboard_" + id }]);
                if (!dashboard[0]) {
                    dashboard = await client.dashboard.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (dashboard) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "dashboard_" + id, data: dashboard }]);
                    }
                    dashboards.push(dashboard);
                }
                else {
                    dashboards.push(dashboard[0]);
                }
            }
            else {
                dashboards.push(null);
            }
        }));
        return dashboards;
    }
    else {
        return [null];
    }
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "dashboard_" + dashboard.id, data: dashboard }]);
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
        include: include,
    });
    for (let dashboard of dashboards) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "dashboard_" + dashboard.id, data: dashboard }]);
    }
    return dashboards;
}
exports.srvcDashboardUpdateMany = srvcDashboardUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kYXNoYm9hcmQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWRhc2hib2FyZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQWtDO0FBZ0JsQyxJQUFJLE9BQU8sR0FBRztJQUNiLFNBQVMsRUFBRSxJQUFJO0lBQ2YsTUFBTSxFQUFFO1FBQ1AsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixVQUFVLEVBQUUsSUFBSTtZQUNoQixZQUFZLEVBQUUsSUFBSTtZQUNsQixNQUFNLEVBQUUsSUFBSTtZQUNaLGNBQWMsRUFBRSxJQUFJO1lBQ3BCLFNBQVMsRUFBRSxJQUFJO1NBQ2Y7S0FDRDtJQUNELElBQUksRUFBRTtRQUNMLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixxQkFBcUIsRUFBRSxJQUFJO1lBQzNCLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsUUFBUSxFQUFFLElBQUk7WUFDZCxjQUFjLEVBQUUsSUFBSTtZQUNwQixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0Q7Q0FDRCxDQUFDO0FBRUYsU0FBZ0IsMEJBQTBCLENBQUMsVUFBaUI7SUFDM0QsSUFBSSxVQUFVLEVBQUUsQ0FBQztRQUNoQixVQUFVLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDekIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLFNBQVM7cUJBQ2IsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsVUFBVSxFQUFFLEVBQUU7b0JBQ3BCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxZQUFZLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsVUFBVSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUM1RSxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFDO0FBakJELGdFQWlCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FDeEMsS0FBc0MsRUFDdEMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFNBQVMsR0FBRyxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsTUFBTSxDQUFDO1FBQzdDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsWUFBWSxHQUFHLFNBQVMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUNsRixPQUFPLFNBQVMsQ0FBQztBQUNsQixDQUFDO0FBWEQsa0RBV0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQzVDLEtBQTBDLEVBQzFDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN6QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFDO0lBQzVCLElBQUksVUFBVSxHQUFHLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxRQUFRLENBQUM7UUFDaEQsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFLLElBQUksU0FBUyxJQUFJLFVBQVUsRUFBRSxDQUFDO1FBQ2xDLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxZQUFZLEdBQUcsU0FBUyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsU0FBUyxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ25GLENBQUM7SUFDRCxPQUFPLFVBQVUsQ0FBQztBQUNuQixDQUFDO0FBZkQsMERBZUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3hDLEtBQXNDLEVBQ3RDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxTQUFTLEdBQUcsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLE1BQU0sQ0FBQztRQUM3QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFlBQVksR0FBRyxTQUFTLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ2xFLE9BQU8sU0FBUyxDQUFDO0FBQ2xCLENBQUM7QUFYRCxrREFXQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FDNUMsS0FBMEMsRUFDMUMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFVBQVUsR0FBRyxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsUUFBUSxDQUFDO1FBQ2hELEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3pDLEtBQUssSUFBSSxTQUFTLElBQUksVUFBVSxFQUFFLENBQUM7UUFDbEMsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFlBQVksR0FBRyxTQUFTLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ25FLENBQUM7SUFDRCxPQUFPLFVBQVUsQ0FBQztBQUNuQixDQUFDO0FBZEQsMERBY0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQ3RDLEtBQTBDLEVBQzFDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ2pELENBQUM7QUFORCw4Q0FNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBQyxFQUFVLEVBQUUsT0FBZ0M7SUFDdkYsSUFBSSxFQUFFLEVBQUUsQ0FBQztRQUNSLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7UUFDdkMsSUFBSSxTQUFTLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsWUFBWSxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUNqRixJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDbkIsU0FBUyxHQUFHLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxVQUFVLENBQUM7Z0JBQzdDLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsRUFBRTtpQkFDTjtnQkFDRCxPQUFPLEVBQUUsT0FBTzthQUNoQixDQUFDLENBQUM7WUFDSCxJQUFJLFNBQVMsRUFBRSxDQUFDO2dCQUNmLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxZQUFZLEdBQUcsRUFBRSxFQUFFLElBQUksRUFBRSxTQUFTLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDekUsQ0FBQztZQUNELE9BQU8sU0FBUyxDQUFDO1FBQ2xCLENBQUM7YUFBTSxDQUFDO1lBQ1AsT0FBTyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDckIsQ0FBQztJQUNGLENBQUM7U0FBTSxDQUFDO1FBQ1AsT0FBTyxJQUFJLENBQUM7SUFDYixDQUFDO0FBQ0YsQ0FBQztBQXJCRCxzREFxQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUseUJBQXlCLENBQUMsR0FBYSxFQUFFLE9BQWdDO0lBQzlGLElBQUksR0FBRyxJQUFJLEdBQUcsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7UUFDM0IsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztRQUN2QyxJQUFJLFVBQVUsR0FBUSxFQUFFLENBQUM7UUFDekIsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUNoQixHQUFHLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRTtZQUNwQixJQUFJLEVBQUUsRUFBRSxDQUFDO2dCQUNSLElBQUksU0FBUyxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFlBQVksR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pGLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDbkIsU0FBUyxHQUFHLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxVQUFVLENBQUM7d0JBQzdDLEtBQUssRUFBRTs0QkFDTixFQUFFLEVBQUUsRUFBRTt5QkFDTjt3QkFDRCxPQUFPLEVBQUUsT0FBTztxQkFDaEIsQ0FBQyxDQUFDO29CQUNILElBQUksU0FBUyxFQUFFLENBQUM7d0JBQ2YsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFlBQVksR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQztvQkFDekUsQ0FBQztvQkFDRCxVQUFVLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDO2dCQUM1QixDQUFDO3FCQUFNLENBQUM7b0JBQ1AsVUFBVSxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDL0IsQ0FBQztZQUNGLENBQUM7aUJBQU0sQ0FBQztnQkFDUCxVQUFVLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3ZCLENBQUM7UUFDRixDQUFDLENBQUMsQ0FDRixDQUFDO1FBQ0YsT0FBTyxVQUFVLENBQUM7SUFDbkIsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDZixDQUFDO0FBQ0YsQ0FBQztBQS9CRCw4REErQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsc0JBQXNCLENBQzNDLEtBQXlDLEVBQ3pDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ2hELENBQUM7QUFORCx3REFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSw2QkFBNkIsQ0FDbEQsS0FBZ0QsRUFDaEQsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxnQkFBZ0IsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN2RCxDQUFDO0FBTkQsc0VBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQzFDLEtBQXdDLEVBQ3hDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQy9DLENBQUM7QUFORCxzREFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FDeEMsS0FBc0MsRUFDdEMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFNBQVMsR0FBRyxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsTUFBTSxDQUFDO1FBQzdDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFlBQVksR0FBRyxTQUFTLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxTQUFTLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDbEYsT0FBTyxTQUFTLENBQUM7QUFDbEIsQ0FBQztBQVpELGtEQVlDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUM1QyxLQUEwQyxFQUMxQyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDekMsSUFBSSxVQUFVLEdBQUcsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQztRQUNoRCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLFNBQVMsSUFBSSxVQUFVLEVBQUUsQ0FBQztRQUNsQyxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsWUFBWSxHQUFHLFNBQVMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUNuRixDQUFDO0lBQ0QsT0FBTyxVQUFVLENBQUM7QUFDbkIsQ0FBQztBQWRELDBEQWNDIn0=