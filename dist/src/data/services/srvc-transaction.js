"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyTransaction = exports.updateOneTransaction = exports.readManyTransaction = exports.readOneTransaction = exports.deleteManyTransaction = exports.deleteOneTransaction = exports.createManyTransaction = exports.createOneTransaction = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneTransaction} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneTransaction(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let transaction = await client["transaction"].create(data.transaction);
    return transaction;
}
exports.createOneTransaction = createOneTransaction;
async function createManyTransaction(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createTransaction of data) {
        promises.push(createOneTransaction(createTransaction, postgresTx, mongoTx));
    }
    let transactions = await Promise.all(promises);
    return transactions;
}
exports.createManyTransaction = createManyTransaction;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneTransaction} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneTransaction(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.transaction.select = data.transaction.select || {
        "id": true,
        "topic": true,
        "QOS": true,
        "payload": true,
        "messagingPolicyId": true,
        "actionId": true,
        "MessagingPolicy": true
    };
    let transaction = await client["transaction"].delete(data.transaction);
    return transaction;
}
exports.deleteOneTransaction = deleteOneTransaction;
async function deleteManyTransaction(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteTransaction of data) {
        promises.push(deleteOneTransaction(deleteTransaction, postgresTx, mongoTx));
    }
    let transactions = await Promise.all(promises);
    return transactions;
}
exports.deleteManyTransaction = deleteManyTransaction;
/**
 * Finds and retrieves a transaction from a database based on specified criteria.
 *
 * @param {ReadOneTransaction} data - An object containing search criteria and options for transaction retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneTransaction(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.transaction) {
        throw new Error("transaction is mandatory and must be provided.");
    }
    else {
        if (!data.transaction.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let transaction = await client["transaction"].findUnique(data.transaction);
            return transaction;
        }
    }
}
exports.readOneTransaction = readOneTransaction;
/**
 * Finds and retrieves transactions from a database based on specified criteria.
 *
 * @param {ReadManyTransaction} data - An object containing search criteria and options for transaction retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyTransaction(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.transaction) {
        throw new Error("transaction is mandatory and must be provided.");
    }
    else {
        let transaction = await client["transaction"].findMany(data.transaction);
        return transaction;
    }
}
exports.readManyTransaction = readManyTransaction;
/**
 * Updates a transaction in a database based on the provided data.
 *
 * @param {UpdateOneTransaction} data - An object containing information for updating the transaction.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneTransaction(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.transaction) {
        throw new Error("transaction is mandatory and must be provided.");
    }
    else {
        if (!data.transaction.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let transaction = await client["transaction"].update(data.transaction);
            return transaction;
        }
    }
}
exports.updateOneTransaction = updateOneTransaction;
/**
 * Updates transactions in a database based on the provided data.
 *
 * @param {UpdateManyTransaction} data - An object containing information for updating the transaction.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyTransaction(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.transaction) {
        throw new Error("transaction is mandatory and must be provided.");
    }
    else {
        let transaction = await client["transaction"].updateMany(data.transaction);
        return transaction;
    }
}
exports.updateManyTransaction = updateManyTransaction;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10cmFuc2FjdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtdHJhbnNhY3Rpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsaUVBR3lDO0FBR3pDLE1BQU0sWUFBWSxHQUFHLElBQUksMEJBQVcsRUFBRSxDQUFDO0FBZ0N2Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxvQkFBb0IsQ0FDekMsSUFBMEIsRUFDMUIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDO0lBQ3ZFLE9BQU8sV0FBVyxDQUFDO0FBQ3BCLENBQUM7QUFSRCxvREFRQztBQUVNLEtBQUssVUFBVSxxQkFBcUIsQ0FDMUMsSUFBNEIsRUFDNUIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLFFBQVEsR0FBbUIsRUFBRSxDQUFDO0lBQ2xDLEtBQUssSUFBSSxpQkFBaUIsSUFBSSxJQUFJLEVBQUU7UUFDbkMsUUFBUSxDQUFDLElBQUksQ0FBQyxvQkFBb0IsQ0FBQyxpQkFBaUIsRUFBRSxVQUFVLEVBQUUsT0FBTyxDQUFDLENBQUMsQ0FBQztLQUM1RTtJQUVELElBQUksWUFBWSxHQUFHLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQztJQUUvQyxPQUFPLFlBQVksQ0FBQztBQUNyQixDQUFDO0FBZEQsc0RBY0M7QUFJRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxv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