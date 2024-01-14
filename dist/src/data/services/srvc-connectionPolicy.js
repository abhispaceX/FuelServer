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
    Certificate: true,
    CommunicationPolicy: true,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25uZWN0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb25uZWN0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUFpSjtBQUVqSixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBR2xDLDZDQUE2QztBQUM3QyxlQUFlO0FBQ2YsY0FBYztBQUNkLDZCQUE2QjtBQUU3QixJQUFJLE9BQU8sR0FBRztJQUNiLFdBQVcsRUFBRSxJQUFJO0lBQ2pCLG1CQUFtQixFQUFFLElBQUk7SUFDekIsTUFBTSxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ3JCLENBQUM7QUFFRixTQUFnQixpQ0FBaUMsQ0FBQyxrQkFBdUI7SUFDeEUsSUFBSSxrQkFBa0IsRUFBRTtRQUN2QixrQkFBa0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUNqQyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUU7Z0JBQ1YsY0FBSyxDQUFDLGdCQUFnQjtxQkFDcEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsZ0JBQWdCLEVBQUUsRUFBRTtvQkFDMUIsSUFBSSxnQkFBZ0I7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGdCQUFnQixFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDbkYsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO2FBQ0o7UUFDRixDQUFDLENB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