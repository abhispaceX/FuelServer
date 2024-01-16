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
    Component: true, //{cud}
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
    if (transaction[0]?.messagingPolicyId) {
        transaction[0].MessagingPolicy = await (0, _1.srvcMessagingPolicyReadById)(transaction[0]?.messagingPolicyId);
    }
    if (transaction[0]?.componentId) {
        transaction[0].Component = await (0, _1.srvcComponentReadById)(transaction[0]?.componentId);
    }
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
            if (transaction[0]?.messagingPolicyId) {
                transaction[0].MessagingPolicy = await (0, _1.srvcMessagingPolicyReadById)(transaction[0]?.messagingPolicyId);
            }
            if (transaction[0]?.componentId) {
                transaction[0].Component = await (0, _1.srvcComponentReadById)(transaction[0]?.componentId);
            }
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10cmFuc2FjdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtdHJhbnNhY3Rpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsd0JBTVc7QUFFWCxrREFBc0Q7QUFDdEQsc0NBQWtDO0FBR2xDLHdDQUF3QztBQUN4QyxtQkFBbUI7QUFDbkIseUJBQXlCO0FBRXpCLElBQUksT0FBTyxHQUFHO0lBQ2IsU0FBUyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ3hCLGVBQWUsRUFBRSxJQUFJLEVBQUUsT0FBTztDQUM5QixDQUFDO0FBRUYsU0FBZ0IsNEJBQTRCLENBQUMsWUFBaUI7SUFDN0QsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUNsQixZQUFZLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDM0IsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLFdBQVc7cUJBQ2YsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUU7b0JBQ3JCLElBQUksV0FBVzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDekUsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFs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