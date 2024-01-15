"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcMaintenanceReportUpdateMany = exports.srvcMaintenanceReportUpdate = exports.srvcMaintenanceReportReadMany = exports.srvcMaintenanceReportReadFirstorThrow = exports.srvcMaintenanceReportReadFirst = exports.srvcMaintenanceReportReadManyById = exports.srvcMaintenanceReportReadById = exports.srvcMaintenanceReportRead = exports.srvcMaintenanceReportDeleteMany = exports.srvcMaintenanceReportDelete = exports.srvcMaintenanceReportCreateMany = exports.srvcMaintenanceReportCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Document: true,
    ServiceLog: true,
    ServiceReport: true,
};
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: maintenanceReport.id, data: maintenanceReport }]);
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
        include: include
    });
    for (let maintenanceReport of maintenanceReports) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: maintenanceReport.id, data: maintenanceReport }]);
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: maintenanceReport.id }]);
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
        include: include
    });
    await client.maintenanceReport.deleteMany(query);
    for (let maintenanceReport of maintenanceReports) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: maintenanceReport.id }]);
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let maintenanceReport = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!maintenanceReport[0]) {
        maintenanceReport = await client.maintenanceReport.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (maintenanceReport) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: maintenanceReport }]);
        }
        return maintenanceReport;
    }
    return maintenanceReport[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let maintenanceReports = [];
    await Promise.all(ids.map(async (id) => {
        let maintenanceReport = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!maintenanceReport[0]) {
            maintenanceReport = await client.maintenanceReport.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (maintenanceReport) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: maintenanceReport }]);
            }
            maintenanceReports.push(maintenanceReport);
        }
        else {
            maintenanceReports.push(maintenanceReport[0]);
        }
    }));
    return maintenanceReports;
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: maintenanceReport.id, data: maintenanceReport }]);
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
        include: include
    });
    for (let maintenanceReport of maintenanceReports) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: maintenanceReport.id, data: maintenanceReport }]);
    }
    return maintenanceReports;
}
exports.srvcMaintenanceReportUpdateMany = srvcMaintenanceReportUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1tYWludGVuYW5jZVJlcG9ydC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtbWFpbnRlbmFuY2VSZXBvcnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQUtyQyxJQUFJLE9BQU8sR0FBRztJQUNWLFFBQVEsRUFBRSxJQUFJO0lBQ2QsVUFBVSxFQUFFLElBQUk7SUFDaEIsYUFBYSxFQUFFLElBQUk7Q0FDdEIsQ0FBQTtBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwyQkFBMkIsQ0FBRSxLQUFpRCxFQUFFLFVBQXNDO0lBQzNJLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksaUJBQWlCLEdBQUcsTUFBTSxNQUFNLENBQUMsaUJBQWlCLENBQUMsTUFBTSxDQUFDO1FBQzdELElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsaUJBQWlCLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxpQkFBaUIsRUFBQyxDQUFDLENBQUMsQ0FBQTtJQUNoRixPQUFPLGlCQUFpQixDQUFBO0FBQ3pCLENBQUM7QUFSRCxrRUFRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwrQkFBK0IsQ0FBRSxLQUFxRCxFQUFFLFVBQXNDO0lBQ25KLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUNqRCxJQUFJLEtBQUssR0FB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