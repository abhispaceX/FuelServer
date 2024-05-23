"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcMaintenanceReportUpdateMany = exports.srvcMaintenanceReportUpdate = exports.srvcMaintenanceReportReadMany = exports.srvcMaintenanceReportReadFirstorThrow = exports.srvcMaintenanceReportReadFirst = exports.srvcMaintenanceReportReadManyById = exports.srvcMaintenanceReportReadById = exports.srvcMaintenanceReportRead = exports.srvcMaintenanceReportDeleteMany = exports.srvcMaintenanceReportDelete = exports.srvcMaintenanceReportCreateMany = exports.srvcMaintenanceReportCreate = exports.srvcMaintenanceReportCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Document: {
        select: {
            id: true,
            name: true,
        },
    },
    ServiceLog: {
        select: {
            id: true,
        },
    },
    ServiceReport: {
        select: {
            id: true,
            projectId: true,
        },
    },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1tYWludGVuYW5jZVJlcG9ydC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtbWFpbnRlbmFuY2VSZXBvcnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQThCckMsSUFBSSxPQUFPLEdBQUc7SUFDYixRQUFRLEVBQUU7UUFDVCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1NBQ1Y7S0FDRDtJQUNELFVBQVUsRUFBRTtRQUNYLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1NBQ1I7S0FDRDtJQUNELGFBQWEsRUFBRTtRQUNkLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsU0FBUyxFQUFFLElBQUk7U0FDZjtLQUNEO0NBQ0QsQ0FBQztBQUVGLFNBQWdCLGtDQUFrQyxDQUFDLGtCQUF5QjtJQUMzRSxJQUFJLGtCQUFrQixFQUFFLENBQUM7UUFDeEIsa0JBQWtCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDakMsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxpQkFBaUI7cUJBQ3hCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGlCQUFpQixFQUFFLEVBQUU7b0JBQzNCLElBQUksaUJBQWlCO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxvQkFBb0IsR0FBRyxpQkFBaUIsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGlCQUFpQixFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDNUgsSUFBQSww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