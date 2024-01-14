"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcQueriesUpdateMany = exports.srvcQueriesUpdate = exports.srvcQueriesReadMany = exports.srvcQueriesReadFirstorThrow = exports.srvcQueriesReadFirst = exports.srvcQueriesReadManyById = exports.srvcQueriesReadById = exports.srvcQueriesRead = exports.srvcQueriesDeleteMany = exports.srvcQueriesDelete = exports.srvcQueriesCreateMany = exports.srvcQueriesCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Analytic: true,
};
/**
 * Creates an queries and an associated account in a database.
 *
 * @param {mongoPrisma.QueriesCreateArgs} queries - An object containing queries and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created queries.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcQueriesCreate(queries, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let queriesModel = await client.queries.create({
        data: queries.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: queriesModel.id, data: queries }]);
    return queriesModel;
}
exports.srvcQueriesCreate = srvcQueriesCreate;
/**
 * Creates an queries and an associated account in a database.
 *
 * @param {mongoPrisma.QueriesCreateManyArgs} queries - An object containing queries and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created queries.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcQueriesCreateMany(queries, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.queries.createMany(queries);
    let where = queries.data;
    let queriesModels = await client.queries.findMany({
        where: where,
        include: include
    });
    for (let queriesModel of queriesModels) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: queriesModel.id, data: queries }]);
    }
    return queriesModels;
}
exports.srvcQueriesCreateMany = srvcQueriesCreateMany;
/**
 * Deletes an queries, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.QueriesDeleteArgs} queries - An object containing information related to the queries to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted queries if successful.
 * @throws {Error} - If the queries or associated entities are not found or the operation is not valid.
 */
async function srvcQueriesDelete(queries, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let queriesModel = await client.queries.delete({
        where: queries.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: queriesModel.id }]);
    return queriesModel;
}
exports.srvcQueriesDelete = srvcQueriesDelete;
/**
 * Deletes an queries, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.QueriesDeleteManyArgs} queries - An object containing information related to the queries to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted queries if successful.
 * @throws {Error} - If the queries or associated entities are not found or the operation is not valid.
 */
async function srvcQueriesDeleteMany(queries, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let queriesModels = await client.queries.findMany({
        where: queries.where,
        include: include
    });
    await client.queries.deleteMany(queries);
    for (let queriesModel of queriesModels) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: queriesModel.id }]);
    }
    return queriesModels;
}
exports.srvcQueriesDeleteMany = srvcQueriesDeleteMany;
/**
 * Finds and retrieves an queries from a database based on specified criteria.
 *
 * @param {mongoPrisma.QueriesFindUniqueArgs} queries - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcQueriesRead(queries, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.queries.findUnique(queries);
}
exports.srvcQueriesRead = srvcQueriesRead;
/**
 * Finds and retrieves an queries from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcQueriesReadById(id, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let queries = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!queries[0]) {
        queries = await client.queries.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (queries) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: queries }]);
        }
        return queries;
    }
    return queries[0];
}
exports.srvcQueriesReadById = srvcQueriesReadById;
/**
 * Finds and retrieves queriess from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcQueriesReadManyById(ids, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let queries = [];
    await Promise.all(ids.map(async (id) => {
        let queries = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!queries[0]) {
            queries = await client.queries.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (queries) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: queries }]);
            }
            queries.push(queries);
        }
        else {
            queries.push(queries[0]);
        }
    }));
    return queries;
}
exports.srvcQueriesReadManyById = srvcQueriesReadManyById;
/**
 * Finds and retrieves first queries from a database based on specified criteria.
 *
 * @param {mongoPrisma.QueriesFindFirstArgs} queries - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcQueriesReadFirst(queries, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.queries.findFirst(queries);
}
exports.srvcQueriesReadFirst = srvcQueriesReadFirst;
/**
 * Finds and retrieves first queries from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.QueriesFindFirstOrThrowArgs} queries - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcQueriesReadFirstorThrow(queries, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.queries.findFirstOrThrow(queries);
}
exports.srvcQueriesReadFirstorThrow = srvcQueriesReadFirstorThrow;
/**
 * Finds and retrieves queriess from a database based on specified criteria.
 *
 * @param {mongoPrisma.QueriesFindManyArgs} queries - An object containing search criteria and options for queries retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of queriess that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcQueriesReadMany(queries, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.queries.findMany(queries);
}
exports.srvcQueriesReadMany = srvcQueriesReadMany;
/**
 * Updates a queries in a database based on the provided data.
 *
 * @param {mongoPrisma.QueriesUpdateArgs} queries - An object containing information for updating the queries.
 * @returns {Promise<Object>} - A Promise that resolves to the updated queries if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcQueriesUpdate(queries, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let queriesModel = await client.queries.update({
        where: queries.where,
        data: queries.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: queriesModel.id, data: queries }]);
    return queriesModel;
}
exports.srvcQueriesUpdate = srvcQueriesUpdate;
/**
 * Updates queriess in a database based on the provided data.
 *
 * @param {mongoPrisma.QueriesUpdateManyArgs} queries - An object containing information for updating the queries.
 * @returns {Promise<Object>} - A Promise that resolves to the updated queries if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcQueriesUpdateMany(queries, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.queries.updateMany(queries);
    let queriesModels = await client.queries.findMany({
        where: queries.where,
        include: include
    });
    for (let queriesModel of queriesModels) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: queriesModel.id, data: queries }]);
    }
    return queriesModels;
}
exports.srvcQueriesUpdateMany = srvcQueriesUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1xdWVyeS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtcXVlcnkudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFrQztBQUtsQyxJQUFJLE9BQU8sR0FBRztJQUNWLFFBQVEsRUFBRSxJQUFJO0NBQ2pCLENBQUE7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUUsT0FBc0MsRUFBRSxPQUFnQztJQUNoSCxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksWUFBWSxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUM7UUFDOUMsSUFBSSxFQUFFLE9BQU8sQ0FBQyxJQUFJO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxZQUFZLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDakUsT0FBTyxZQUFZLENBQUE7QUFDcEIsQ0FBQztBQVJELDhDQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFFLE9BQTBDLEVBQUUsT0FBZ0M7SUFDeEgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBQ3pDLElBQUksS0FBSyxHQUFRLE9BQU8sQ0FBQyxJQUFJLENBQUE7SUFDN0IsSUFBSSxhQUFhLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQztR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