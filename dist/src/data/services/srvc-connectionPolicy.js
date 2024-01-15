"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcConnectionPolicyUpdateMany = exports.srvcConnectionPolicyUpdate = exports.srvcConnectionPolicyReadMany = exports.srvcConnectionPolicyReadFirstorThrow = exports.srvcConnectionPolicyReadFirst = exports.srvcConnectionPolicyReadManyById = exports.srvcConnectionPolicyReadById = exports.srvcConnectionPolicyRead = exports.srvcConnectionPolicyDeleteMany = exports.srvcConnectionPolicyDelete = exports.srvcConnectionPolicyCreateMany = exports.srvcConnectionPolicyCreate = exports.srvcConnectionPolicyCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//connectionPolicy will have accurate data of
// Device: true
// Certifiate:
// CommunicationPolicy: false
let include = {
    Certificate: true, //{}
    CommunicationPolicy: true, //{cud}
    Device: true, //{cud}
};
function srvcConnectionPolicyCacheByObject(connectionPolicies) {
    if (connectionPolicies) {
        connectionPolicies.map((e) => {
            if (e?.id) {
                prisma_1.mongo.connectionPolicy
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((connectionPolicy) => {
                    if (connectionPolicy)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: connectionPolicy }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcConnectionPolicyCacheByObject = srvcConnectionPolicyCacheByObject;
/**
 * Creates an connectionPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.ConnectionPolicyCreateArgs} query - An object containing connectionPolicy and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created connectionPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcConnectionPolicyCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let connectionPolicy = await client.connectionPolicy.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: connectionPolicy.id, data: connectionPolicy }]);
        (0, index_1.srvcDeviceCacheByObject)([connectionPolicy.Device]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([connectionPolicy.CommunicationPolicy]);
    }
    return connectionPolicy;
}
exports.srvcConnectionPolicyCreate = srvcConnectionPolicyCreate;
/**
 * Creates an connectionPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.ConnectionPolicyCreateManyArgs} query - An object containing connectionPolicy and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created connectionPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcConnectionPolicyCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.connectionPolicy.createMany(query);
    let where = query.data;
    let connectionPolicys = await client.connectionPolicy.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        connectionPolicys.map((connectionPolicy) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: connectionPolicy.id, data: connectionPolicy }]);
            (0, index_1.srvcDeviceCacheByObject)([connectionPolicy.Device]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([connectionPolicy.CommunicationPolicy]);
        });
    }
    return connectionPolicys;
}
exports.srvcConnectionPolicyCreateMany = srvcConnectionPolicyCreateMany;
/**
 * Deletes an connectionPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ConnectionPolicyDeleteArgs} query - An object containing information related to the connectionPolicy to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted connectionPolicy if successful.
 * @throws {Error} - If the connectionPolicy or associated entities are not found or the operation is not valid.
 */
async function srvcConnectionPolicyDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let connectionPolicy = await client.connectionPolicy.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: connectionPolicy.id }]);
        (0, index_1.srvcDeviceCacheByObject)([connectionPolicy.Device]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([connectionPolicy.CommunicationPolicy]);
    }
    return connectionPolicy;
}
exports.srvcConnectionPolicyDelete = srvcConnectionPolicyDelete;
/**
 * Deletes an connectionPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ConnectionPolicyDeleteManyArgs} query - An object containing information related to the connectionPolicy to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted connectionPolicy if successful.
 * @throws {Error} - If the connectionPolicy or associated entities are not found or the operation is not valid.
 */
async function srvcConnectionPolicyDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let connectionPolicys = await client.connectionPolicy.findMany({
        where: query.where,
        include: include,
    });
    await client.connectionPolicy.deleteMany(query);
    if (!mongoTx) {
        connectionPolicys.map((connectionPolicy) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: connectionPolicy.id }]);
            (0, index_1.srvcDeviceCacheByObject)([connectionPolicy.Device]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([connectionPolicy.CommunicationPolicy]);
        });
    }
    return connectionPolicys;
}
exports.srvcConnectionPolicyDeleteMany = srvcConnectionPolicyDeleteMany;
/**
 * Finds and retrieves an connectionPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.ConnectionPolicyFindUniqueArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConnectionPolicyRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.connectionPolicy.findUnique(query);
}
exports.srvcConnectionPolicyRead = srvcConnectionPolicyRead;
/**
 * Finds and retrieves an connectionPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConnectionPolicyReadById(id, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let connectionPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!connectionPolicy[0]) {
        connectionPolicy = await client.connectionPolicy.findUnique({
            where: {
                id: id,
            },
            include: include,
        });
        if (connectionPolicy) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: connectionPolicy }]);
        }
        return connectionPolicy;
    }
    connectionPolicy[0].CommunicationPolicy = await (0, index_1.srvcCommunicationPolicyReadById)(connectionPolicy[0].communicationPolicyId);
    return connectionPolicy[0];
}
exports.srvcConnectionPolicyReadById = srvcConnectionPolicyReadById;
/**
 * Finds and retrieves connectionPolicys from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConnectionPolicyReadManyById(ids, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let connectionPolicys = [];
    await Promise.all(ids.map(async (id) => {
        let connectionPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!connectionPolicy[0]) {
            connectionPolicy = await client.connectionPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (connectionPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: connectionPolicy }]);
            }
            connectionPolicys.push(connectionPolicy);
        }
        else {
            connectionPolicy[0].CommunicationPolicy = await (0, index_1.srvcCommunicationPolicyReadById)(connectionPolicy.communicationPolicyId);
            connectionPolicys.push(connectionPolicy[0]);
        }
    }));
    return connectionPolicys;
}
exports.srvcConnectionPolicyReadManyById = srvcConnectionPolicyReadManyById;
/**
 * Finds and retrieves first connectionPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.ConnectionPolicyFindFirstArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConnectionPolicyReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.connectionPolicy.findFirst(query);
}
exports.srvcConnectionPolicyReadFirst = srvcConnectionPolicyReadFirst;
/**
 * Finds and retrieves first connectionPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ConnectionPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConnectionPolicyReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.connectionPolicy.findFirstOrThrow(query);
}
exports.srvcConnectionPolicyReadFirstorThrow = srvcConnectionPolicyReadFirstorThrow;
/**
 * Finds and retrieves connectionPolicys from a database based on specified criteria.
 *
 * @param {mongoPrisma.ConnectionPolicyFindManyArgs} query - An object containing search criteria and options for connectionPolicy retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConnectionPolicyReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.connectionPolicy.findMany(query);
}
exports.srvcConnectionPolicyReadMany = srvcConnectionPolicyReadMany;
/**
 * Updates a connectionPolicy in a database based on the provided data.
 *
 * @param {mongoPrisma.ConnectionPolicyUpdateArgs} query - An object containing information for updating the connectionPolicy.
 * @returns {Promise<Object>} - A Promise that resolves to the updated connectionPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcConnectionPolicyUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let connectionPolicy = await client.connectionPolicy.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: connectionPolicy.id, data: connectionPolicy }]);
        (0, index_1.srvcDeviceCacheByObject)([connectionPolicy.Device]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([connectionPolicy.CommunicationPolicy]);
    }
    return connectionPolicy;
}
exports.srvcConnectionPolicyUpdate = srvcConnectionPolicyUpdate;
/**
 * Updates connectionPolicys in a database based on the provided data.
 *
 * @param {mongoPrisma.ConnectionPolicyUpdateManyArgs} query - An object containing information for updating the connectionPolicy.
 * @returns {Promise<Object>} - A Promise that resolves to the updated connectionPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcConnectionPolicyUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.connectionPolicy.updateMany(query);
    let connectionPolicys = await client.connectionPolicy.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        connectionPolicys.map((connectionPolicy) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: connectionPolicy.id, data: connectionPolicy }]);
            (0, index_1.srvcDeviceCacheByObject)([connectionPolicy.Device]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([connectionPolicy.CommunicationPolicy]);
        });
    }
    return connectionPolicys;
}
exports.srvcConnectionPolicyUpdateMany = srvcConnectionPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25uZWN0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb25uZWN0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUFpSjtBQUVqSixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBR2xDLDZDQUE2QztBQUM3QyxlQUFlO0FBQ2YsY0FBYztBQUNkLDZCQUE2QjtBQUU3QixJQUFJLE9BQU8sR0FBRztJQUNiLFdBQVcsRUFBRSxJQUFJLEVBQUUsSUFBSTtJQUN2QixtQkFBbUIsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUNsQyxNQUFNLEVBQUUsSUFBSSxFQUFFLE9BQU87Q0FDckIsQ0FBQztBQUVGLFNBQWdCLGlDQUFpQyxDQUFDLGtCQUF1QjtJQUN4RSxJQUFJLGtCQUFrQixFQUFFLENBQUM7UUFDeEIsa0JBQWtCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDakMsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLGdCQUFnQjtxQkFDcEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsZ0JBQWdCLEVBQUUsRUFBRTtvQkFDMUIsSUFBSSxnQkFBZ0I7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGdCQUFnQixFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDbkYsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENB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