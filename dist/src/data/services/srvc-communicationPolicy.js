"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcCommunicationPolicyUpdateMany = exports.srvcCommunicationPolicyUpdate = exports.srvcCommunicationPolicyReadMany = exports.srvcCommunicationPolicyReadFirstorThrow = exports.srvcCommunicationPolicyReadFirst = exports.srvcCommunicationPolicyReadManyById = exports.srvcCommunicationPolicyReadById = exports.srvcCommunicationPolicyRead = exports.srvcCommunicationPolicyDeleteMany = exports.srvcCommunicationPolicyDelete = exports.srvcCommunicationPolicyCreateMany = exports.srvcCommunicationPolicyCreate = exports.srvcCommunicationPolicyCacheByObject = exports.srvcCommunicationPolicyCache = exports.srvcCommunicationPolicyUpdateVendor = exports.srvcCommunicationPolicyUpdateOrganization = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
//communication will have accurate data of
//Messages: true
//ItemType: true
//ConnectionPolicy: true
//Items: true
// ConnectionPolicies, Items removed bcz this relation can have 1000s of fields
// what relations are getting updated
let include = {
    Messages: {
        select: {
            id: true,
            topic: true,
            communicationPolicyId: true,
            commandType: true,
            policyType: true,
            isTopicUnique: true,
            payloadCentricTopic: true,
            parameterIds: true,
        },
    }, //{ud}
    ItemType: {
        select: {
            id: true,
            name: true,
            vendorId: true,
            organizationId: true,
        },
    }, //{cud}
    ConnectionPolicies: {
        select: {
            id: true,
            connectionString: true,
            connectionType: true,
            communicationType: true,
            deviceId: true,
        },
    }, //{d}
    Items: {
        select: {
            id: true,
            name: true,
            communicationPolicyId: true,
            itemTypeId: true,
            isSecure: true,
            vendorId: true,
            organizationId: true,
            gatewayId: true,
        },
    }, //{d}
    Gateways: {
        select: {
            id: true,
            name: true,
            communicationPolicyId: true,
            primaryItemId: true,
        },
    },
};
async function srvcCommunicationPolicyUpdateOrganization(organization) {
    try {
        if (!organization)
            throw new errorHandler_1.ServerError("Invalid Organization, Could not update Organization");
        let communicationPolicys = await srvcCommunicationPolicyReadMany({ where: { organizationId: organization.id }, select: { id: true } });
        let communicationPolicyIds = communicationPolicys.map((e) => e.id);
        let updatedOrganization = await (0, index_1.srvcOrganizationUpdate)({
            where: { id: organization.id },
            data: { CommunicationPolicyIds: { set: communicationPolicyIds } },
        });
        return updatedOrganization;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcCommunicationPolicyUpdateOrganization = srvcCommunicationPolicyUpdateOrganization;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb21tdW5pY2F0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLG1DQW1CaUI7QUFFakIsa0RBQXNEO0FBQ3RELHNDQUFrQztBQUNsQyx1RUFBbUU7QUFpRG5FLDBDQUEwQztBQUMxQyxnQkFBZ0I7QUFDaEIsZ0JBQWdCO0FBQ2hCLHdCQUF3QjtBQUN4QixhQUFhO0FBRWIsK0VBQStFO0FBQy9FLHFDQUFxQztBQUNyQyxJQUFJLE9BQU8sR0FBRztJQUNiLFFBQVEsRUFBRTtRQUNULE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsS0FBSyxFQUFFLElBQUk7WUFDWCxxQkFBcUIsRUFBRSxJQUFJO1lBQzNCLFdBQVcsRUFBRSxJQUFJO1lBQ2pCLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLGFBQWEsRUFBRSxJQUFJO1lBQ25CLG1CQUFtQixFQUFFLElBQUk7WUFDekIsWUFBWSxFQUFFLElBQUk7U0FDbEI7S0FDRCxFQUFFLE1BQU07SUFDVCxRQUFRLEVBQUU7UUFDVCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsUUFBUSxFQUFFLElBQUk7WUFDZCxjQUFjLEVBQUUsSUFBSTtTQUNwQjtLQUNELEVBQUUsT0FBTztJQUNWLGtCQUFrQixFQUFFO1FBQ25CLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsZ0JBQWdCLEVBQUUsSUFBSTtZQUN0QixjQUFjLEVBQUUsSUFBSTtZQUNwQixpQkFBaUIsRUFBRSxJQUFJO1lBQ3ZCLFFBQVEsRUFBRSxJQUFJO1NBQ2Q7S0FDRCxFQUFFLEtBQUs7SUFDUixLQUFLLEVBQUU7UUFDTixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFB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