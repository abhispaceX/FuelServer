"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcCommunicationPolicyUpdateMany = exports.srvcCommunicationPolicyUpdate = exports.srvcCommunicationPolicyReadMany = exports.srvcCommunicationPolicyReadFirstorThrow = exports.srvcCommunicationPolicyReadFirst = exports.srvcCommunicationPolicyReadManyById = exports.srvcCommunicationPolicyReadById = exports.srvcCommunicationPolicyRead = exports.srvcCommunicationPolicyDeleteMany = exports.srvcCommunicationPolicyDelete = exports.srvcCommunicationPolicyCreateMany = exports.srvcCommunicationPolicyCreate = exports.srvcCommunicationPolicyCacheByObject = exports.srvcCommunicationPolicyCache = exports.srvcCommunicationPolicyUpdateVendor = exports.srvcCommunicationPolicyUpdateOrganization = void 0;
const _1 = require(".");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const srvc_gateway_1 = require("./srvc-gateway");
//communication will have accurate data of
//Messages: true
//ItemType: true
//ConnectionPolicy: true
//Items: true
// ConnectionPolicies, Items removed bcz this relation can have 1000s of fields
// what relations are getting updated
let include = {
    Messages: true, //{ud}
    ItemType: true, //{cud}
    ConnectionPolicies: true, //{d}
    Items: true, //{d}
    Gateways: true,
};
async function srvcCommunicationPolicyUpdateOrganization(organization) {
    try {
        if (!organization)
            throw new Error("Invalid Organization, Could not update Organization");
        let communicationPolicys = await srvcCommunicationPolicyReadMany({ where: { organizationId: organization.id }, select: { id: true } });
        let communicationPolicyIds = communicationPolicys.map((e) => e.id);
        let updatedOrganization = await (0, _1.srvcOrganizationUpdate)({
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
        let vendor = await (0, _1.srvcVendorReadById)(vendorId);
        if (!vendor)
            throw new Error("Invalid VendorId, Could not update Vendor");
        let communicationPolicies = await prisma_1.mongo.communicationPolicy.findMany({ where: { vendorId: vendorId } });
        let communicationPolicyIds = communicationPolicies.map(e => e.id);
        let updatedVendor = await (0, _1.srvcVendorUpdate)({ where: { id: vendorId }, data: { CommunicationPolicyIds: { set: communicationPolicyIds } } });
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
        (0, _1.srvcMessagingPolicyCacheByObject)(data.communicationPolicy.Messages);
        (0, _1.srvcItemTypeCacheByObject)([data.communicationPolicy.ItemType]);
        (0, _1.srvcItemCacheByObject)(data.communicationPolicy.Items);
        (0, srvc_gateway_1.srvcGatewayCacheByObject)(data.communicationPolicy.Gateways);
        (0, _1.srvcConnectionPolicyCacheByObject)(data.communicationPolicy.ConnectionPolicies);
        if (data.baseMessagingPolicies) {
            Object.keys(data.baseMessagingPolicies).map((messagingPolicy) => {
                (0, _1.srvcTransactionCacheByObject)(data.baseMessagingPolicies[messagingPolicy]?.Transactions);
                (0, _1.srvcParameterCacheByObject)(data.baseMessagingPolicies[messagingPolicy]?.Parameters);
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: communicationPolicy }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: communicationPolicy.id, data: communicationPolicy }]);
        (0, _1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: communicationPolicy.id, data: communicationPolicy }]);
            (0, _1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: communicationPolicy.id }]);
        (0, _1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
        (0, _1.srvcMessagingPolicyCacheByObject)(communicationPolicy.Messages);
        (0, _1.srvcItemCacheByObject)(communicationPolicy.Items);
        (0, _1.srvcConnectionPolicyCacheByObject)(communicationPolicy.ConnectionPolicies);
        (0, srvc_gateway_1.srvcGatewayCacheByObject)(communicationPolicy.Gateways);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: communicationPolicy.id }]);
            (0, _1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
            (0, _1.srvcMessagingPolicyCacheByObject)(communicationPolicy.Messages);
            (0, _1.srvcItemCacheByObject)(communicationPolicy.Items);
            (0, _1.srvcConnectionPolicyCacheByObject)(communicationPolicy.ConnectionPolicies);
            (0, srvc_gateway_1.srvcGatewayCacheByObject)(communicationPolicy.Gateways);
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
        let communicationPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!communicationPolicy[0]) {
            communicationPolicy = await client.communicationPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (communicationPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: communicationPolicy }]);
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
                let communicationPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!communicationPolicy[0]) {
                    communicationPolicy = await client.communicationPolicy.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (communicationPolicy) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: communicationPolicy }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: communicationPolicy.id, data: communicationPolicy }]);
        (0, _1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
        (0, _1.srvcMessagingPolicyCacheByObject)(communicationPolicy.Messages);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: communicationPolicy.id, data: communicationPolicy }]);
            (0, _1.srvcItemTypeCacheByObject)([communicationPolicy.ItemType]);
            (0, _1.srvcMessagingPolicyCacheByObject)(communicationPolicy.Messages);
        });
    }
    return communicationPolicies;
}
exports.srvcCommunicationPolicyUpdateMany = srvcCommunicationPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb21tdW5pY2F0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLHdCQW9CVztBQUdYLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFDbEMsaURBQTBEO0FBaUMxRCwwQ0FBMEM7QUFDMUMsZ0JBQWdCO0FBQ2hCLGdCQUFnQjtBQUNoQix3QkFBd0I7QUFDeEIsYUFBYTtBQUViLCtFQUErRTtBQUMvRSxxQ0FBcUM7QUFDckMsSUFBSSxPQUFPLEdBQUc7SUFDYixRQUFRLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDdEIsUUFBUSxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ3ZCLGtCQUFrQixFQUFFLElBQUksRUFBRSxLQUFLO0lBQy9CLEtBQUssRUFBRSxJQUFJLEVBQUUsS0FBSztJQUNsQixRQUFRLEVBQUUsSUFBSTtDQUNkLENBQUM7QUFFSyxLQUFLLFVBQVUseUNBQXlDLENBQzlELFlBQWdIO0lBRWhILElBQUksQ0FBQztRQUNKLElBQUksQ0FBQyxZQUFZO1lBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyxxREFBcUQsQ0FBQyxDQUFDO1FBQzFGLElBQUksb0JBQW9CLEdBQUcsTUFBTSwrQkFBK0IsQ0FBQyxFQUFFLEtBQUssRUFBRSxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsRUFBRSxFQUFFLEVBQUUsTUFBTSxFQUFFLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLENBQUMsQ0FBQztRQUN2SSxJQUFJLHNCQUFzQixHQUFHLG9CQUFvQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBQ25FLElBQUksbUJBQW1CLEdBQUcsTUFBTSxJQUFBLHlCQUFzQixFQUFDO1lBQ3RELEtBQUssRUFBRSxFQUFFLEVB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