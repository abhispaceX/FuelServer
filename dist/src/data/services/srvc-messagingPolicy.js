"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateMessagingPolicy = exports.readMessagingPolicy = exports.deleteMessagingPolicy = exports.createMessagingPolicy = void 0;
const srvc_parameter_1 = require("./srvc-parameter");
const srvc_transaction_1 = require("./srvc-transaction");
const mongoClient_1 = require("../prisma/generated/mongoClient");
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateMessagingPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let messagingPolicy = await client["messagingPolicy"].create({
        data: data.messagingPolicy,
    });
    return messagingPolicy;
}
exports.createMessagingPolicy = createMessagingPolicy;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteMessagingPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.messagingPolicy.select = data.messagingPolicy.select || {
        id: true,
        parameter: true,
        topic: true,
        QOS: true,
        retain: true,
        messageExpiry: true,
        responseTopic: true,
        correlationData: true,
        payloadFormat: true,
        confPayloadFormat: true,
        frequency: true,
        isLoggedMessage: true,
        messageType: true,
        CustomMessage: true,
        Parameter: true,
        BootMessage: true,
        StatusValidateMessage: true,
        TerminateMessage: true,
        Transaction: true,
        _count: true,
    };
    let messagingPolicy = await client["messagingPolicy"].delete({
        where: data.messagingPolicy.where,
        select: {
            ...data.messagingPolicy.select,
            Transaction: true,
        },
    });
    if (messagingPolicy.parameter) {
        data.parameter = {
            where: {
                id: messagingPolicy.parameter,
            },
        };
    }
    (0, srvc_parameter_1.deleteParameter)(data, postgresTx, mongoTx);
    for (let transaction of messagingPolicy.Transaction) {
        data.transaction = {
            where: {
                id: transaction.id,
            },
        };
        (0, srvc_transaction_1.deleteTransaction)(data, postgresTx, mongoTx);
    }
    return messagingPolicy;
}
exports.deleteMessagingPolicy = deleteMessagingPolicy;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadMessagingPolicy} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.messagingPolicy) {
        throw new Error("messagingPolicy is mandatory and must be provided.");
    }
    else {
        data.messagingPolicy.select = data.messagingPolicy.select || {
            id: true,
            parameter: true,
            topic: true,
            QOS: true,
            retain: true,
            messageExpiry: true,
            responseTopic: true,
            correlationData: true,
            payloadFormat: true,
            confPayloadFormat: true,
            frequency: true,
            isLoggedMessage: true,
            messageType: true,
            CustomMessage: true,
            Parameter: true,
            BootMessage: true,
            StatusValidateMessage: true,
            TerminateMessage: true,
            Transaction: true,
            _count: true,
        };
        let messagingPolicy = await client["messagingPolicy"].findMany(data.messagingPolicy);
        return messagingPolicy;
    }
}
exports.readMessagingPolicy = readMessagingPolicy;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateMessagingPolicy} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let messagingPolicy = await client["messagingPolicy"].update(data.messagingPolicy);
    return messagingPolicy;
}
exports.updateMessagingPolicy = updateMessagingPolicy;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1tZXNzYWdpbmdQb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLW1lc3NhZ2luZ1BvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxxREFLMEI7QUFDMUIseURBSzRCO0FBRTVCLGlFQUd5QztBQU16QyxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQTJCdkM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQzFDLElBQTJCLEVBQzNCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFDOUMsSUFBSSxlQUFlLEdBQUcsTUFBTSxNQUFNLENBQUMsaUJBQWlCLENBQUMsQ0FBQyxNQUFNLENBQUM7UUFDNUQsSUFBSSxFQUFFLElBQUksQ0FBQyxlQUFlO0tBQzFCLENBQUMsQ0FBQztJQUNILE9BQU8sZUFBZSxDQUFDO0FBQ3hCLENBQUM7QUFWRCxzREFVQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUMxQyxJQUEyQixFQUMzQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBRTlDLElBQUksQ0FBQyxlQUFlLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxlQUFlLENBQUMsTUFBTSxJQUFJO1FBQzVELEVBQUUsRUFBRSxJQUFJO1FBQ1IsU0FBUyxFQUFFLElBQUk7UUFDZixLQUFLLEVBQUUsSUFBSTtRQUNYLEdBQUcsRUFBRSxJQUFJO1FBQ1QsTUFBTSxFQUFFLElBQUk7UUFDWixhQUFhLEVBQUUsSUFBSTtRQUNuQixhQUFhLEVBQUUsSUFBSTtRQUNuQixlQUFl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