"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAccessPolicyUpdateMany = exports.srvcAccessPolicyUpdate = exports.srvcAccessPolicyReadMany = exports.srvcAccessPolicyReadFirstorThrow = exports.srvcAccessPolicyReadFirst = exports.srvcAccessPolicyReadManyById = exports.srvcAccessPolicyReadById = exports.srvcAccessPolicyRead = exports.srvcAccessPolicyDeleteMany = exports.srvcAccessPolicyDelete = exports.srvcAccessPolicyCreateMany = exports.srvcAccessPolicyCreate = exports.srvcAccessPolicyCacheByObject = exports.accessPolicyInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.accessPolicyInclude = {
    select: {
        id: true,
        name: true,
        deviceId: true,
    },
};
//accessPolicy will have accurate data of
// Device: true
let include = {
    Device: index_1.deviceInclude, //{cud}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "accessPolicy_" + e.id, data: accessPolicy }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "accessPolicy_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "accessPolicy_" + accessPolicy.id, data: accessPolicy }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "accessPolicy_" + accessPolicy.id, data: accessPolicy }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "accessPolicy_" + accessPolicy.id }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "accessPolicy_" + accessPolicy.id }]);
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
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let accessPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "accessPolicy_" + id }]);
        if (!accessPolicy[0]) {
            accessPolicy = await client.accessPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (accessPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "accessPolicy_" + id, data: accessPolicy }]);
            }
            return accessPolicy;
        }
        else {
            return accessPolicy[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let accessPolicies = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let accessPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "accessPolicy_" + id }]);
                if (!accessPolicy[0]) {
                    accessPolicy = await client.accessPolicy.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (accessPolicy) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "accessPolicy_" + id, data: accessPolicy }]);
                    }
                    accessPolicies.push(accessPolicy);
                }
                else {
                    accessPolicies.push(accessPolicy[0]);
                }
            }
            else {
                accessPolicies.push(null);
            }
        }));
        return accessPolicies;
    }
    else {
        return [null];
    }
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "accessPolicy_" + accessPolicy.id, data: accessPolicy }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "accessPolicy_" + accessPolicy.id, data: accessPolicy }]);
            (0, index_1.srvcDeviceCacheByObject)([accessPolicy.Device]);
        });
    }
    return accessPolicies;
}
exports.srvcAccessPolicyUpdateMany = srvcAccessPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2Nlc3NQb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFjY2Vzc1BvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBeUc7QUFFekcsa0RBQXNEO0FBQ3RELHNDQUFrQztBQVNyQixRQUFBLG1CQUFtQixHQUFHO0lBQ2xDLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IsSUFBSSxFQUFFLElBQUk7UUFDVixRQUFRLEVBQUUsSUFBSTtLQUNkO0NBQ0QsQ0FBQztBQXVCRix5Q0FBeUM7QUFDekMsZUFBZTtBQUVmLElBQUksT0FBTyxHQUFHO0lBQ2IsTUFBTSxFQUFFLHFCQUFhLEVBQUUsT0FBTztDQUM5QixDQUFDO0FBRUYsU0FBZ0IsNkJBQTZCLENBQUMsY0FBcUI7SUFDbEUsSUFBSSxjQUFjLEVBQUUsQ0FBQztRQUNwQixjQUFjLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDN0IsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLFlBQVk7cUJBQ2hCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFlBQVksRUFBRSxFQUFFO29CQUN0QixJQUFJLFlBQVk7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGVBQWUsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxZQUFZLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUM3RixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZUFBZSxHQUFHLENBQUMsQ0FBQyxFQUFFLEVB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