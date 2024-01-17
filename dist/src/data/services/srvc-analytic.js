"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAnalyticUpdateMany = exports.srvcAnalyticUpdate = exports.srvcAnalyticReadMany = exports.srvcAnalyticReadFirstorThrow = exports.srvcAnalyticReadFirst = exports.srvcAnalyticReadManyById = exports.srvcAnalyticReadById = exports.srvcAnalyticRead = exports.srvcAnalyticDeleteMany = exports.srvcAnalyticDelete = exports.srvcAnalyticCreateMany = exports.srvcAnalyticCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Dashboard: true,
    Query: true,
};
/**
 * Creates an analytic and an associated account in a database.
 *
 * @param {mongoPrisma.AnalyticCreateArgs} query - An object containing analytic and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created analytic.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAnalyticCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let analytic = await client.analytic.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: analytic.id, data: analytic }]);
    return analytic;
}
exports.srvcAnalyticCreate = srvcAnalyticCreate;
/**
 * Creates an analytic and an associated account in a database.
 *
 * @param {mongoPrisma.AnalyticCreateManyArgs} query - An object containing analytic and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created analytic.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAnalyticCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.analytic.createMany(query);
    let where = query.data;
    let analytics = await client.analytic.findMany({
        where: where,
        include: include,
    });
    for (let analytic of analytics) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: analytic.id, data: analytic }]);
    }
    return analytics;
}
exports.srvcAnalyticCreateMany = srvcAnalyticCreateMany;
/**
 * Deletes an analytic, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AnalyticDeleteArgs} query - An object containing information related to the analytic to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted analytic if successful.
 * @throws {Error} - If the analytic or associated entities are not found or the operation is not valid.
 */
async function srvcAnalyticDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let analytic = await client.analytic.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: analytic.id }]);
    return analytic;
}
exports.srvcAnalyticDelete = srvcAnalyticDelete;
/**
 * Deletes an analytic, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AnalyticDeleteManyArgs} query - An object containing information related to the analytic to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted analytic if successful.
 * @throws {Error} - If the analytic or associated entities are not found or the operation is not valid.
 */
async function srvcAnalyticDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let analytics = await client.analytic.findMany({
        where: query.where,
        include: include,
    });
    await client.analytic.deleteMany(query);
    for (let analytic of analytics) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: analytic.id }]);
    }
    return analytics;
}
exports.srvcAnalyticDeleteMany = srvcAnalyticDeleteMany;
/**
 * Finds and retrieves an analytic from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindUniqueArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.analytic.findUnique(query);
}
exports.srvcAnalyticRead = srvcAnalyticRead;
/**
 * Finds and retrieves an analytic from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let analytic = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!analytic[0]) {
            analytic = await client.analytic.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (analytic) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: analytic }]);
            }
            return analytic;
        }
        else {
            return analytic[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcAnalyticReadById = srvcAnalyticReadById;
/**
 * Finds and retrieves analytics from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let analytics = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let analytic = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!analytic[0]) {
                    analytic = await client.analytic.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (analytic) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: analytic }]);
                    }
                    analytics.push(analytic);
                }
                else {
                    analytics.push(analytic[0]);
                }
            }
            else {
                analytics.push(null);
            }
        }));
        return analytics;
    }
    else {
        return [null];
    }
}
exports.srvcAnalyticReadManyById = srvcAnalyticReadManyById;
/**
 * Finds and retrieves first analytic from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindFirstArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.analytic.findFirst(query);
}
exports.srvcAnalyticReadFirst = srvcAnalyticReadFirst;
/**
 * Finds and retrieves first analytic from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.AnalyticFindFirstOrThrowArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.analytic.findFirstOrThrow(query);
}
exports.srvcAnalyticReadFirstorThrow = srvcAnalyticReadFirstorThrow;
/**
 * Finds and retrieves analytics from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindManyArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.analytic.findMany(query);
}
exports.srvcAnalyticReadMany = srvcAnalyticReadMany;
/**
 * Updates a analytic in a database based on the provided data.
 *
 * @param {mongoPrisma.AnalyticUpdateArgs} query - An object containing information for updating the analytic.
 * @returns {Promise<Object>} - A Promise that resolves to the updated analytic if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAnalyticUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let analytic = await client.analytic.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: analytic.id, data: analytic }]);
    return analytic;
}
exports.srvcAnalyticUpdate = srvcAnalyticUpdate;
/**
 * Updates analytics in a database based on the provided data.
 *
 * @param {mongoPrisma.AnalyticUpdateManyArgs} query - An object containing information for updating the analytic.
 * @returns {Promise<Object>} - A Promise that resolves to the updated analytic if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAnalyticUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.analytic.updateMany(query);
    let analytics = await client.analytic.findMany({
        where: query.where,
        include: include,
    });
    for (let analytic of analytics) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: analytic.id, data: analytic }]);
    }
    return analytics;
}
exports.srvcAnalyticUpdateMany = srvcAnalyticUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hbmFseXRpYy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYW5hbHl0aWMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFrQztBQUdsQyxJQUFJLE9BQU8sR0FBRztJQUNiLFNBQVMsRUFBRSxJQUFJO0lBQ2YsS0FBSyxFQUFFLElBQUk7Q0FDWCxDQUFDO0FBRUY7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUFDLEtBQXFDLEVBQUUsT0FBZ0M7SUFDL0csSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxRQUFRLENBQUMsTUFBTSxDQUFDO1FBQzNDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsUUFBUSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ2pFLE9BQU8sUUFBUSxDQUFDO0FBQ2pCLENBQUM7QUFSRCxnREFRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxzQkFBc0IsQ0FBQyxLQUF5QyxFQUFFLE9BQWdDO0lBQ3ZILElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN4QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFDO0lBQzVCLElBQUksU0FBUyxHQUFHLE1BQU0sTUFBTSxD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