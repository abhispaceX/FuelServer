"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateMaintenanceReport = exports.readMaintenanceReport = exports.deleteMaintenanceReport = exports.createMaintenanceReport = void 0;
const srvc_document_1 = require("./srvc-document");
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateMaintenanceReport} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createMaintenanceReport(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let maintenanceReport = await client["maintenanceReport"].create({
        data: data.maintenanceReport,
    });
    return maintenanceReport;
}
exports.createMaintenanceReport = createMaintenanceReport;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteMaintenanceReport} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteMaintenanceReport(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.maintenanceReport.select = data.maintenanceReport.select || {
        "id": true,
        "documentId": true,
        "serviceLogId": true,
        "serviceReportId": true,
        "Document": true,
        "ServiceLog": true,
        "ServiceReport": true
    };
    let maintenanceReport = await client["maintenanceReport"].delete(data.maintenanceReport);
    data.document = {
        where: {
            id: maintenanceReport.documentId,
        }
    };
    await (0, srvc_document_1.deleteDocument)(data, postgresTx, mongoTx);
    return maintenanceReport;
}
exports.deleteMaintenanceReport = deleteMaintenanceReport;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadMaintenanceReport} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readMaintenanceReport(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.maintenanceReport) {
        throw new Error("maintenanceReport is mandatory and must be provided.");
    }
    else {
        data.maintenanceReport.select = data.maintenanceReport.select || {
            "id": true,
            "documentId": true,
            "serviceLogId": true,
            "serviceReportId": true,
            "Document": true,
            "ServiceLog": true,
            "ServiceReport": true
        };
        let maintenanceReport = await client["maintenanceReport"].findMany(data.maintenanceReport);
        return maintenanceReport;
    }
}
exports.readMaintenanceReport = readMaintenanceReport;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateMaintenanceReport} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateMaintenanceReport(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let maintenanceReport = await client["maintenanceReport"].update(data.maintenanceReport);
    return maintenanceReport;
}
exports.updateMaintenanceReport = updateMaintenanceReport;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1tYWludGVuYW5jZVJlcG9ydC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtbWFpbnRlbmFuY2VSZXBvcnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbURBQTZGO0FBQzdGLHVFQUk0QztBQUs1QyxNQUFNLGVBQWUsR0FBRyxJQUFJLDZCQUFjLEVBQUUsQ0FBQztBQTBCN0M7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQzVDLElBQTZCLEVBQzdCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFFdkQsSUFBSSxpQkFBaUIsR0FBRyxNQUFNLE1BQU0sQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUNoRSxJQUFJLEVBQUUsSUFBSSxDQUFDLGlCQUFpQjtLQUM1QixDQUFDLENBQUM7SUFDSCxPQUFPLGlCQUFpQixDQUFDO0FBQzFCLENBQUM7QUFYRCwwREFXQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUM1QyxJQUE2QixFQUM3QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLGlCQUFpQixDQUFDLE1BQU0sSUFBSTtRQUNoRSxJQUFJLEVBQUUsSUFBSTtRQUNWLFlBQVksRUFBRSxJQUFJO1FBQ2xCLGNBQWMsRUFBRSxJQUFJO1FBQ3BCLGlCQUFpQixFQUFFLElBQUk7UUFDdkIsVUFBVSxFQUFFLElBQUk7UUFDaEIsWUFBWSxFQUFFLElBQUk7UUFDbEIsZUFBZSxFQUFFLElBQUk7S0FDckIsQ0FBQTtJQUVELElBQUksaUJBQWlCLEdBQUcsTUFBTSxNQUFNLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLENBQUM7SUFFekYsSUFBSSxDQUFDLFFBQVEsR0FBRztRQUNmLEtBQUssRUFBRTtZQUNOLEVBQUUsRUFBRSxpQkFBaUIsQ0FBQyxVQUFVO1NBQ2hDO0tBQ0QsQ0FBQztJQUNGLE1BQU0sSUFBQSw4QkFBYyxFQUFDLElBQXNCLEVBQUUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxDQUFDO0lBQ2xFLE9BQU8saUJBQWlCLENBQUM7QUFDMUIsQ0FBQztBQTFCRCwwREEwQkM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FDMUMsSUFBMkIsRUFDM0IsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUV2RCxJQUFJLENBQUMsSUFBSSxDQUFDLGlCQUFpQixFQUFFO1FBQ3RCLE1BQU0sSUFBSSxLQUFLLENBQUMsc0RBQXNELENBQUMsQ0FBQztLQUMzRTtTQUFNO1FBQ0gsSUFBSSxDQUFDLGlCQUFpQixDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsaUJBQWlCLENBQUMsTUFBTSxJQUFJO1lBQ3RFLElBQUksRUFBRSxJQUFJO1lBQ1YsWUFBWSxFQUFFLElBQUk7WUFDbEIsY0FBYyxFQUFFLElBQUk7WUFDcEIsaUJBQWlCLEVBQUUsSUFBSTtZQUN2QixVQUFVLEVBQUUsSUFBSTtZQUNoQixZQUFZLEVBQUUsSUFBSTtZQUNsQixlQUFlLEVBQUUsSUFBSTtTQUNyQixDQUFBO1FBRUQsSUFBSSxpQkFBaUIsR0FBRyxNQUFNLE1BQU0sQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsQ0FBQztRQUMzRixPQUFPLGlCQUFpQixDQUFDO0tBQ3pCO0FBQ0YsQ0FBQztBQXZCRCxzREF1QkM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FDNUMsSUFBNkIsRUFDN0IsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUN2RCxJQUFJLGlCQUFpQixHQUFHLE1BQU0sTUFBTSxDQUFDLG1CQUFtQixDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDO0lBRXpGLE9BQU8saUJBQWlCLENBQUM7QUFDMUIsQ0FBQztBQVRELDBEQVNDIn0=