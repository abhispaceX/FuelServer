"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcServiceReportUpdateMany = exports.srvcServiceReportUpdate = exports.srvcServiceReportReadMany = exports.srvcServiceReportReadFirstorThrow = exports.srvcServiceReportReadFirst = exports.srvcServiceReportReadManyById = exports.srvcServiceReportReadById = exports.srvcServiceReportRead = exports.srvcServiceReportDeleteMany = exports.srvcServiceReportDelete = exports.srvcServiceReportCreateMany = exports.srvcServiceReportCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Document: true,
    MaintenanceReports: true,
    Project: true,
    Ticket: true,
    User: true,
};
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: serviceReport.id, data: serviceReport }]);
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
        include: include
    });
    for (let serviceReport of serviceReports) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: serviceReport.id, data: serviceReport }]);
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: serviceReport.id }]);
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
        include: include
    });
    await client.serviceReport.deleteMany(query);
    for (let serviceReport of serviceReports) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: serviceReport.id }]);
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceReport = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!serviceReport[0]) {
        serviceReport = await client.serviceReport.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (serviceReport) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: serviceReport }]);
        }
        return serviceReport;
    }
    return serviceReport[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let serviceReports = [];
    await Promise.all(ids.map(async (id) => {
        let serviceReport = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!serviceReport[0]) {
            serviceReport = await client.serviceReport.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (serviceReport) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: serviceReport }]);
            }
            serviceReports.push(serviceReport);
        }
        else {
            serviceReports.push(serviceReport[0]);
        }
    }));
    return serviceReports;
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: serviceReport.id, data: serviceReport }]);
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
        include: include
    });
    for (let serviceReport of serviceReports) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: serviceReport.id, data: serviceReport }]);
    }
    return serviceReports;
}
exports.srvcServiceReportUpdateMany = srvcServiceReportUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZXJ2aWNlUmVwb3J0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZXJ2aWNlUmVwb3J0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFLckMsSUFBSSxPQUFPLEdBQUc7SUFDYixRQUFRLEVBQUUsSUFBSTtJQUNkLGtCQUFrQixFQUFFLElBQUk7SUFDeEIsT0FBTyxFQUFFLElBQUk7SUFDYixNQUFNLEVBQUUsSUFBSTtJQUNaLElBQUksRUFBRSxJQUFJO0NBQ1YsQ0FBQTtBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FBRSxLQUE2QyxFQUFFLFVBQXNDO0lBQ25JLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGFBQWEsQ0FBQyxNQUFNLENBQUM7UUFDckQsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxhQUFhLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxhQUFhLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDeEUsT0FBTyxhQUFhLENBQUE7QUFDckIsQ0FBQztBQVJELDBEQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDJCQUEyQixDQUFFLEtBQWlELEVBQUUsVUFBc0M7SUFDM0ksSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsYUFBYSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FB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