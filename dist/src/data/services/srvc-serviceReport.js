"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcServiceReportUpdateMany = exports.srvcServiceReportUpdate = exports.srvcServiceReportReadMany = exports.srvcServiceReportReadFirstorThrow = exports.srvcServiceReportReadFirst = exports.srvcServiceReportReadManyById = exports.srvcServiceReportReadById = exports.srvcServiceReportRead = exports.srvcServiceReportDeleteMany = exports.srvcServiceReportDelete = exports.srvcServiceReportCreateMany = exports.srvcServiceReportCreate = exports.srvcServiceReportCacheByObject = exports.serviceReportInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.serviceReportInclude = {
    select: {
        id: true,
        projectId: true,
    },
};
let include = {
    Document: index_1.documentInclude,
    MaintenanceReports: true,
    Project: index_1.projectInclude,
    Ticket: index_1.ticketInclude,
    User: index_1.userInclude,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZXJ2aWNlUmVwb3J0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZXJ2aWNlUmVwb3J0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQVVpQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBUXhCLFFBQUEsb0JBQW9CLEdBQUc7SUFDbkMsTUFBTSxFQUFFO1FBQ1AsRUFBRSxFQUFFLElBQUk7UUFDUixTQUFTLEVBQUUsSUFBSTtLQUNmO0NBQ0QsQ0FBQztBQXlDRixJQUFJLE9BQU8sR0FBRztJQUNiLFFBQVEsRUFBRSx1QkFBZTtJQUN6QixrQkFBa0IsRUFBRSxJQUFJO0lBQ3hCLE9BQU8sRUFBRSxzQkFBYztJQUN2QixNQUFNLEVBQUUscUJBQWE7SUFDckIsSUFBSSxFQUFFLG1CQUFXO0NBQ2pCLENBQUM7QUFFRixTQUFnQiw4QkFBOEIsQ0FBQyxjQUFxQjtJQUNuRSxJQUFJLGNBQWMsRUFBRSxDQUFDO1FBQ3BCLGNBQWMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUM3QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLGFBQWE7cUJBQ3BCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGFBQWEsRUFBRSxFQUFFO29CQUN2QixJQUFJLGFBQWE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGdCQUFnQixHQUFHLGFBQWEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGFBQWEsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzVHLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxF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