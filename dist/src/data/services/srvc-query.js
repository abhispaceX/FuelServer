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
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let queries = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!queries[0]) {
            queries = await client.queries.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (queries) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: queries }]);
            }
            return queries;
        }
        else {
            return queries[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let queries = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let query = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!query[0]) {
                    query = await client.queries.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (query) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: query }]);
                    }
                    queries.push(query);
                }
                else {
                    queries.push(query[0]);
                }
            }
            else {
                queries.push(null);
            }
        }));
        return queries;
    }
    else {
        return null;
    }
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