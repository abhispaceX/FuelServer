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
    if (id) {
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
        else {
            if (connectionPolicy[0]?.communicationPolicyId) {
                connectionPolicy[0].CommunicationPolicy = await (0, index_1.srvcCommunicationPolicyReadById)(connectionPolicy[0]?.communicationPolicyId);
            }
            return connectionPolicy[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let connectionPolicies = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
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
                    connectionPolicies.push(connectionPolicy);
                }
                else {
                    if (connectionPolicy[0]?.communicationPolicyId) {
                        connectionPolicy[0].CommunicationPolicy = await (0, index_1.srvcCommunicationPolicyReadById)(connectionPolicy[0]?.communicationPolicyId);
                    }
                    connectionPolicies.push(connectionPolicy[0]);
                }
            }
            else {
                connectionPolicies.push(null);
            }
        }));
        return connectionPolicies;
    }
    else {
        return [null];
    }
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25uZWN0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb25uZWN0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUFpSjtBQUVqSixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBb0JsQyw2Q0FBNkM7QUFDN0MsZUFBZTtBQUNmLGNBQWM7QUFDZCw2QkFBNkI7QUFFN0IsSUFBSSxPQUFPLEdBQUc7SUFDYixXQUFXLEVBQUUsSUFBSSxFQUFFLElBQUk7SUFDdkIsbUJBQW1CLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDbEMsTUFBTSxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ3JCLENBQUM7QUFFRixTQUFnQixpQ0FBaUMsQ0FBQyxrQkFBdUI7SUFDeEUsSUFBSSxrQkFBa0IsRUFBRSxDQUFDO1FBQ3hCLGtCQUFrQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ2pDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxnQkFBZ0I7cUJBQ3BCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGdCQUFnQixFQUFFLEVBQUU7b0JBQzFCLElBQUksZ0JBQWdCO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxnQkFBZ0IsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ25GLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxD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