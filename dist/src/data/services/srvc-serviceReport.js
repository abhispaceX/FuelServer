"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateServiceReport = exports.readAllServiceReport = exports.deleteServiceReport = exports.createServiceReport = void 0;
const srvc_document_1 = require("./srvc-document");
const srvc_maintenanceReport_1 = require("./srvc-maintenanceReport");
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateServiceReport} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createServiceReport(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let serviceReport = await client["serviceReport"].create({
        data: data.serviceReport,
    });
    return serviceReport;
}
exports.createServiceReport = createServiceReport;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteServiceReport} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteServiceReport(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.serviceReport.select = data.serviceReport.select || {
        "id": true,
        "projectId": true,
        "maintenanceUser": true,
        "warrantyDocument": true,
        "ticketId": true,
        "MaintenanceReport": true,
        "Ticket": true,
        "Project": true,
        "Document": true,
        "User": true,
        "_count": true
    };
    let serviceReport = await client["serviceReport"].delete(data.serviceReport);
    data.maintenanceReport = {
        where: {
            id: serviceReport.maintenanceUser,
        }
    };
    (0, srvc_maintenanceReport_1.deleteMaintenanceReport)(data, postgresTx, mongoTx);
    if (serviceReport.warrantyDocument) {
        data.document = {
            where: {
                id: serviceReport.warrantyDocument,
            }
        };
        (0, srvc_document_1.deleteOneDocument)(data, postgresTx, mongoTx);
    }
    return serviceReport;
}
exports.deleteServiceReport = deleteServiceReport;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadServiceReport} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllServiceReport(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.serviceReport) {
        throw new Error("serviceReport is mandatory and must be provided.");
    }
    else {
        data.serviceReport.select = data.serviceReport.select || {
            "id": true,
            "projectId": true,
            "maintenanceUser": true,
            "warrantyDocument": true,
            "ticketId": true,
            "MaintenanceReport": true,
            "Ticket": true,
            "Project": true,
            "Document": true,
            "User": true,
            "_count": true
        };
        let serviceReport = await client["serviceReport"].findMany(data.serviceReport);
        return serviceReport;
    }
}
exports.readAllServiceReport = readAllServiceReport;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateServiceReport} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateServiceReport(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let serviceReport = await client["serviceReport"].update(data.serviceReport);
    return serviceReport;
}
exports.updateServiceReport = updateServiceReport;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZXJ2aWNlUmVwb3J0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZXJ2aWNlUmVwb3J0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1EQUF1RTtBQUN2RSxxRUFHa0M7QUFDbEMsdUVBSTRDO0FBRzVDLE1BQU0sZUFBZSxHQUFHLElBQUksNkJBQWMsRUFBRSxDQUFDO0FBNEI3Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FDeEMsSUFBeUIsRUFDekIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUN2RCxJQUFJLGFBQWEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxlQUFlLENBQUMsQ0FBQyxNQUFNLENBQUM7UUFDeEQsSUFBSSxFQUFFLElBQUksQ0FBQyxhQUFhO0tBQ3hCLENBQUMsQ0FBQztJQUNILE9BQU8sYUFBYSxDQUFDO0FBQ3RCLENBQUM7QUFWRCxrREFVQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxJQUF5QixFQUN6QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksQ0FBQyxhQUFhLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxhQUFhLENBQUMsTUFBTSxJQUFJO1FBQ3hELElBQUksRUFBRSxJQUFJO1FBQ1YsV0FBVyxFQUFFLElBQUk7UUFDakIsaUJBQWlCLEVBQUUsSUFBSTtRQUN2QixrQkFBa0IsRUFBRSxJQUFJO1FBQ3hCLFVBQVUsRUFBRSxJQUFJO1FBQ2hCLG1CQUFtQixFQUFFLElBQUk7UUFDekIsUUFBUSxFQUFFLElBQUk7UUFDZCxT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