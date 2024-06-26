"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcMaintenanceReportUpdateMany = exports.srvcMaintenanceReportUpdate = exports.srvcMaintenanceReportReadMany = exports.srvcMaintenanceReportReadFirstorThrow = exports.srvcMaintenanceReportReadFirst = exports.srvcMaintenanceReportReadManyById = exports.srvcMaintenanceReportReadById = exports.srvcMaintenanceReportRead = exports.srvcMaintenanceReportDeleteMany = exports.srvcMaintenanceReportDelete = exports.srvcMaintenanceReportCreateMany = exports.srvcMaintenanceReportCreate = exports.srvcMaintenanceReportCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Document: index_1.documentInclude,
    ServiceLog: index_1.serviceLogInclude,
    ServiceReport: index_1.serviceReportInclude,
};
function srvcMaintenanceReportCacheByObject(maintenanceReports) {
    if (maintenanceReports) {
        maintenanceReports.map((e) => {
            if (e?.id) {
                prisma_1.postgres.maintenanceReport
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((maintenanceReport) => {
                    if (maintenanceReport)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "maintenanceReport_" + maintenanceReport.id, data: maintenanceReport }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "maintenanceReport_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcMaintenanceReportCacheByObject = srvcMaintenanceReportCacheByObject;
/**
 * Creates an maintenanceReport and an associated account in a database.
 *
 * @param {postgresPrisma.MaintenanceReportCreateArgs} query - An object containing maintenanceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created maintenanceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcMaintenanceReportCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let maintenanceReport = await client.maintenanceReport.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "maintenanceReport_" + maintenanceReport.id, data: maintenanceReport }]);
    return maintenanceReport;
}
exports.srvcMaintenanceReportCreate = srvcMaintenanceReportCreate;
/**
 * Creates an maintenanceReport and an associated account in a database.
 *
 * @param {postgresPrisma.MaintenanceReportCreateManyArgs} query - An object containing maintenanceReport and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created maintenanceReport.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcMaintenanceReportCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.maintenanceReport.createMany(query);
    let where = query.data;
    let maintenanceReports = await client.maintenanceReport.findMany({
        where: where,
        include: include,
    });
    for (let maintenanceReport of maintenanceReports) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "maintenanceReport_" + maintenanceReport.id, data: maintenanceReport }]);
    }
    return maintenanceReports;
}
exports.srvcMaintenanceReportCreateMany = srvcMaintenanceReportCreateMany;
/**
 * Deletes an maintenanceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.MaintenanceReportDeleteArgs} query - An object containing information related to the maintenanceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted maintenanceReport if successful.
 * @throws {Error} - If the maintenanceReport or associated entities are not found or the operation is not valid.
 */
async function srvcMaintenanceReportDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let maintenanceReport = await client.maintenanceReport.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "maintenanceReport_" + maintenanceReport.id }]);
    return maintenanceReport;
}
exports.srvcMaintenanceReportDelete = srvcMaintenanceReportDelete;
/**
 * Deletes an maintenanceReport, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.MaintenanceReportDeleteManyArgs} query - An object containing information related to the maintenanceReport to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted maintenanceReport if successful.
 * @throws {Error} - If the maintenanceReport or associated entities are not found or the operation is not valid.
 */
async function srvcMaintenanceReportDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let maintenanceReports = await client.maintenanceReport.findMany({
        where: query.where,
        include: include,
    });
    await client.maintenanceReport.deleteMany(query);
    for (let maintenanceReport of maintenanceReports) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "maintenanceReport_" + maintenanceReport.id }]);
    }
    return maintenanceReports;
}
exports.srvcMaintenanceReportDeleteMany = srvcMaintenanceReportDeleteMany;
/**
 * Finds and retrieves an maintenanceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.MaintenanceReportFindUniqueArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMaintenanceReportRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.maintenanceReport.findUnique(query);
}
exports.srvcMaintenanceReportRead = srvcMaintenanceReportRead;
/**
 * Finds and retrieves an maintenanceReport from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMaintenanceReportReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let maintenanceReport = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "maintenanceReport_" + id }]);
        if (!maintenanceReport[0]) {
            maintenanceReport = await client.maintenanceReport.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (maintenanceReport) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "maintenanceReport_" + id, data: maintenanceReport }]);
            }
            return maintenanceReport;
        }
        else {
            return maintenanceReport[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcMaintenanceReportReadById = srvcMaintenanceReportReadById;
/**
 * Finds and retrieves maintenanceReports from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMaintenanceReportReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let maintenanceReports = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let maintenanceReport = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "maintenanceReport_" + id }]);
                if (!maintenanceReport[0]) {
                    maintenanceReport = await client.maintenanceReport.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (maintenanceReport) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "maintenanceReport_" + id, data: maintenanceReport }]);
                    }
                    maintenanceReports.push(maintenanceReport);
                }
                else {
                    maintenanceReports.push(maintenanceReport[0]);
                }
            }
            else {
                maintenanceReports.push(null);
            }
        }));
        return maintenanceReports;
    }
    else {
        return [null];
    }
}
exports.srvcMaintenanceReportReadManyById = srvcMaintenanceReportReadManyById;
/**
 * Finds and retrieves first maintenanceReport from a database based on specified criteria.
 *
 * @param {postgresPrisma.MaintenanceReportFindFirstArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMaintenanceReportReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.maintenanceReport.findFirst(query);
}
exports.srvcMaintenanceReportReadFirst = srvcMaintenanceReportReadFirst;
/**
 * Finds and retrieves first maintenanceReport from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.MaintenanceReportFindFirstOrThrowArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMaintenanceReportReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.maintenanceReport.findFirstOrThrow(query);
}
exports.srvcMaintenanceReportReadFirstorThrow = srvcMaintenanceReportReadFirstorThrow;
/**
 * Finds and retrieves maintenanceReports from a database based on specified criteria.
 *
 * @param {postgresPrisma.MaintenanceReportFindManyArgs} query - An object containing search criteria and options for maintenanceReport retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of maintenanceReports that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMaintenanceReportReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.maintenanceReport.findMany(query);
}
exports.srvcMaintenanceReportReadMany = srvcMaintenanceReportReadMany;
/**
 * Updates a maintenanceReport in a database based on the provided data.
 *
 * @param {postgresPrisma.MaintenanceReportUpdateArgs} query - An object containing information for updating the maintenanceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated maintenanceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcMaintenanceReportUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let maintenanceReport = await client.maintenanceReport.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "maintenanceReport_" + maintenanceReport.id, data: maintenanceReport }]);
    return maintenanceReport;
}
exports.srvcMaintenanceReportUpdate = srvcMaintenanceReportUpdate;
/**
 * Updates maintenanceReports in a database based on the provided data.
 *
 * @param {postgresPrisma.MaintenanceReportUpdateManyArgs} query - An object containing information for updating the maintenanceReport.
 * @returns {Promise<Object>} - A Promise that resolves to the updated maintenanceReport if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcMaintenanceReportUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.maintenanceReport.updateMany(query);
    let maintenanceReports = await client.maintenanceReport.findMany({
        where: query.where,
        include: include,
    });
    for (let maintenanceReport of maintenanceReports) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "maintenanceReport_" + maintenanceReport.id, data: maintenanceReport }]);
    }
    return maintenanceReports;
}
exports.srvcMaintenanceReportUpdateMany = srvcMaintenanceReportUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1tYWludGVuYW5jZVJlcG9ydC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtbWFpbnRlbmFuY2VSZXBvcnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQTJLO0FBQzNLLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUE4QnJDLElBQUksT0FBTyxHQUFHO0lBQ2IsUUFBUSxFQUFFLHVCQUFlO0lBQ3pCLFVBQVUsRUFBRSx5QkFBaUI7SUFDN0IsYUFBYSxFQUFFLDRCQUFvQjtDQUNuQyxDQUFDO0FBRUYsU0FBZ0Isa0NBQWtDLENBQUMsa0JBQXlCO0lBQzNFLElBQUksa0JBQWtCLEVBQUUsQ0FBQztRQUN4QixrQkFBa0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUNqQyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLGlCQUFpQjtxQkFDeEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsaUJBQWlCLEVBQUUsRUFBRTtvQkFDM0IsSUFBSSxpQkFBaUI7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLG9CQUFvQixHQUFHLGlCQUFpQixDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsaUJBQWlCLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUM1SCxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsb0JBQW9CLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDeEUsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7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