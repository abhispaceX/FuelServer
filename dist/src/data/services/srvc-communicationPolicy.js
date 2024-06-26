"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcCommunicationPolicyUpdateMany = exports.srvcCommunicationPolicyUpdate = exports.srvcCommunicationPolicyReadMany = exports.srvcCommunicationPolicyReadFirstorThrow = exports.srvcCommunicationPolicyReadFirst = exports.srvcCommunicationPolicyReadManyById = exports.srvcCommunicationPolicyReadById = exports.srvcCommunicationPolicyRead = exports.srvcCommunicationPolicyDeleteMany = exports.srvcCommunicationPolicyDelete = exports.srvcCommunicationPolicyCreateMany = exports.srvcCommunicationPolicyCreate = exports.srvcCommunicationPolicyCacheByObject = exports.srvcCommunicationPolicyCache = exports.srvcCommunicationPolicyUpdateVendor = exports.srvcCommunicationPolicyUpdateCluster = exports.communicationPolicyInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
exports.communicationPolicyInclude = {
    select: {
        id: true,
        name: true,
        protocol: true,
        centric: true,
        clusterId: true,
        vendorId: true,
        itemTypeId: true,
    },
};
//communication will have accurate data of
//Messages: true
//ItemType: true
//ConnectionPolicy: true
//Items: true
// ConnectionPolicies, Items removed bcz this relation can have 1000s of fields
// what relations are getting updated
let include = {
    Messages: index_1.messagingPolicyInclude, //{ud}
    ItemType: index_1.itemTypeInclude, //{cud}
    ConnectionPolicies: index_1.connectionPolicyInlucde, //{d}
    Items: index_1.itemInclude, //{d}
    Gateways: index_1.gatewayInclude,
};
async function srvcCommunicationPolicyUpdateCluster(cluster) {
    try {
        if (!cluster)
            throw new errorHandler_1.ServerError("Invalid Cluster, Could not update Cluster");
        let communicationPolicys = await srvcCommunicationPolicyReadMany({ where: { clusterId: cluster.id }, select: { id: true } });
        let communicationPolicyIds = communicationPolicys.map((e) => e.id);
        let updatedCluster = await (0, index_1.srvcClusterUpdate)({
            where: { id: cluster.id },
            data: { CommunicationPolicyIds: { set: communicationPolicyIds } },
        });
        return updatedCluster;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcCommunicationPolicyUpdateCluster = srvcCommunicationPolicyUpdateCluster;
async function srvcCommunicationPolicyUpdateVendor(vendorId) {
    try {
        let vendor = await (0, index_1.srvcVendorReadById)(vendorId);
        if (!vendor)
            throw new errorHandler_1.ServerError("Invalid VendorId, Could not update Vendor");
        let communicationPolicies = await prisma_1.mongo.communicationPolicy.findMany({ where: { vendorId: vendorId } });
        let communicationPolicyIds = communicationPolicies.map((e) => e.id);
        let updatedVendor = await (0, index_1.srvcVendorUpdate)({ where: { id: vendorId }, data: { CommunicationPolicyIds: { set: communicationPolicyIds } } });
        return updatedVendor;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcCommunicationPolicyUpdateVendor = srvcCommunicationPolicyUpdateVendor;
function srvcCommunicationPolicyCache(data, operation) {
    if (data && (operation === "CREATE" || operation === "CREATE_MANY")) {
        srvcCommunicationPolicyCacheByObject([data.communicationPolicy]);
        (0, index_1.srvcMessagingPolicyCacheByObject)(data.communicationPolicy.Messages);
        (0, index_1.srvcItemTypeCacheByObject)([data.communicationPolicy.ItemType]);
        (0, index_1.srvcItemCacheByObject)(data.communicationPolicy.Items);
        (0, index_1.srvcGatewayCacheByObject)(data.communicationPolicy.Gateways);
        (0, index_1.srvcConnectionPolicyCacheByObject)(data.communicationPolicy.ConnectionPolicies);
        if (data.baseMessagingPolicies) {
            Object.keys(data.baseMessagingPolicies).map((messagingPolicy) => {
                (0, index_1.srvcTransactionCacheByObject)(data.baseMessagingPolicies[messagingPolicy]?.Transactions);
                (0, index_1.srvcParameterCacheByObject)(data.baseMessagingPolicies[messagingPolicy]?.Parameters);
            });
        }
    }
}
exports.srvcCommunicationPolicyCache = srvcCommunicationPolicyCache;
function srvcCommunicationPolicyCacheByObject(communicationPolicies) {
    if (communicationPolicies) {
        communicationPolicies.map((e) => {
            if (e?.id) {
                prisma_1.mongo.communicationPolicy
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((communicationPolicy) => {
                    if (communicationPolicies)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "communicationPolicy_" + e.id, data: communicationPolicy }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "communicationPolicy_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcCommunicationPolicyCacheByObject = srvcCommunicationPolicyCacheByObject;
/**
 * Creates an communicationPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.CommunicationPolicyCreateArgs} query - An object containing communicationPolicy and account data.
 * @returns {Promise<srvcCommunicationPolicyCreateType>} - A Promise that resolves to the created communicationPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcCommunicationPolicyCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let communicationPolicy = await client.communicationPolicy.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "communicationPolicy_" + communicationPolicy.id, data: communicationPolicy }]);
        (0, index_1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
    }
    return communicationPolicy;
}
exports.srvcCommunicationPolicyCreate = srvcCommunicationPolicyCreate;
/**
 * Creates an communicationPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.CommunicationPolicyCreateManyArgs} query - An object containing communicationPolicy and account data.
 * @returns {Promise<srvcCommunicationPolicyCreateManyType>} - A Promise that resolves to the created communicationPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcCommunicationPolicyCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.communicationPolicy.createMany(query);
    let where = query.data;
    let communicationPolicies = await client.communicationPolicy.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        communicationPolicies.map((communicationPolicy) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "communicationPolicy_" + communicationPolicy.id, data: communicationPolicy }]);
            (0, index_1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
        });
    }
    return communicationPolicies;
}
exports.srvcCommunicationPolicyCreateMany = srvcCommunicationPolicyCreateMany;
/**
 * Deletes an communicationPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.CommunicationPolicyDeleteArgs} query - An object containing information related to the communicationPolicy to be deleted.
 * @returns {Promise<srvcCommunicationPolicyDeleteType>} - A Promise that resolves to the deleted communicationPolicy if successful.
 * @throws {Error} - If the communicationPolicy or associated entities are not found or the operation is not valid.
 */
async function srvcCommunicationPolicyDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let communicationPolicy = await client.communicationPolicy.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "communicationPolicy_" + communicationPolicy.id }]);
        (0, index_1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
        (0, index_1.srvcMessagingPolicyCacheByObject)(communicationPolicy.Messages);
        (0, index_1.srvcItemCacheByObject)(communicationPolicy.Items);
        (0, index_1.srvcConnectionPolicyCacheByObject)(communicationPolicy.ConnectionPolicies);
        (0, index_1.srvcGatewayCacheByObject)(communicationPolicy.Gateways);
    }
    return communicationPolicy;
}
exports.srvcCommunicationPolicyDelete = srvcCommunicationPolicyDelete;
/**
 * Deletes an communicationPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.CommunicationPolicyDeleteManyArgs} query - An object containing information related to the communicationPolicy to be deleted.
 * @returns {Promise<srvcCommunicationPolicyDeleteManyType>} - A Promise that resolves to the deleted communicationPolicy if successful.
 * @throws {Error} - If the communicationPolicy or associated entities are not found or the operation is not valid.
 */
async function srvcCommunicationPolicyDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let communicationPolicies = await client.communicationPolicy.findMany({
        where: query.where,
        include: include,
    });
    await client.communicationPolicy.deleteMany(query);
    if (!mongoTx) {
        communicationPolicies.map((communicationPolicy) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "communicationPolicy_" + communicationPolicy.id }]);
            (0, index_1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
            (0, index_1.srvcMessagingPolicyCacheByObject)(communicationPolicy.Messages);
            (0, index_1.srvcItemCacheByObject)(communicationPolicy.Items);
            (0, index_1.srvcConnectionPolicyCacheByObject)(communicationPolicy.ConnectionPolicies);
            (0, index_1.srvcGatewayCacheByObject)(communicationPolicy.Gateways);
        });
    }
    return communicationPolicies;
}
exports.srvcCommunicationPolicyDeleteMany = srvcCommunicationPolicyDeleteMany;
/**
 * Finds and retrieves an communicationPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.CommunicationPolicyFindUniqueArgs} query - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCommunicationPolicyRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.communicationPolicy.findUnique(query);
}
exports.srvcCommunicationPolicyRead = srvcCommunicationPolicyRead;
/**
 * Finds and retrieves an communicationPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadByIdType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCommunicationPolicyReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let communicationPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "communicationPolicy_" + id }]);
        if (!communicationPolicy[0]) {
            communicationPolicy = await client.communicationPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (communicationPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "communicationPolicy_" + id, data: communicationPolicy }]);
            }
            return communicationPolicy;
        }
        else {
            return communicationPolicy[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcCommunicationPolicyReadById = srvcCommunicationPolicyReadById;
/**
 * Finds and retrieves communicationPolicies from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadManyByIdType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCommunicationPolicyReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let communicationPolicies = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let communicationPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "communicationPolicy_" + id }]);
                if (!communicationPolicy[0]) {
                    communicationPolicy = await client.communicationPolicy.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (communicationPolicy) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "communicationPolicy_" + id, data: communicationPolicy }]);
                    }
                    communicationPolicies.push(communicationPolicy);
                }
                else {
                    communicationPolicies.push(communicationPolicy[0]);
                }
            }
            else {
                communicationPolicies.push(null);
            }
        }));
        return communicationPolicies;
    }
    else {
        return [null];
    }
}
exports.srvcCommunicationPolicyReadManyById = srvcCommunicationPolicyReadManyById;
/**
 * Finds and retrieves first communicationPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.CommunicationPolicyFindFirstArgs} query - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadFirstType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCommunicationPolicyReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.communicationPolicy.findFirst(query);
}
exports.srvcCommunicationPolicyReadFirst = srvcCommunicationPolicyReadFirst;
/**
 * Finds and retrieves first communicationPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.CommunicationPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadFirstorThrowType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCommunicationPolicyReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.communicationPolicy.findFirstOrThrow(query);
}
exports.srvcCommunicationPolicyReadFirstorThrow = srvcCommunicationPolicyReadFirstorThrow;
/**
 * Finds and retrieves communicationPolicies from a database based on specified criteria.
 *
 * @param {mongoPrisma.CommunicationPolicyFindManyArgs} query - An object containing search criteria and options for communicationPolicy retrieval.
 * @returns {Promise<srvcCommunicationPolicyReadManyType>} - A Promise that resolves to an array of communicationPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCommunicationPolicyReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.communicationPolicy.findMany(query);
}
exports.srvcCommunicationPolicyReadMany = srvcCommunicationPolicyReadMany;
/**
 * Updates a communicationPolicy in a database based on the provided data.
 *
 * @param {mongoPrisma.CommunicationPolicyUpdateArgs} query - An object containing information for updating the communicationPolicy.
 * @returns {Promise<srvcCommunicationPolicyUpdateType>} - A Promise that resolves to the updated communicationPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcCommunicationPolicyUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let communicationPolicy = await client.communicationPolicy.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "communicationPolicy_" + communicationPolicy.id, data: communicationPolicy }]);
        (0, index_1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
        (0, index_1.srvcMessagingPolicyCacheByObject)(communicationPolicy.Messages);
    }
    return communicationPolicy;
}
exports.srvcCommunicationPolicyUpdate = srvcCommunicationPolicyUpdate;
/**
 * Updates communicationPolicies in a database based on the provided data.
 *
 * @param {mongoPrisma.CommunicationPolicyUpdateManyArgs} query - An object containing information for updating the communicationPolicy.
 * @returns {Promise<srvcCommunicationPolicyUpdateManyType>} - A Promise that resolves to the updated communicationPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcCommunicationPolicyUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.communicationPolicy.updateMany(query);
    let communicationPolicies = await client.communicationPolicy.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        communicationPolicies.map((communicationPolicy) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "communicationPolicy_" + communicationPolicy.id, data: communicationPolicy }]);
            (0, index_1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
            (0, index_1.srvcMessagingPolicyCacheByObject)(communicationPolicy.Messages);
        });
    }
    return communicationPolicies;
}
exports.srvcCommunicationPolicyUpdateMany = srvcCommunicationPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb21tdW5pY2F0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLG1DQXdCaUI7QUFFakIsa0RBQXNEO0FBQ3RELHNDQUFrQztBQUNsQyx1RUFBbUU7QUFZdEQsUUFBQSwwQkFBMEIsR0FBRztJQUN6QyxNQUFNLEVBQUU7UUFDUCxFQUFFLEVBQUUsSUFBSTtRQUNSLElBQUksRUFBRSxJQUFJO1FBQ1YsUUFBUSxFQUFFLElBQUk7UUFDZCxPQUFPLEVBQUUsSUFBSTtRQUNiLFNBQVMsRUFBRSxJQUFJO1FBQ2YsUUFBUSxFQUFFLElBQUk7UUFDZCxVQUFVLEVBQUUsSUFBSTtLQUNoQjtDQUNELENBQUM7QUF5Q0YsMENBQTBDO0FBQzFDLGdCQUFnQjtBQUNoQixnQkFBZ0I7QUFDaEIsd0JBQXdCO0FBQ3hCLGFBQWE7QUFFYiwrRUFBK0U7QUFDL0UscUNBQXFDO0FBQ3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsUUFBUSxFQUFFLDhCQUFzQixFQUFFLE1BQU07SUFDeEMsUUFBUSxFQUFFLHVCQUFlLEVBQUUsT0FBTztJQUNsQyxrQkFBa0IsRUFBRSwrQkFBdUIsRUFBRSxLQUFLO0lBQ2xELEtBQUssRUFBRSxtQkFBVyxFQUFFLEtBQUs7SUFDekIsUUFBUSxFQUFFLHNCQUFjO0NBQ3hCLENBQUM7QUFFSyxLQUFLLFVBQVUsb0NBQW9DLENBQ3pELE9BQXNHO0lBRXRHLElBQUksQ0FBQztRQUNKLElBQUksQ0FBQyxPQUFPO1lBQUUsTUFBTSxJQUFJLDBCQUFXLENBQUMsMkNBQTJDLENBQUMsQ0FBQztRQUNqRixJQUFJLG9CQUFvQixHQUFHLE1BQU0sK0JBQStCLENBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxTQUFTLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxFQUFFLE1BQU0sRUFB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