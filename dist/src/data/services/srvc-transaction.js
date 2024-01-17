"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcTransactionUpdateMany = exports.srvcTransactionUpdate = exports.srvcTransactionReadMany = exports.srvcTransactionReadFirstorThrow = exports.srvcTransactionReadFirst = exports.srvcTransactionReadManyById = exports.srvcTransactionReadById = exports.srvcTransactionRead = exports.srvcTransactionDeleteMany = exports.srvcTransactionDelete = exports.srvcTransactionCreateMany = exports.srvcTransactionCreate = exports.srvcTransactionCacheByObject = void 0;
const _1 = require(".");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const srvc_mgSession_1 = require("./srvc-mgSession");
//Transaction will have accurate data of
// Component: false
// MessagingPolicy: false
let include = {
    Action: true,
    Component: true, //{cud}
    MessagingPolicy: true, //{cud}
    Session: true,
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
 * @returns {Promise<srvcTransactionCreateType>} - A Promise that resolves to the created transaction.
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
        (0, _1.srvcActionCacheByObject)([transaction.Action]);
        (0, srvc_mgSession_1.srvcSessionCacheByObject)([transaction.Session]);
    }
    return transaction;
}
exports.srvcTransactionCreate = srvcTransactionCreate;
/**
 * Creates an transaction and an associated account in a database.
 *
 * @param {mongoPrisma.TransactionCreateManyArgs} query - An object containing transaction and account data.
 * @returns {Promise<srvcTransactionCreateManyType>} - A Promise that resolves to the created transaction.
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
            (0, _1.srvcActionCacheByObject)([transaction.Action]);
            (0, srvc_mgSession_1.srvcSessionCacheByObject)([transaction.Session]);
        });
    }
    return transactions;
}
exports.srvcTransactionCreateMany = srvcTransactionCreateMany;
/**
 * Deletes an transaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.TransactionDeleteArgs} query - An object containing information related to the transaction to be deleted.
 * @returns {Promise<srvcTransactionDeleteType>} - A Promise that resolves to the deleted transaction if successful.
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
        (0, _1.srvcActionCacheByObject)([transaction.Action]);
        (0, srvc_mgSession_1.srvcSessionCacheByObject)([transaction.Session]);
    }
    return transaction;
}
exports.srvcTransactionDelete = srvcTransactionDelete;
/**
 * Deletes an transaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.TransactionDeleteManyArgs} query - An object containing information related to the transaction to be deleted.
 * @returns {Promise<srvcTransactionDeleteManyType>} - A Promise that resolves to the deleted transaction if successful.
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
            (0, _1.srvcActionCacheByObject)([transaction.Action]);
            (0, srvc_mgSession_1.srvcSessionCacheByObject)([transaction.Session]);
        });
    }
    return transactions;
}
exports.srvcTransactionDeleteMany = srvcTransactionDeleteMany;
/**
 * Finds and retrieves an transaction from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindUniqueArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<srvcTransactionReadType>} - A Promise that resolves to an array of transactions that match the criteria.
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
 * @returns {Promise<srvcTransactionReadByIdType>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTransactionReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let transaction = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!transaction[0]) {
            transaction = await client.transaction.findUnique({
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
        else {
            if (transaction[0]?.messagingPolicyId) {
                transaction[0].MessagingPolicy = await (0, _1.srvcMessagingPolicyReadById)(transaction[0]?.messagingPolicyId);
                delete transaction[0].MessagingPolicy.CommunicationPolicy;
                delete transaction[0].MessagingPolicy.Parameters;
                delete transaction[0].MessagingPolicy.Transactions;
            }
            if (transaction[0]?.componentId) {
                transaction[0].Component = await (0, _1.srvcComponentReadById)(transaction[0]?.componentId);
                delete transaction[0].Component.Device;
                delete transaction[0].Component.Transactions;
            }
            if (transaction[0]?.actionId) {
                transaction[0].Action = await (0, _1.srvcComponentReadById)(transaction[0]?.actionId);
                delete transaction[0].Action.Notifications;
                delete transaction[0].Action.Transactions;
                delete transaction[0].Action.Sessions;
            }
            if (transaction[0]?.sessionId) {
                transaction[0].Session = await (0, _1.srvcComponentReadById)(transaction[0]?.sessionId);
                delete transaction[0].Session.Device;
                delete transaction[0].Session.Transactions;
                delete transaction[0].Session.ActiveAction;
                delete transaction[0].Session.SessionConfig;
            }
            return transaction[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcTransactionReadById = srvcTransactionReadById;
/**
 * Finds and retrieves transactions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<srvcTransactionReadManyByIdType>} - A Promise that resolves to an array of transactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTransactionReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let transactions = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let transaction = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!transaction[0]) {
                    transaction = await client.transaction.findUnique({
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
                        delete transaction[0].MessagingPolicy.CommunicationPolicy;
                        delete transaction[0].MessagingPolicy.Parameters;
                        delete transaction[0].MessagingPolicy.Transactions;
                    }
                    if (transaction[0]?.componentId) {
                        transaction[0].Component = await (0, _1.srvcComponentReadById)(transaction[0]?.componentId);
                        delete transaction[0].Component.Device;
                        delete transaction[0].Component.Transactions;
                    }
                    if (transaction[0]?.actionId) {
                        transaction[0].Action = await (0, _1.srvcComponentReadById)(transaction[0]?.actionId);
                        delete transaction[0].Action.Notifications;
                        delete transaction[0].Action.Transactions;
                        delete transaction[0].Action.Sessions;
                    }
                    if (transaction[0]?.sessionId) {
                        transaction[0].Session = await (0, _1.srvcComponentReadById)(transaction[0]?.sessionId);
                        delete transaction[0].Session.Device;
                        delete transaction[0].Session.Transactions;
                        delete transaction[0].Session.ActiveAction;
                        delete transaction[0].Session.SessionConfig;
                    }
                    transactions.push(transaction[0]);
                }
            }
            else {
                transactions.push(null);
            }
        }));
        return transactions;
    }
    else {
        return [null];
    }
}
exports.srvcTransactionReadManyById = srvcTransactionReadManyById;
/**
 * Finds and retrieves first transaction from a database based on specified criteria.
 *
 * @param {mongoPrisma.TransactionFindFirstArgs} query - An object containing search criteria and options for transaction retrieval.
 * @returns {Promise<srvcTransactionReadFirstType>} - A Promise that resolves to an array of transactions that match the criteria.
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
 * @returns {Promise<srvcTransactionReadFirstorThrowType>} - A Promise that resolves to an array of transactions that match the criteria.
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
 * @returns {Promise<srvcTransactionReadManyType>} - A Promise that resolves to an array of transactions that match the criteria.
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
 * @returns {Promise<srvcTransactionUpdateType>} - A Promise that resolves to the updated transaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcTransactionUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let transaction = await client.transaction.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: transaction.id, data: transaction }]);
        (0, _1.srvcComponentCacheByObject)([transaction.Component]);
        (0, _1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
        (0, _1.srvcActionCacheByObject)([transaction.Action]);
        (0, srvc_mgSession_1.srvcSessionCacheByObject)([transaction.Session]);
    }
    return transaction;
}
exports.srvcTransactionUpdate = srvcTransactionUpdate;
/**
 * Updates transactions in a database based on the provided data.
 *
 * @param {mongoPrisma.TransactionUpdateManyArgs} query - An object containing information for updating the transaction.
 * @returns {Promise<srvcTransactionUpdateManyType>} - A Promise that resolves to the updated transaction if successful.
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
            (0, _1.srvcActionCacheByObject)([transaction.Action]);
            (0, srvc_mgSession_1.srvcSessionCacheByObject)([transaction.Session]);
        });
    }
    return transactions;
}
exports.srvcTransactionUpdateMany = srvcTransactionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10cmFuc2FjdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtdHJhbnNhY3Rpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsd0JBT1c7QUFFWCxrREFBc0Q7QUFDdEQsc0NBQWtDO0FBRWxDLHFEQUE0RDtBQWU1RCx3Q0FBd0M7QUFDeEMsbUJBQW1CO0FBQ25CLHlCQUF5QjtBQUV6QixJQUFJLE9BQU8sR0FBRztJQUNiLE1BQU0sRUFBRSxJQUFJO0lBQ1osU0FBUyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ3hCLGVBQWUsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUM5QixPQUFPLEVBQUUsSUFBSTtDQUNiLENBQUM7QUFFRixTQUFnQiw0QkFBNEIsQ0FBQyxZQUFpQjtJQUM3RCxJQUFJLFlBQVksRUFBRSxDQUFDO1FBQ2xCLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUMzQixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxjQUFLLENBQUMsV0FBVztxQkFDZixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxXQUFXLEVBQUUsRUFBRTtvQkFDckIsSUFBSSxXQUFXO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUN6RSxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDakQsQ0FBQyxDQUFDLENBQUM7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