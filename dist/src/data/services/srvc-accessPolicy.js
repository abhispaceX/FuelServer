"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAccessPolicyUpdateMany = exports.srvcAccessPolicyUpdate = exports.srvcAccessPolicyReadMany = exports.srvcAccessPolicyReadFirstorThrow = exports.srvcAccessPolicyReadFirst = exports.srvcAccessPolicyReadManyById = exports.srvcAccessPolicyReadById = exports.srvcAccessPolicyRead = exports.srvcAccessPolicyDeleteMany = exports.srvcAccessPolicyDelete = exports.srvcAccessPolicyCreateMany = exports.srvcAccessPolicyCreate = exports.srvcAccessPolicyCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//accessPolicy will have accurate data of
// Device: true
let include = {
    Device: true, //{cud}
};
function srvcAccessPolicyCacheByObject(accessPolicies) {
    if (accessPolicies) {
        accessPolicies.map((e) => {
            if (e?.id) {
                prisma_1.mongo.accessPolicy
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((accessPolicy) => {
                    if (accessPolicy)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: accessPolicy }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcAccessPolicyCacheByObject = srvcAccessPolicyCacheByObject;
/**
 * Creates an accessPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.AccessPolicyCreateArgs} query - An object containing accessPolicy and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created accessPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAccessPolicyCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let accessPolicy = await client.accessPolicy.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: accessPolicy.id, data: accessPolicy }]);
        (0, index_1.srvcDeviceCacheByObject)([accessPolicy.Device]);
    }
    return accessPolicy;
}
exports.srvcAccessPolicyCreate = srvcAccessPolicyCreate;
/**
 * Creates an accessPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.AccessPolicyCreateManyArgs} query - An object containing accessPolicy and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created accessPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAccessPolicyCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.accessPolicy.createMany(query);
    let where = query.data;
    let accessPolicies = await client.accessPolicy.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        accessPolicies.map((accessPolicy) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: accessPolicy.id, data: accessPolicy }]);
            (0, index_1.srvcDeviceCacheByObject)([accessPolicy.Device]);
        });
    }
    return accessPolicies;
}
exports.srvcAccessPolicyCreateMany = srvcAccessPolicyCreateMany;
/**
 * Deletes an accessPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AccessPolicyDeleteArgs} query - An object containing information related to the accessPolicy to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted accessPolicy if successful.
 * @throws {Error} - If the accessPolicy or associated entities are not found or the operation is not valid.
 */
async function srvcAccessPolicyDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let accessPolicy = await client.accessPolicy.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: accessPolicy.id }]);
        (0, index_1.srvcDeviceCacheByObject)([accessPolicy.Device]);
    }
    return accessPolicy;
}
exports.srvcAccessPolicyDelete = srvcAccessPolicyDelete;
/**
 * Deletes an accessPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AccessPolicyDeleteManyArgs} query - An object containing information related to the accessPolicy to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted accessPolicy if successful.
 * @throws {Error} - If the accessPolicy or associated entities are not found or the operation is not valid.
 */
async function srvcAccessPolicyDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let accessPolicies = await client.accessPolicy.findMany({
        where: query.where,
        include: include,
    });
    await client.accessPolicy.deleteMany(query);
    if (!mongoTx) {
        accessPolicies.map((accessPolicy) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: accessPolicy.id }]);
            (0, index_1.srvcDeviceCacheByObject)([accessPolicy.Device]);
        });
    }
    return accessPolicies;
}
exports.srvcAccessPolicyDeleteMany = srvcAccessPolicyDeleteMany;
/**
 * Finds and retrieves an accessPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.AccessPolicyFindUniqueArgs} query - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessPolicyRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.accessPolicy.findUnique(query);
}
exports.srvcAccessPolicyRead = srvcAccessPolicyRead;
/**
 * Finds and retrieves an accessPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessPolicyReadById(id, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let accessPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!accessPolicy[0]) {
        accessPolicy = await client.accessPolicy.findUnique({
            where: {
                id: id,
            },
            include: include,
        });
        if (accessPolicy) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: accessPolicy }]);
        }
        return accessPolicy;
    }
    return accessPolicy[0];
}
exports.srvcAccessPolicyReadById = srvcAccessPolicyReadById;
/**
 * Finds and retrieves accessPolicys from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessPolicyReadManyById(ids, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let accessPolicies = [];
    await Promise.all(ids.map(async (id) => {
        let accessPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!accessPolicy[0]) {
            accessPolicy = await client.accessPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (accessPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: accessPolicy }]);
            }
            accessPolicies.push(accessPolicy);
        }
        else {
            accessPolicies.push(accessPolicy[0]);
        }
    }));
    return accessPolicies;
}
exports.srvcAccessPolicyReadManyById = srvcAccessPolicyReadManyById;
/**
 * Finds and retrieves first accessPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.AccessPolicyFindFirstArgs} query - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessPolicyReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.accessPolicy.findFirst(query);
}
exports.srvcAccessPolicyReadFirst = srvcAccessPolicyReadFirst;
/**
 * Finds and retrieves first accessPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.AccessPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessPolicyReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.accessPolicy.findFirstOrThrow(query);
}
exports.srvcAccessPolicyReadFirstorThrow = srvcAccessPolicyReadFirstorThrow;
/**
 * Finds and retrieves accessPolicys from a database based on specified criteria.
 *
 * @param {mongoPrisma.AccessPolicyFindManyArgs} query - An object containing search criteria and options for accessPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessPolicyReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.accessPolicy.findMany(query);
}
exports.srvcAccessPolicyReadMany = srvcAccessPolicyReadMany;
/**
 * Updates a accessPolicy in a database based on the provided data.
 *
 * @param {mongoPrisma.AccessPolicyUpdateArgs} query - An object containing information for updating the accessPolicy.
 * @returns {Promise<Object>} - A Promise that resolves to the updated accessPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAccessPolicyUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let accessPolicy = await client.accessPolicy.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: accessPolicy.id, data: accessPolicy }]);
        (0, index_1.srvcDeviceCacheByObject)([accessPolicy.Device]);
    }
    return accessPolicy;
}
exports.srvcAccessPolicyUpdate = srvcAccessPolicyUpdate;
/**
 * Updates accessPolicys in a database based on the provided data.
 *
 * @param {mongoPrisma.AccessPolicyUpdateManyArgs} query - An object containing information for updating the accessPolicy.
 * @returns {Promise<Object>} - A Promise that resolves to the updated accessPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAccessPolicyUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.accessPolicy.updateMany(query);
    let accessPolicies = await client.accessPolicy.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        accessPolicies.map((accessPolicy) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: accessPolicy.id, data: accessPolicy }]);
            (0, index_1.srvcDeviceCacheByObject)([accessPolicy.Device]);
        });
    }
    return accessPolicies;
}
exports.srvcAccessPolicyUpdateMany = srvcAccessPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2Nlc3NQb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFjY2Vzc1BvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBMEU7QUFFMUUsa0RBQXNEO0FBQ3RELHNDQUFrQztBQUdsQyx5Q0FBeUM7QUFDekMsZUFBZTtBQUVmLElBQUksT0FBTyxHQUFHO0lBQ2IsTUFBTSxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ3JCLENBQUM7QUFFRixTQUFnQiw2QkFBNkIsQ0FBQyxjQUFtQjtJQUNoRSxJQUFJLGNBQWMsRUFBRSxDQUFDO1FBQ3BCLGNBQWMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUM3QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxjQUFLLENBQUMsWUFBWTtxQkFDaEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsWUFBWSxFQUFFLEVBQUU7b0JBQ3RCLElBQUksWUFBWTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDM0UsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFsQkQsc0VBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHNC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