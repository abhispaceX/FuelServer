"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcCommunicationPolicyUpdateMany = exports.srvcCommunicationPolicyUpdate = exports.srvcCommunicationPolicyReadMany = exports.srvcCommunicationPolicyReadFirstorThrow = exports.srvcCommunicationPolicyReadFirst = exports.srvcCommunicationPolicyReadManyById = exports.srvcCommunicationPolicyReadById = exports.srvcCommunicationPolicyRead = exports.srvcCommunicationPolicyDeleteMany = exports.srvcCommunicationPolicyDelete = exports.srvcCommunicationPolicyCreateMany = exports.srvcCommunicationPolicyCreate = exports.srvcCommunicationPolicyCacheByObject = exports.srvcCommunicationPolicyCache = void 0;
const _1 = require(".");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//communication will have accurate data of
//Messages: true
//ItemType: true
//ConnectionPolicy: true
//Items: true
// ConnectionPolicies, Items removed bcz this relation can have 1000s of fields
// what relations are getting updated
let include = {
    Messages: true,
    ItemType: true,
    ConnectionPolicies: true,
    Items: true, //{d}
};
function srvcCommunicationPolicyCache(data, operation) {
    if (data && (operation === "CREATE" || operation === "CREATE_MANY")) {
        srvcCommunicationPolicyCacheByObject([data.communicationPolicy]);
        (0, _1.srvcMessagingPolicyCacheByObject)(data.communicationPolicy.Messages);
        (0, _1.srvcItemTypeCacheByObject)([data.communicationPolicy.ItemType]);
        (0, _1.srvcItemCacheByObject)(data.communicationPolicy.Items);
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
    return communicationPolicy[0];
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let communicationPolicies = [];
    await Promise.all(ids.map(async (id) => {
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
    }));
    return communicationPolicies;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb21tdW5pY2F0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLHdCQVNXO0FBR1gsa0RBQXNEO0FBQ3RELHNDQUFrQztBQWlDbEMsMENBQTBDO0FBQzFDLGdCQUFnQjtBQUNoQixnQkFBZ0I7QUFDaEIsd0JBQXdCO0FBQ3hCLGFBQWE7QUFFYiwrRUFBK0U7QUFDL0UscUNBQXFDO0FBQ3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsUUFBUSxFQUFFLElBQUk7SUFDZCxRQUFRLEVBQUUsSUFBSTtJQUNkLGtCQUFrQixFQUFFLElBQUk7SUFDeEIsS0FBSyxFQUFFLElBQUksRUFBRSxLQUFLO0NBQ2xCLENBQUM7QUFFRixTQUFnQiw0QkFBNEIsQ0FBQyxJQUFTLEVBQUUsU0FBd0I7SUFDL0UsSUFBSSxJQUFJLElBQUksQ0FBQyxTQUFTLEtBQUssUUFBUSxJQUFJLFNBQVMsS0FBSyxhQUFhLENBQUMsRUFBRTtRQUNwRSxvQ0FBb0MsQ0FBQyxDQUFDLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLENBQUM7UUFDakUsSUFBQSxtQ0FBZ0MsRUFBQyxJQUFJLENBQUMsbUJBQW1CLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDcEUsSUFBQSw0QkFBeUIsRUFBQyxDQUFDLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDO1FBQy9ELElBQUEsd0JBQXFCLEVBQUMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQ3RELElBQUEsb0NBQWlDLEVBQUMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLGtCQUFrQixDQUFDLENBQUM7UUFDL0UsSUFBSSxJQUFJLENBQUMscUJBQXFCLEVBQUU7WUFDL0IsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMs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