"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateInteractionLog = exports.readAllInteractionLog = exports.deleteInteractionLog = exports.createInteractionLog = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateInteractionLog} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createInteractionLog(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let interactionLog = await client["interactionLog"].create({
        data: data.interactionLog,
    });
    return interactionLog;
}
exports.createInteractionLog = createInteractionLog;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteInteractionLog} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteInteractionLog(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.interactionLog.select = data.interactionLog.select || {
        id: true,
        log: true,
        ipAddress: true,
        deviceId: true,
        os: true,
        metadata: true,
        fromDate: true,
        toDate: true,
        historicViewLogId: true,
        sessionViewLogId: true,
        highlightedViewLogId: true,
        historicActivityLogId: true,
        sessionActivityLogId: true,
        highlightedActivityLogId: true,
        HistoricViewLog: true,
        SessionViewLog: true,
        HighlightedViewLog: true,
        HistoricActivityLog: true,
        SessionActivityLog: true,
        HighlightedActivityLog: true,
        Device: true,
    };
    let interactionLog = await client["interactionLog"].delete(data.interactionLog);
    return interactionLog;
}
exports.deleteInteractionLog = deleteInteractionLog;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadInteractionLog} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllInteractionLog(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.interactionLog) {
        throw new Error("interactionLog is mandatory and must be provided.");
    }
    else {
        data.interactionLog.select = data.interactionLog.select || {
            id: true,
            log: true,
            ipAddress: true,
            deviceId: true,
            os: true,
            metadata: true,
            fromDate: true,
            toDate: true,
            historicViewLogId: true,
            sessionViewLogId: true,
            highlightedViewLogId: true,
            historicActivityLogId: true,
            sessionActivityLogId: true,
            highlightedActivityLogId: true,
            HistoricViewLog: true,
            SessionViewLog: true,
            HighlightedViewLog: true,
            HistoricActivityLog: true,
            SessionActivityLog: true,
            HighlightedActivityLog: true,
            Device: true,
        };
        let interactionLog = await client["interactionLog"].findMany(data.interactionLog);
        return interactionLog;
    }
}
exports.readAllInteractionLog = readAllInteractionLog;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateInteractionLog} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateInteractionLog(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let interactionLog = await client["interactionLog"].update(data.interactionLog);
    return interactionLog;
}
exports.updateInteractionLog = updateInteractionLog;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pbnRlcmFjdGlvbkxvZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaW50ZXJhY3Rpb25Mb2cudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsaUVBR3lDO0FBR3pDLE1BQU0sWUFBWSxHQUFHLElBQUksMEJBQVcsRUFBRSxDQUFDO0FBMEJ2Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxvQkFBb0IsQ0FDekMsSUFBMEIsRUFDMUIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLGNBQWMsR0FBRyxNQUFNLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUMxRCxJQUFJLEVBQUUsSUFBSSxDQUFDLGNBQWM7S0FDekIsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxjQUFjLENBQUM7QUFDdkIsQ0FBQztBQVZELG9EQVVDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsb0JBQW9CLENBQ3pDLElBQTBCLEVBQzFCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFFOUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLGNBQWMsQ0FBQyxNQUFNLElBQUk7UUFDMUQsRUFBRSxFQUFFLElBQUk7UUFDUixHQUFHLEVBQUUsSUFBSTtRQUNULFNBQVMsRUFBRSxJQUFJO1FBQ2YsUUFBUSxFQUFFLElBQUk7UUFDZCxFQUFFLEVBQUUsSUFBSTtRQUNSLFFBQVEsRUFBRSxJQUFJO1FBQ2QsUUFBUSxFQUFFLElBQUk7UUFDZCxNQUFNLEVBQUUsSUFBSTtRQUNaLGlCQUFpQixFQUFFLElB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