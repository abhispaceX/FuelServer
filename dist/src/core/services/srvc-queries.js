"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcQueriesUpdateMany = exports.srvcQueriesUpdate = exports.srvcQueriesReadMany = exports.srvcQueriesReadFirstorThrow = exports.srvcQueriesReadFirst = exports.srvcQueriesReadManyById = exports.srvcQueriesReadById = exports.srvcQueriesRead = exports.srvcQueriesDeleteMany = exports.srvcQueriesDelete = exports.srvcQueriesCreateMany = exports.srvcQueriesCreate = exports.srvcQueriesCacheByObject = exports.queriesInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.queriesInclude = {
    select: {
        id: true,
    }
};
let include = {
    Analytic: index_1.analyticInclude,
};
function srvcQueriesCacheByObject(queriess) {
    if (queriess) {
        queriess.map((e) => {
            if (e?.id) {
                prisma_1.mongo.queries
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((queries) => {
                    if (queries)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "queries_" + queries.id, data: queries }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "queries_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcQueriesCacheByObject = srvcQueriesCacheByObject;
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "queries_" + queriesModel.id, data: queries }]);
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
        include: include,
    });
    for (let queriesModel of queriesModels) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "queries_" + queriesModel.id, data: queries }]);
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "queries_" + queriesModel.id }]);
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
        include: include,
    });
    await client.queries.deleteMany(queries);
    for (let queriesModel of queriesModels) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "queries_" + queriesModel.id }]);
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
        let queries = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "queries_" + id }]);
        if (!queries[0]) {
            queries = await client.queries.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (queries) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "queries_" + id, data: queries }]);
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
                let query = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "queries_" + id }]);
                if (!query[0]) {
                    query = await client.queries.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (query) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "queries_" + id, data: query }]);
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
        return [null];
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "queries_" + queriesModel.id, data: queries }]);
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
        include: include,
    });
    for (let queriesModel of queriesModels) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "queries_" + queriesModel.id, data: queries }]);
    }
    return queriesModels;
}
exports.srvcQueriesUpdateMany = srvcQueriesUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1xdWVyaWVzLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvcmUvc2VydmljZXMvc3J2Yy1xdWVyaWVzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUFvRjtBQUNwRixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBT3JCLFFBQUEsY0FBYyxHQUFHO0lBQzdCLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO0tBQ1I7Q0FDRCxDQUFDO0FBZUYsSUFBSSxPQUFPLEdBQUc7SUFDYixRQUFRLEVBQUUsdUJBQWU7Q0FDekIsQ0FBQztBQUVGLFNBQWdCLHdCQUF3QixDQUFDLFFBQWU7SUFDdkQsSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUNkLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN2QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxjQUFLLENBQUMsT0FBTztxQkFDWCxVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxPQUFPLEVBQUUsRUFBRTtvQkFDakIsSUFBSSxPQUFPO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxVQUFVLEdBQUcsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDcEYsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUM5RCxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFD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