"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcPaymentTransactionUpdateMany = exports.srvcPaymentTransactionUpdate = exports.srvcPaymentTransactionReadMany = exports.srvcPaymentTransactionReadFirstorThrow = exports.srvcPaymentTransactionReadFirst = exports.srvcPaymentTransactionReadManyById = exports.srvcPaymentTransactionReadById = exports.srvcPaymentTransactionRead = exports.srvcPaymentTransactionDeleteMany = exports.srvcPaymentTransactionDelete = exports.srvcPaymentTransactionCreateMany = exports.srvcPaymentTransactionCreate = exports.srvcPaymentTransactionCacheByObject = exports.paymentTransactionInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.paymentTransactionInclude = {
    select: {
        id: true,
    },
};
// paymentTransaction will have accurate data of
// Account: true
let include = {
    Account: index_1.accountInclude, //{cud}
};
function srvcPaymentTransactionCacheByObject(paymentTransactions) {
    if (paymentTransactions) {
        paymentTransactions.map((e) => {
            if (e?.id) {
                prisma_1.postgres.paymentTransaction
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((paymentTransaction) => {
                    if (paymentTransaction)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "paymentTransaction_" + paymentTransaction.id, data: paymentTransaction }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "paymentTransaction_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcPaymentTransactionCacheByObject = srvcPaymentTransactionCacheByObject;
/**
 * Creates an paymentTransaction and an associated account in a database.
 *
 * @param {postgresPrisma.PaymentTransactionCreateArgs} query - An object containing paymentTransaction and account data.
 * @returns {Promise<srvcPaymentTransactionCreateType>} - A Promise that resolves to the created paymentTransaction.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcPaymentTransactionCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let paymentTransaction = await client.paymentTransaction.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "paymentTransaction_" + paymentTransaction.id, data: paymentTransaction }]);
        (0, index_1.srvcAccountCacheByObject)([paymentTransaction.Account]);
    }
    return paymentTransaction;
}
exports.srvcPaymentTransactionCreate = srvcPaymentTransactionCreate;
/**
 * Creates an paymentTransaction and an associated account in a database.
 *
 * @param {postgresPrisma.PaymentTransactionCreateManyArgs} query - An object containing paymentTransaction and account data.
 * @returns {Promise<srvcPaymentTransactionCreateManyType>} - A Promise that resolves to the created paymentTransaction.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcPaymentTransactionCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.paymentTransaction.createMany(query);
    let where = query.data;
    let paymentTransactions = await client.paymentTransaction.findMany({
        where: where,
        include: include,
    });
    for (let paymentTransaction of paymentTransactions) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "paymentTransaction_" + paymentTransaction.id, data: paymentTransaction }]);
            (0, index_1.srvcAccountCacheByObject)([paymentTransaction.Account]);
        }
    }
    return paymentTransactions;
}
exports.srvcPaymentTransactionCreateMany = srvcPaymentTransactionCreateMany;
/**
 * Deletes an paymentTransaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.PaymentTransactionDeleteArgs} query - An object containing information related to the paymentTransaction to be deleted.
 * @returns {Promise<srvcPaymentTransactionDeleteType>} - A Promise that resolves to the deleted paymentTransaction if successful.
 * @throws {Error} - If the paymentTransaction or associated entities are not found or the operation is not valid.
 */
async function srvcPaymentTransactionDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let paymentTransaction = await client.paymentTransaction.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "paymentTransaction_" + paymentTransaction.id }]);
        (0, index_1.srvcAccountCacheByObject)([paymentTransaction.Account]);
    }
    return paymentTransaction;
}
exports.srvcPaymentTransactionDelete = srvcPaymentTransactionDelete;
/**
 * Deletes an paymentTransaction, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.PaymentTransactionDeleteManyArgs} query - An object containing information related to the paymentTransaction to be deleted.
 * @returns {Promise<srvcPaymentTransactionDeleteManyType>} - A Promise that resolves to the deleted paymentTransaction if successful.
 * @throws {Error} - If the paymentTransaction or associated entities are not found or the operation is not valid.
 */
async function srvcPaymentTransactionDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let paymentTransactions = await client.paymentTransaction.findMany({
        where: query.where,
        include: include,
    });
    await client.paymentTransaction.deleteMany(query);
    for (let paymentTransaction of paymentTransactions) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "paymentTransaction_" + paymentTransaction.id }]);
            (0, index_1.srvcAccountCacheByObject)([paymentTransaction.Account]);
        }
    }
    return paymentTransactions;
}
exports.srvcPaymentTransactionDeleteMany = srvcPaymentTransactionDeleteMany;
/**
 * Finds and retrieves an paymentTransaction from a database based on specified criteria.
 *
 * @param {postgresPrisma.PaymentTransactionFindUniqueArgs} query - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPaymentTransactionRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.paymentTransaction.findUnique(query);
}
exports.srvcPaymentTransactionRead = srvcPaymentTransactionRead;
/**
 * Finds and retrieves an paymentTransaction from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadByIdType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPaymentTransactionReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let paymentTransaction = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "paymentTransaction_" + id }]);
        if (!paymentTransaction[0]) {
            paymentTransaction = await client.paymentTransaction.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (paymentTransaction) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "paymentTransaction_" + id, data: paymentTransaction }]);
            }
            return paymentTransaction;
        }
        else {
            return paymentTransaction[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcPaymentTransactionReadById = srvcPaymentTransactionReadById;
/**
 * Finds and retrieves paymentTransactions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadManyByIdType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPaymentTransactionReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let paymentTransactions = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let paymentTransaction = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "paymentTransaction_" + id }]);
                if (!paymentTransaction[0]) {
                    paymentTransaction = await client.paymentTransaction.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (paymentTransaction) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "paymentTransaction_" + id, data: paymentTransaction }]);
                    }
                    paymentTransactions.push(paymentTransaction);
                }
                else {
                    paymentTransactions.push(paymentTransaction[0]);
                }
            }
            else {
                paymentTransactions.push(null);
            }
        }));
        return paymentTransactions;
    }
    else {
        return [null];
    }
}
exports.srvcPaymentTransactionReadManyById = srvcPaymentTransactionReadManyById;
/**
 * Finds and retrieves first paymentTransaction from a database based on specified criteria.
 *
 * @param {postgresPrisma.PaymentTransactionFindFirstArgs} query - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadFirstType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPaymentTransactionReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.paymentTransaction.findFirst(query);
}
exports.srvcPaymentTransactionReadFirst = srvcPaymentTransactionReadFirst;
/**
 * Finds and retrieves first paymentTransaction from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.PaymentTransactionFindFirstOrThrowArgs} query - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadFirstorThrowType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPaymentTransactionReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.paymentTransaction.findFirstOrThrow(query);
}
exports.srvcPaymentTransactionReadFirstorThrow = srvcPaymentTransactionReadFirstorThrow;
/**
 * Finds and retrieves paymentTransactions from a database based on specified criteria.
 *
 * @param {postgresPrisma.PaymentTransactionFindManyArgs} query - An object containing search criteria and options for paymentTransaction retrieval.
 * @returns {Promise<srvcPaymentTransactionReadManyType>} - A Promise that resolves to an array of paymentTransactions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPaymentTransactionReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.paymentTransaction.findMany(query);
}
exports.srvcPaymentTransactionReadMany = srvcPaymentTransactionReadMany;
/**
 * Updates a paymentTransaction in a database based on the provided data.
 *
 * @param {postgresPrisma.PaymentTransactionUpdateArgs} query - An object containing information for updating the paymentTransaction.
 * @returns {Promise<srvcPaymentTransactionUpdateType>} - A Promise that resolves to the updated paymentTransaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcPaymentTransactionUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let paymentTransaction = await client.paymentTransaction.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "paymentTransaction_" + paymentTransaction.id, data: paymentTransaction }]);
        (0, index_1.srvcAccountCacheByObject)([paymentTransaction.Account]);
    }
    return paymentTransaction;
}
exports.srvcPaymentTransactionUpdate = srvcPaymentTransactionUpdate;
/**
 * Updates paymentTransactions in a database based on the provided data.
 *
 * @param {postgresPrisma.PaymentTransactionUpdateManyArgs} query - An object containing information for updating the paymentTransaction.
 * @returns {Promise<srvcPaymentTransactionUpdateManyType>} - A Promise that resolves to the updated paymentTransaction if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcPaymentTransactionUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.paymentTransaction.updateMany(query);
    let paymentTransactions = await client.paymentTransaction.findMany({
        where: query.where,
        include: include,
    });
    for (let paymentTransaction of paymentTransactions) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "paymentTransaction_" + paymentTransaction.id, data: paymentTransaction }]);
            (0, index_1.srvcAccountCacheByObject)([paymentTransaction.Account]);
        }
    }
    return paymentTransactions;
}
exports.srvcPaymentTransactionUpdateMany = srvcPaymentTransactionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wYXltZW50VHJhbnNhY3Rpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXBheW1lbnRUcmFuc2FjdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBK0c7QUFDL0csa0RBQXNEO0FBQ3RELHNDQUFxQztBQU94QixRQUFBLHlCQUF5QixHQUFHO0lBQ3hDLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO0tBQ1I7Q0FDRCxDQUFDO0FBZUYsZ0RBQWdEO0FBQ2hELGdCQUFnQjtBQUVoQixJQUFJLE9BQU8sR0FBRztJQUNiLE9BQU8sRUFBRSxzQkFBYyxFQUFFLE9BQU87Q0FDaEMsQ0FBQztBQUVGLFNBQWdCLG1DQUFtQyxDQUFDLG1CQUEwQjtJQUM3RSxJQUFJLG1CQUFtQixFQUFFLENBQUM7UUFDekIsbUJBQW1CLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDbEMsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxrQkFBa0I7cUJBQ3pCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGtCQUFrQixFQUFFLEVBQUU7b0JBQzVCLElBQUksa0JBQWtCO3dCQUNyQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUscUJBQXFCLEdBQUcsa0JBQWtCLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxrQkFBa0IsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3pHLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxxQkFBcUIsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLENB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