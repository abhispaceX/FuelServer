"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcServiceReportUpdateMany = exports.srvcServiceReportUpdate = exports.srvcServiceReportReadMany = exports.srvcServiceReportReadFirstorThrow = exports.srvcServiceReportReadFirst = exports.srvcServiceReportReadManyById = exports.srvcServiceReportReadById = exports.srvcServiceReportRead = exports.srvcServiceReportDeleteMany = exports.srvcServiceReportDelete = exports.srvcServiceReportCreateMany = exports.srvcServiceReportCreate = exports.srvcServiceReportCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Document: {
        select: {
            id: true,
            name: true,
        },
    },
    MaintenanceReports: true,
    Project: {
        select: {
            id: true,
            name: true,
            pricingPolicyId: true,
            organizationId: true,
        },
    },
    Ticket: {
        select: {
            id: true,
            userId: true,
            DeviceId: true,
        },
    },
    User: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
        },
    },
};
function srvcServiceReportCacheByObject(serviceReports) {
    if (serviceReports) {
        serviceReports.map((e) => {
            if (e?.id) {
                prisma_1.postgres.serviceReport
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((serviceReport) => {
                    if (serviceReport)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceReport_" + serviceReport.id, data: serviceReport }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "serviceReport_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcServiceReportCacheByObject = srvcServiceReportCacheByObject;
/**
 * Creates an serviceReport and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceReportCreateArgs} query - An object containing serviceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcServiceReportCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceReport = await client.serviceReport.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceReport_" + serviceReport.id, data: serviceReport }]);
    return serviceReport;
}
exports.srvcServiceReportCreate = srvcServiceReportCreate;
/**
 * Creates an serviceReport and an associated account in a database.
 *
 * @param {postgresPrisma.ServiceReportCreateManyArgs} query - An object containing serviceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created serviceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcServiceReportCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.serviceReport.createMany(query);
    let where = query.data;
    let serviceReports = await client.serviceReport.findMany({
        where: where,
        include: include,
    });
    for (let serviceReport of serviceReports) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceReport_" + serviceReport.id, data: serviceReport }]);
    }
    return serviceReports;
}
exports.srvcServiceReportCreateMany = srvcServiceReportCreateMany;
/**
 * Deletes an serviceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceReportDeleteArgs} query - An object containing information related to the serviceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceReport if successful.
 * @throws {Error} - If the serviceReport or associated entities are not found or the operation is not valid.
 */
async function srvcServiceReportDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceReport = await client.serviceReport.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "serviceReport_" + serviceReport.id }]);
    return serviceReport;
}
exports.srvcServiceReportDelete = srvcServiceReportDelete;
/**
 * Deletes an serviceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ServiceReportDeleteManyArgs} query - An object containing information related to the serviceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted serviceReport if successful.
 * @throws {Error} - If the serviceReport or associated entities are not found or the operation is not valid.
 */
async function srvcServiceReportDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceReports = await client.serviceReport.findMany({
        where: query.where,
        include: include,
    });
    await client.serviceReport.deleteMany(query);
    for (let serviceReport of serviceReports) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "serviceReport_" + serviceReport.id }]);
    }
    return serviceReports;
}
exports.srvcServiceReportDeleteMany = srvcServiceReportDeleteMany;
/**
 * Finds and retrieves an serviceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceReportFindUniqueArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceReportRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.serviceReport.findUnique(query);
}
exports.srvcServiceReportRead = srvcServiceReportRead;
/**
 * Finds and retrieves an serviceReport from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceReportReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let serviceReport = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "serviceReport_" + id }]);
        if (!serviceReport[0]) {
            serviceReport = await client.serviceReport.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (serviceReport) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceReport_" + id, data: serviceReport }]);
            }
            return serviceReport;
        }
        else {
            return serviceReport[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcServiceReportReadById = srvcServiceReportReadById;
/**
 * Finds and retrieves serviceReports from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceReportReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let serviceReports = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let serviceReport = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "serviceReport_" + id }]);
                if (!serviceReport[0]) {
                    serviceReport = await client.serviceReport.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (serviceReport) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceReport_" + id, data: serviceReport }]);
                    }
                    serviceReports.push(serviceReport);
                }
                else {
                    serviceReports.push(serviceReport[0]);
                }
            }
            else {
                serviceReports.push(null);
            }
        }));
        return serviceReports;
    }
    else {
        return [null];
    }
}
exports.srvcServiceReportReadManyById = srvcServiceReportReadManyById;
/**
 * Finds and retrieves first serviceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceReportFindFirstArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceReportReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.serviceReport.findFirst(query);
}
exports.srvcServiceReportReadFirst = srvcServiceReportReadFirst;
/**
 * Finds and retrieves first serviceReport from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ServiceReportFindFirstOrThrowArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceReportReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.serviceReport.findFirstOrThrow(query);
}
exports.srvcServiceReportReadFirstorThrow = srvcServiceReportReadFirstorThrow;
/**
 * Finds and retrieves serviceReports from a database based on specified criteria.
 *
 * @param {postgresPrisma.ServiceReportFindManyArgs} query - An object containing search criteria and options for serviceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of serviceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcServiceReportReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.serviceReport.findMany(query);
}
exports.srvcServiceReportReadMany = srvcServiceReportReadMany;
/**
 * Updates a serviceReport in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceReportUpdateArgs} query - An object containing information for updating the serviceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcServiceReportUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceReport = await client.serviceReport.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceReport_" + serviceReport.id, data: serviceReport }]);
    return serviceReport;
}
exports.srvcServiceReportUpdate = srvcServiceReportUpdate;
/**
 * Updates serviceReports in a database based on the provided data.
 *
 * @param {postgresPrisma.ServiceReportUpdateManyArgs} query - An object containing information for updating the serviceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated serviceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcServiceReportUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.serviceReport.updateMany(query);
    let serviceReports = await client.serviceReport.findMany({
        where: query.where,
        include: include,
    });
    for (let serviceReport of serviceReports) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "serviceReport_" + serviceReport.id, data: serviceReport }]);
    }
    return serviceReports;
}
exports.srvcServiceReportUpdateMany = srvcServiceReportUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZXJ2aWNlUmVwb3J0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZXJ2aWNlUmVwb3J0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUF1Q3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsUUFBUSxFQUFFO1FBQ1QsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtTQUNWO0tBQ0Q7SUFDRCxrQkFBa0IsRUFBRSxJQUFJO0lBQ3hCLE9BQU8sRUFBRTtRQUNSLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixlQUFlLEVBQUUsSUFBSTtZQUNyQixjQUFjLEVBQUUsSUFBSTtTQUNwQjtLQUNEO0lBQ0QsTUFBTSxFQUFFO1FBQ1AsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixNQUFNLEVBQUUsSUFBSTtZQUNaLFFBQVEsRUFBRSxJQUFJO1NBQ2Q7S0FDRDtJQUNELElBQUksRUFBRTtRQUNMLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsU0FBUyxFQUFFLElBQUk7WUFDZixRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0Q7Q0FDRCxDQUFDO0FBRUYsU0FBZ0IsOEJBQThCLENBQUMsY0FBcUI7SUFDbkUsSUFBSSxjQUFjLEVBQUUsQ0FBQztRQUNwQixjQUFjLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDN0IsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxhQUFhO3FCQUNwQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFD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