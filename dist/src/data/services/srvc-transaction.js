"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcTransactionUpdateMany = exports.srvcTransactionUpdate = exports.srvcTransactionReadMany = exports.srvcTransactionReadFirstorThrow = exports.srvcTransactionReadFirst = exports.srvcTransactionReadManyById = exports.srvcTransactionReadById = exports.srvcTransactionRead = exports.srvcTransactionDeleteMany = exports.srvcTransactionDelete = exports.srvcTransactionCreateMany = exports.srvcTransactionCreate = exports.srvcTransactionCacheByObject = exports.transactionInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.transactionInclude = {
    select: {
        id: true,
    },
};
//Transaction will have accurate data of
// Component: false
// MessagingPolicy: false
let include = {
    Action: index_1.actionInclude,
    Components: index_1.componentInclude, //{cud}
    MessagingPolicy: index_1.messagingPolicyInclude, //{cud}
    DeviceSessions: index_1.deviceSessionInclude,
    Device: index_1.deviceInclude,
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "transaction_" + e.id, data: transaction }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "transaction_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "transaction_" + transaction.id, data: transaction }]);
        (0, index_1.srvcComponentCacheByObject)(transaction.Components);
        (0, index_1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
        (0, index_1.srvcActionCacheByObject)([transaction.Action]);
        (0, index_1.srvcDeviceSessionCacheByObject)(transaction.DeviceSessions);
        (0, index_1.srvcDeviceCacheByObject)([transaction.Device]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "transaction_" + transaction.id, data: transaction }]);
            (0, index_1.srvcComponentCacheByObject)(transaction.Components);
            (0, index_1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
            (0, index_1.srvcActionCacheByObject)([transaction.Action]);
            (0, index_1.srvcDeviceSessionCacheByObject)(transaction.DeviceSessions);
            (0, index_1.srvcDeviceCacheByObject)([transaction.Device]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "transaction_" + transaction.id }]);
        (0, index_1.srvcComponentCacheByObject)(transaction.Components);
        (0, index_1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
        (0, index_1.srvcActionCacheByObject)([transaction.Action]);
        (0, index_1.srvcDeviceSessionCacheByObject)(transaction.DeviceSessions);
        (0, index_1.srvcDeviceCacheByObject)([transaction.Device]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "transaction_" + transaction.id }]);
            (0, index_1.srvcComponentCacheByObject)(transaction.Components);
            (0, index_1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
            (0, index_1.srvcActionCacheByObject)([transaction.Action]);
            (0, index_1.srvcDeviceSessionCacheByObject)(transaction.DeviceSessions);
            (0, index_1.srvcDeviceCacheByObject)([transaction.Device]);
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
        let transaction = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "transaction_" + id }]);
        if (!transaction[0]) {
            transaction = await client.transaction.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (transaction) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "transaction_" + id, data: transaction }]);
            }
            return transaction;
        }
        else {
            if (transaction[0]?.messagingPolicyId) {
                transaction[0].MessagingPolicy = await (0, index_1.srvcMessagingPolicyReadById)(transaction[0]?.messagingPolicyId);
                delete transaction[0].MessagingPolicy.CommunicationPolicy;
                delete transaction[0].MessagingPolicy.Parameters;
                delete transaction[0].MessagingPolicy.Transactions;
            }
            if (transaction[0]?.componentId) {
                transaction[0].Component = await (0, index_1.srvcComponentReadById)(transaction[0]?.componentId);
                delete transaction[0].Component.Device;
                delete transaction[0].Component.Transactions;
            }
            if (transaction[0]?.actionId) {
                transaction[0].Action = await (0, index_1.srvcActionReadById)(transaction[0]?.actionId);
                delete transaction[0].Action.Notifications;
                delete transaction[0].Action.Transactions;
                delete transaction[0].Action.DeviceSessions;
            }
            if (transaction[0]?.deviceSessionId) {
                transaction[0].DeviceSession = await (0, index_1.srvcDeviceSessionReadById)(transaction[0]?.deviceSessionId);
                delete transaction[0].DeviceSession.Device;
                delete transaction[0].DeviceSession.Transactions;
                delete transaction[0].DeviceSession.ActiveAction;
                delete transaction[0].DeviceSession.DeviceSessionConfig;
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
                let transaction = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "transaction_" + id }]);
                if (!transaction[0]) {
                    transaction = await client.transaction.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (transaction) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "transaction_" + id, data: transaction }]);
                    }
                    transactions.push(transaction);
                }
                else {
                    if (transaction[0]?.messagingPolicyId) {
                        transaction[0].MessagingPolicy = await (0, index_1.srvcMessagingPolicyReadById)(transaction[0]?.messagingPolicyId);
                        delete transaction[0].MessagingPolicy.CommunicationPolicy;
                        delete transaction[0].MessagingPolicy.Parameters;
                        delete transaction[0].MessagingPolicy.Transactions;
                    }
                    if (transaction[0]?.componentId) {
                        transaction[0].Component = await (0, index_1.srvcComponentReadById)(transaction[0]?.componentId);
                        delete transaction[0].Component.Device;
                        delete transaction[0].Component.Transactions;
                    }
                    if (transaction[0]?.actionId) {
                        transaction[0].Action = await (0, index_1.srvcComponentReadById)(transaction[0]?.actionId);
                        delete transaction[0].Action.Notifications;
                        delete transaction[0].Action.Transactions;
                        delete transaction[0].Action.DeviceSessions;
                    }
                    if (transaction[0]?.deviceSessionId) {
                        transaction[0].DeviceSession = await (0, index_1.srvcComponentReadById)(transaction[0]?.deviceSessionId);
                        delete transaction[0].DeviceSession.Device;
                        delete transaction[0].DeviceSession.Transactions;
                        delete transaction[0].DeviceSession.ActiveAction;
                        delete transaction[0].DeviceSession.DeviceSessionConfig;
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "transaction_" + transaction.id, data: transaction }]);
        (0, index_1.srvcComponentCacheByObject)(transaction.Components);
        (0, index_1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
        (0, index_1.srvcActionCacheByObject)([transaction.Action]);
        (0, index_1.srvcDeviceSessionCacheByObject)(transaction.DeviceSessions);
        (0, index_1.srvcDeviceCacheByObject)([transaction.Device]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "transaction_" + transaction.id, data: transaction }]);
            (0, index_1.srvcComponentCacheByObject)(transaction.Components);
            (0, index_1.srvcMessagingPolicyCacheByObject)([transaction.MessagingPolicy]);
            (0, index_1.srvcActionCacheByObject)([transaction.Action]);
            (0, index_1.srvcDeviceSessionCacheByObject)(transaction.DeviceSessions);
            (0, index_1.srvcDeviceCacheByObject)([transaction.Device]);
        });
    }
    return transactions;
}
exports.srvcTransactionUpdateMany = srvcTransactionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10cmFuc2FjdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtdHJhbnNhY3Rpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBcUJpQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBT3JCLFFBQUEsa0JBQWtCLEdBQUc7SUFDakMsTUFBTSxFQUFFO1FBQ1AsRUFBRSxFQUFFLElBQUk7S0FDUjtDQUNELENBQUM7QUFtQ0Ysd0NBQXdDO0FBQ3hDLG1CQUFtQjtBQUNuQix5QkFBeUI7QUFFekIsSUFBSSxPQUFPLEdBQUc7SUFDYixNQUFNLEVBQUUscUJBQWE7SUFDckIsVUFBVSxFQUFFLHdCQUFnQixFQUFFLE9BQU87SUFDckMsZUFBZSxFQUFFLDhCQUFzQixFQUFFLE9BQU87SUFDaEQsY0FBYyxFQUFFLDRCQUFvQjtJQUNwQyxNQUFNLEVBQUUscUJBQWE7Q0FDckIsQ0FBQztBQUVGLFNBQWdCLDRCQUE0QixDQUFDLFlBQWlCO0lBQzdELElBQUksWUFBWSxFQUFFLENBQUM7UUFDbEIsWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzNCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxXQUFXO3FCQUNmLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRSxFQUFFO29CQUNyQixJQUFJLFdBQVc7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUMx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