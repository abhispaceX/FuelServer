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
    Certificate: {
        select: {
            id: true,
            connectionPolicyId: true,
        },
    }, //{}
    CommunicationPolicy: {
        select: {
            id: true,
            name: true,
            protocol: true,
            centric: true,
            organizationId: true,
            vendorId: true,
            itemTypeId: true,
        },
    }, //{cud}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "connectionPolicy_" + e.id, data: connectionPolicy }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "connectionPolicy_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "connectionPolicy_" + connectionPolicy.id, data: connectionPolicy }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "connectionPolicy_" + connectionPolicy.id, data: connectionPolicy }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "connectionPolicy_" + connectionPolicy.id }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "connectionPolicy_" + connectionPolicy.id }]);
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
        let connectionPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "connectionPolicy_" + id }]);
        if (!connectionPolicy[0]) {
            connectionPolicy = await client.connectionPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (connectionPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "connectionPolicy_" + id, data: connectionPolicy }]);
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
                let connectionPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "connectionPolicy_" + id }]);
                if (!connectionPolicy[0]) {
                    connectionPolicy = await client.connectionPolicy.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (connectionPolicy) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "connectionPolicy_" + id, data: connectionPolicy }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "connectionPolicy_" + connectionPolicy.id, data: connectionPolicy }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "connectionPolicy_" + connectionPolicy.id, data: connectionPolicy }]);
            (0, index_1.srvcDeviceCacheByObject)([connectionPolicy.Device]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([connectionPolicy.CommunicationPolicy]);
        });
    }
    return connectionPolicys;
}
exports.srvcConnectionPolicyUpdateMany = srvcConnectionPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25uZWN0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb25uZWN0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQVFpQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBOENsQyw2Q0FBNkM7QUFDN0MsZUFBZTtBQUNmLGNBQWM7QUFDZCw2QkFBNkI7QUFFN0IsSUFBSSxPQUFPLEdBQUc7SUFDYixXQUFXLEVBQUU7UUFDWixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLGtCQUFrQixFQUFFLElBQUk7U0FDeEI7S0FDRCxFQUFFLElBQUk7SUFDUCxtQkFBbUIsRUFBRTtRQUNwQixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsUUFBUSxFQUFFLElBQUk7WUFDZCxPQUFPLEVBQUUsSUFBSTtZQUNiLGNBQWMsRUFBRSxJQUFJO1lBQ3BCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsVUFBVSxFQUFFLElBQUk7U0FDaEI7S0FDRCxFQUFFLE9BQU87SUFDVixNQUFNLEVBQUU7UUFDUCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLFlBQVksRUFBRSxJQUFJO1lBQ2xCLE1BQU0sRUFBRSxJQUFJO1lBQ1osY0FBYyxFQUFFLElBQUk7WUFDcEIsU0FBUyxFQUFFLElBQUk7U0FDZjtLQUNELEVBQUUsT0FBTztDQUNWLENBQUM7QUFFRixTQUFnQixpQ0FBaUMsQ0FBQyxrQkFBeUI7SUFDMUUsSUFBSSxrQkFBa0IsRUFBRSxDQUFDO1FBQ3hCLGtCQUFrQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ2pDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxnQkFBZ0I7cUJBQ3BCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGdCQUFnQixFQUFFLEVBQUU7b0JBQzFCLElBQUksZ0JBQWdCO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxnQkFBZ0IsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3pHLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUN2RSxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFDO0FBbEJELDhFQWtCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwwQkFBMEIsQ0FDL0MsS0FBNkMsRUFDN0MsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLGdCQUFnQixHQUFHLE1BQU0sTUFBTSxDQUFDLGdCQUFnQixDQUFDLE1BQU0sQ0FBQztRQUMzRCxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQ2QsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixHQUFHLGdCQUFnQixDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsZ0JBQWdCLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDdkcsSUFBQSwrQkFBdUIsRUFBQyxDQUFDLGdCQUFnQixDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUM7UUFDbkQsSUFBQSw0Q0FBb0MsRUFBQyxDQUFDLGdCQUFnQixDQUFDLG1CQUFtQixDQUFDLENBQUMsQ0FBQztJQUM5RSxDQUFDO0lBQ0QsT0FBTyxnQkFBZ0IsQ0FBQztBQUN6QixDQUFDO0FBZkQsZ0VBZUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsOEJBQThCLENBQ25ELEtBQWlELEVBQ2pELE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsTUFBTSxNQUFNLENBQUMsZ0JBQWdCLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ2hELElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENBQUM7SUFDNUIsSUFBSSxpQkFBaUIsR0FBRyxNQUFNLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxRQUFRLENBQUM7UUFDOUQsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7UUFDZCxpQkFBaUIsQ0FBQyxHQUFHLENBQUMsQ0FBQyxnQkFBZ0IsRUFBRSxFQUFFO1lBQzFDLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsR0FBRyxnQkFBZ0IsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGdCQUFnQixFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ3ZHLElBQUEsK0JBQXVCLEVBQUMsQ0FBQyxnQkFBZ0IsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDO1lBQ25ELElBQUEsNENBQW9DLEVBQUMsQ0FBQyxnQkFBZ0IsQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLENBQUM7UUFDOUUsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0lBQ0QsT0FBTyxpQkFBaUIsQ0FBQztBQUMxQixDQUFDO0FBbkJELHdFQW1CQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwwQkFBMEIsQ0FDL0MsS0FBNkMsRUFDN0MsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLGdCQUFnQixHQUFHLE1BQU0sTUFBTSxDQUFDLGdCQUFnQixDQUFDLE1BQU0sQ0FBQztRQUMzRCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQ2QsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixHQUFHLGdCQUFnQixDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUNoRixJQUFBLCtCQUF1QixFQUFDLENBQUMsZ0JBQWdCLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQztRQUNuRCxJQUFBLDRDQUFvQyxFQUFDLENBQUMsZ0JBQWdCLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO0lBQzlFLENBQUM7SUFDRCxPQUFPLGdCQUFnQixDQUFDO0FBQ3pCLENBQUM7QUFmRCxnRUFlQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSw4QkFBOEIsQ0FDbkQsS0FBaUQsRUFDakQsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLGlCQUFpQixHQUFHLE1BQU0sTUFBTSxDQUFDLGdCQUFnQixDQUFDLFFBQVEsQ0FBQztRQUM5RCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsTUFBTSxNQUFNLENBQUMsZ0JBQWdCLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ2hELElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUNkLGlCQUFpQixDQUFDLEdBQUcsQ0FBQyxDQUFDLGdCQUFnQixFQUFFLEVBQUU7WUFDMUMsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixHQUFHLGdCQUFnQixDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUNoRixJQUFBLCtCQUF1QixFQUFDLENBQUMsZ0JBQWdCLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQztZQUNuRCxJQUFBLDRDQUFvQyxFQUFDLENBQUMsZ0JBQWdCLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO1FBQzlFLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztJQUNELE9BQU8saUJBQWlCLENBQUM7QUFDMUIsQ0FBQztBQWxCRCx3RUFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsd0JBQXdCLENBQzdDLEtBQWlELEVBQ2pELE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDeEQsQ0FBQztBQU5ELDREQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDRCQUE0QixDQUFDLEVBQVUsRUFBRSxPQUFnQztJQUM5RixJQUFJLEVBQUUsRUFBRSxDQUFDO1FBQ1IsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztRQUN2QyxJQUFJLGdCQUFnQixHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUMvRixJQUFJLENBQUMsZ0JBQWdCLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUMxQixnQkFBZ0IsR0FBRyxNQUFNLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxVQUFVLENBQUM7Z0JBQzNELEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsRUFBRTtpQkFDTjtnQkFDRCxPQUFPLEVBQUUsT0FBTzthQUNoQixDQUFDLENBQUM7WUFDSCxJQUFJLGdCQUFnQixFQUFFLENBQUM7Z0JBQ3RCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLGdCQUFnQixFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ3ZGLENBQUM7WUFDRCxPQUFPLGdCQUFnQixDQUFDO1FBQ3pCLENBQUM7YUFBTSxDQUFDO1lBQ1AsSUFBSSxnQkFBZ0IsQ0FBQyxDQUFDLENBQUMsRUFBRSxxQkFBcUIsRUFBRSxDQUFDO2dCQUNoRCxnQkFBZ0IsQ0FBQyxDQUFDLENBQUMsQ0FBQyxtQkFBbUIsR0FBRyxNQUFNLElBQUEsdUNBQStCLEVBQUMsZ0JBQWdCLENBQUMsQ0FBQyxDQUFDLEVBQUUscUJBQXFCLENBQUMsQ0FBQztZQUM3SCxDQUFDO1lBQ0QsT0FBTyxnQkFBZ0IsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUM1QixDQUFDO0lBQ0YsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLElBQUksQ0FBQztJQUNiLENBQUM7QUFDRixDQUFDO0FBeEJELG9FQXdCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxnQ0FBZ0MsQ0FDckQsR0FBYSxFQUNiLE9BQWdDO0lBRWhDLElBQUksR0FBRyxJQUFJLEdBQUcsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7UUFDM0IsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztRQUN2QyxJQUFJLGtCQUFrQixHQUFRLEVBQUUsQ0FBQztRQUNqQyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQ2hCLEdBQUcsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO1lBQ3BCLElBQUksRUFBRSxFQUFFLENBQUM7Z0JBQ1IsSUFBSSxnQkFBZ0IsR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxtQkFBbUIsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQy9GLElBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUMxQixnQkFBZ0IsR0FBRyxNQUFNLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxVQUFVLENBQUM7d0JBQzNELEtBQUssRUFBRTs0QkFDTixFQUFFLEVBQUUsRUFBRTt5QkFDTjt3QkFDRCxPQUFPLEVBQUUsT0FBTztxQkFDaEIsQ0FBQyxDQUFDO29CQUNILElBQUksZ0JBQWdCLEVBQUUsQ0FBQzt3QkFDdEIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLG1CQUFtQixHQUFHLEVBQUUsRUFBRSxJQUFJLEVBQUUsZ0JBQWdCLEVBQUUsQ0FBQyxDQUFDLENBQUM7b0JBQ3ZGLENBQUM7b0JBQ0Qsa0JBQWtCLENBQUMsSUFBSSxDQUFDLGdCQUFnQixDQUFDLENBQUM7Z0JBQzNDLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxJQUFJLGdCQUFnQixDQUFDLENBQUMsQ0FBQyxFQUFFLHFCQUFxQixFQUFFLENBQUM7d0JBQ2hELGdCQUFnQixDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixHQUFHLE1BQU0sSUFBQSx1Q0FBK0IsRUFDOUUsZ0JBQWdCLENBQUMsQ0FBQyxDQUFDLEVBQUUscUJBQXFCLENBQzFDLENBQUM7b0JBQ0gsQ0FBQztvQkFDRCxrQkFBa0IsQ0FBQyxJQUFJLENBQUMsZ0JBQWdCLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDOUMsQ0FBQztZQUNGLENBQUM7aUJBQU0sQ0FBQztnQkFDUCxrQkFBa0IsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDL0IsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUNGLENBQUM7UUFDRixPQUFPLGtCQUFrQixDQUFDO0lBQzNCLENBQUM7U0FBTSxDQUFDO1FBQ1AsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ2YsQ0FBQztBQUNGLENBQUM7QUF2Q0QsNEVBdUNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDZCQUE2QixDQUNsRCxLQUFnRCxFQUNoRCxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE9BQU8sTUFBTSxNQUFNLENBQUMsZ0JBQWdCLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ3ZELENBQUM7QUFORCxzRUFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxvQ0FBb0MsQ0FDekQsS0FBdUQsRUFDdkQsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLGdCQUFnQixDQUFDLGdCQUFnQixDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzlELENBQUM7QUFORCxvRkFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSw0QkFBNEIsQ0FDakQsS0FBK0MsRUFDL0MsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLGdCQUFnQixDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN0RCxDQUFDO0FBTkQsb0VBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsMEJBQTBCLENBQy9DLEtBQTZDLEVBQzdDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxnQkFBZ0IsR0FBRyxNQUFNLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxNQUFNLENBQUM7UUFDM0QsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7UUFDZCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsbUJBQW1CLEdBQUcsZ0JBQWdCLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxnQkFBZ0IsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUN2RyxJQUFBLCtCQUF1QixFQUFDLENBQUMsZ0JBQWdCLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQztRQUNuRCxJQUFBLDRDQUFvQyxFQUFDLENBQUMsZ0JBQWdCLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO0lBQzlFLENBQUM7SUFDRCxPQUFPLGdCQUFnQixDQUFDO0FBQ3pCLENBQUM7QUFoQkQsZ0VBZ0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDhCQUE4QixDQUNuRCxLQUFpRCxFQUNqRCxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE1BQU0sTUFBTSxDQUFDLGdCQUFnQixDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUNoRCxJQUFJLGlCQUFpQixHQUFHLE1BQU0sTUFBTSxDQUFDLGdCQUFnQixDQUFDLFFBQVEsQ0FBQztRQUM5RCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQ2QsaUJBQWlCLENBQUMsR0FBRyxDQUFDLENBQUMsZ0JBQWdCLEVBQUUsRUFBRTtZQUMxQyxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsbUJBQW1CLEdBQUcsZ0JBQWdCLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxnQkFBZ0IsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUN2RyxJQUFBLCtCQUF1QixFQUFDLENBQUMsZ0JBQWdCLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQztZQUNuRCxJQUFBLDRDQUFvQyxFQUFDLENBQUMsZ0JBQWdCLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO1FBQzlFLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztJQUNELE9BQU8saUJBQWlCLENBQUM7QUFDMUIsQ0FBQztBQWxCRCx3RUFrQkMifQ==