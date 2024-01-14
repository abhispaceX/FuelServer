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
        include: include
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
        include: include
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
        include: include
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
        include: include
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let analytic = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!analytic[0]) {
        analytic = await client.analytic.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (analytic) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: analytic }]);
        }
        return analytic;
    }
    return analytic[0];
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let analytics = [];
    await Promise.all(ids.map(async (id) => {
        let analytic = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!analytic[0]) {
            analytic = await client.analytic.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (analytic) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: analytic }]);
            }
            analytics.push(analytic);
        }
        else {
            analytics.push(analytic[0]);
        }
    }));
    return analytics;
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
        include: include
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
        include: include
    });
    for (let analytic of analytics) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: analytic.id, data: analytic }]);
    }
    return analytics;
}
exports.srvcAnalyticUpdateMany = srvcAnalyticUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hbmFseXRpYy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYW5hbHl0aWMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFrQztBQUtsQyxJQUFJLE9BQU8sR0FBRztJQUNWLFNBQVMsRUFBRSxJQUFJO0lBQ2YsS0FBSyxFQUFFLElBQUk7Q0FDZCxDQUFBO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUFFLEtBQXFDLEVBQUUsT0FBZ0M7SUFDaEgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxRQUFRLENBQUMsTUFBTSxDQUFDO1FBQzNDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsUUFBUSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzlELE9BQU8sUUFBUSxDQUFBO0FBQ2hCLENBQUM7QUFSRCxnREFRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxzQkFBc0IsQ0FBRSxLQUF5QyxFQUFFLE9BQWdDO0lBQ3hILElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN4QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFBO0lBQzNCLElBQUksU0FBUyxHQUFHLE1BQU0sTUFBTSxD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