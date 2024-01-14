"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcTransactionUpdateMany = exports.srvcTransactionUpdate = exports.srvcTransactionReadMany = exports.srvcTransactionReadFirstorThrow = exports.srvcTransactionReadFirst = exports.srvcTransactionReadManyById = exports.srvcTransactionReadById = exports.srvcTransactionRead = exports.srvcTransactionDeleteMany = exports.srvcTransactionDelete = exports.srvcTransactionCreateMany = exports.srvcTransactionCreate = exports.srvcTransactionCacheByObject = void 0;
const _1 = require(".");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//Transaction will have accurate data of
// Component: false
// MessagingPolicy: false
let include = {
    Component: true,
    MessagingPolicy: true, //{cud}
};
function srvcTransactionCacheByObject(transactions) {
    if (transactions) {
        transactions.map((e) => {
            if (e?.id) {
                prisma_1.mongo.transaction
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((transaction) => {
                    if (transaction)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: transaction }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcTransactionCacheByObject = srvcTransactionCacheByObject;
/**
 * Creates an transaction and an associated account in a database.
 *
 * @param {mongoPrisma.TransactionCreateArgs} query - An object containing transaction and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created transaction.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcTransactionCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let transaction = await client.transaction.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: transaction.id, data: transaction }]);
        (0, _1.srvcComponentCacheByObject)([transaction.Component]);
        (0, _1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
    }
    return transaction;
}
exports.srvcTransactionCreate = srvcTransactionCreate;
/**
 * Creates an transaction and an associated account in a database.
 *
 * @param {mongoPrisma.TransactionCreateManyArgs} query - An object containing transaction and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created transaction.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcTransactionCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.transaction.createMany(query);
    let where = query.data;
    let transactions = await client.transaction.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        transactions.map((transaction) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: transaction.id, data: transaction }]);
            (0, _1.srvcComponentCacheByObject)([transaction.Component]);
            (0, _1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
        });
    }
    return transactions;
}
exports.srvcTransactionCreateMany = srvcTransactionCreateMany;
/**
 * Deletes an transaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.TransactionDeleteArgs} query - An object containing information related to the transaction to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted transaction if successful.
 * @throws {Error} - If the transaction or associated entities are not found or the operation is not valid.
 */
async function srvcTransactionDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let transaction = await client.transaction.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: transaction.id }]);
        (0, _1.srvcComponentCacheByObject)([transaction.Component]);
        (0, _1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
    }
    return transaction;
}
exports.srvcTransactionDelete = srvcTransactionDelete;
/**
 * Deletes an transaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.TransactionDeleteManyArgs} query - An object containing information related to the transaction to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted transaction if successful.
 * @throws {Error} - If the transaction or associated entities are not found or the operation is not valid.
 */
async function srvcTransactionDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let transactions = await client.transaction.findMany({
        where: query.where,
        include: include,
    });
    await client.transaction.deleteMany(query);
    if (!mongoTx) {
        transactions.map((transaction) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: transaction.id }]);
            (0, _1.srvcComponentCacheByObject)([transaction.Component]);
            (0, _1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
        });
    }
    return transactions;
}
exports.srvcTransactionDeleteMany = srvcTransactionDeleteMany;
/**
 * Finds and retrieves an transaction from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindUniqueArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTransactionRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.transaction.findUnique(query);
}
exports.srvcTransactionRead = srvcTransactionRead;
/**
 * Finds and retrieves an transaction from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTransactionReadById(id, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let transaction = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!transaction[0]) {
        client.transaction.findUnique({
            where: {
                id: id,
            },
            include: include,
        });
        if (transaction) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: transaction }]);
        }
        return transaction;
    }
    transaction[0].MessagingPolicy = await (0, _1.srvcMessagingPolicyReadById)(transaction.messagingPolicyId);
    transaction[0].Component = await (0, _1.srvcComponentReadById)(transaction.componentId);
    return transaction[0];
}
exports.srvcTransactionReadById = srvcTransactionReadById;
/**
 * Finds and retrieves transactions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTransactionReadManyById(ids, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let transactions = [];
    await Promise.all(ids.map(async (id) => {
        let transaction = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!transaction[0]) {
            client.transaction.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (transaction) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: transaction }]);
            }
            transactions.push(transaction);
        }
        else {
            transaction.MessagingPolicy = await (0, _1.srvcMessagingPolicyReadById)(transaction.messagingPolicyId);
            transaction.Component = await (0, _1.srvcComponentReadById)(transaction.componentId);
            transactions.push(transaction[0]);
        }
    }));
    return transactions;
}
exports.srvcTransactionReadManyById = srvcTransactionReadManyById;
/**
 * Finds and retrieves first transaction from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindFirstArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTransactionReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.transaction.findFirst(query);
}
exports.srvcTransactionReadFirst = srvcTransactionReadFirst;
/**
 * Finds and retrieves first transaction from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.TransactionFindFirstOrThrowArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTransactionReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.transaction.findFirstOrThrow(query);
}
exports.srvcTransactionReadFirstorThrow = srvcTransactionReadFirstorThrow;
/**
 * Finds and retrieves transactions from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindManyArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTransactionReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.transaction.findMany(query);
}
exports.srvcTransactionReadMany = srvcTransactionReadMany;
/**
 * Updates a transaction in a database based on the provided data.
 *
 * @param {mongoPrisma.TransactionUpdateArgs} query - An object containing information for updating the transaction.
 * @returns {Promise<Object>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcTransactionUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let transaction = await client.transaction.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: transaction.id, data: transaction }]);
        (0, _1.srvcComponentCacheByObject)([transaction.Component]);
        (0, _1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
    }
    return transaction;
}
exports.srvcTransactionUpdate = srvcTransactionUpdate;
/**
 * Updates transactions in a database based on the provided data.
 *
 * @param {mongoPrisma.TransactionUpdateManyArgs} query - An object containing information for updating the transaction.
 * @returns {Promise<Object>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcTransactionUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.transaction.updateMany(query);
    let transactions = await client.transaction.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        transactions.map((transaction) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: transaction.id, data: transaction }]);
            (0, _1.srvcComponentCacheByObject)([transaction.Component]);
            (0, _1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
        });
    }
    return transactions;
}
exports.srvcTransactionUpdateMany = srvcTransactionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10cmFuc2FjdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtdHJhbnNhY3Rpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsd0JBTVc7QUFFWCxrREFBc0Q7QUFDdEQsc0NBQWtDO0FBR2xDLHdDQUF3QztBQUN4QyxtQkFBbUI7QUFDbkIseUJBQXlCO0FBRXpCLElBQUksT0FBTyxHQUFHO0lBQ2IsU0FBUyxFQUFFLElBQUk7SUFDZixlQUFlLEVBQUUsSUFBSSxFQUFFLE9BQU87Q0FDOUIsQ0FBQztBQUVGLFNBQWdCLDRCQUE0QixDQUFDLFlBQWlCO0lBQzdELElBQUksWUFBWSxFQUFFO1FBQ2pCLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUMzQixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUU7Z0JBQ1YsY0FBSyxDQUFDLFdBQVc7cUJBQ2YsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUU7b0JBQ3JCLElBQUksV0FBVzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDekUsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO2FBQ0o7UUFDRixDQUFDLENBQUMsQ0FBQztLQUNIO0FBQ0YsQ0FBQztBQWxCRCxvRUFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxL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