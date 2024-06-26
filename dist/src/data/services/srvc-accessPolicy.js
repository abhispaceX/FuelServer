"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAccessPolicyUpdateMany = exports.srvcAccessPolicyUpdate = exports.srvcAccessPolicyReadMany = exports.srvcAccessPolicyReadFirstorThrow = exports.srvcAccessPolicyReadFirst = exports.srvcAccessPolicyReadManyById = exports.srvcAccessPolicyReadById = exports.srvcAccessPolicyRead = exports.srvcAccessPolicyDeleteMany = exports.srvcAccessPolicyDelete = exports.srvcAccessPolicyCreateMany = exports.srvcAccessPolicyCreate = exports.srvcAccessPolicyCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//accessPolicy will have accurate data of
// Device: true
let include = {
    Device: {
        select: {
            id: true,
            deviceName: true,
            serialNumber: true,
            itemId: true,
            organizationId: true,
            projectId: true,
        },
    }, //{cud}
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2Nlc3NQb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFjY2Vzc1BvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBMEY7QUFFMUYsa0RBQXNEO0FBQ3RELHNDQUFrQztBQThCbEMseUNBQXlDO0FBQ3pDLGVBQWU7QUFFZixJQUFJLE9BQU8sR0FBRztJQUNiLE1BQU0sRUFBRTtRQUNQLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsVUFBVSxFQUFFLElBQUk7WUFDaEIsWUFBWSxFQUFFLElBQUk7WUFDbEIsTUFBTSxFQUFFLElBQUk7WUFDWixjQUFjLEVBQUUsSUFBSTtZQUNwQixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0QsRUFBRSxPQUFPO0NBQ1YsQ0FBQztBQUVGLFNBQWdCLDZCQUE2QixDQUFDLGNBQXFCO0lBQ2xFLElBQUksY0FBYyxFQUFFLENBQUM7UUFDcEIsY0FBYyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzdCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxZQUFZO3FCQUNoQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxZQUFZLEVBQUUsRUFBRTtvQkFDdEIsSUFBSSxZQUFZO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxlQUFlLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDN0YsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFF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