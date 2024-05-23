"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcMessagingPolicyUpdateMany = exports.srvcMessagingPolicyUpdate = exports.srvcMessagingPolicyReadMany = exports.srvcMessagingPolicyReadFirstorThrow = exports.srvcMessagingPolicyReadFirst = exports.srvcMessagingPolicyReadManyById = exports.srvcMessagingPolicyReadById = exports.srvcMessagingPolicyRead = exports.srvcMessagingPolicyDeleteMany = exports.srvcMessagingPolicyDelete = exports.srvcMessagingPolicyCreateMany = exports.srvcMessagingPolicyCreate = exports.srvcMessagingPolicyCacheByObject = exports.srvcMessagingPolicyCacheById = exports.srvcMessagingPolicyCache = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//messagingPolicy will have accurate data of
//Parameter: false
//CommunicationPolicy: true
//Transaction: true
let include = {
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
    Parameters: {
        select: {
            id: true,
            name: true,
            type: true,
            value: true,
            vendorId: true,
        },
    }, //{cud}
    Transactions: {
        select: {
            id: true,
        },
    }, //{}
    ActionTemplates: {
        select: {
            id: true,
            name: true,
            messagingPolicyId: true,
            itemId: true,
        },
    },
};
function srvcMessagingPolicyCache(data, operation) {
    if (data && operation === "CREATE_MANY") {
        srvcMessagingPolicyCacheByObject([data.messagingPolicy]);
        (0, index_1.srvcTransactionCacheByObject)(data.messagingPolicy.Transactions);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([data.messagingPolicy.CommunicationPolicy]);
        (0, index_1.srvcParameterCacheByObject)(data.messagingPolicy.Parameters);
        (0, index_1.srvcActionTemplateCacheByObject)(data.messagingPolicy.ActionTemplates);
    }
}
exports.srvcMessagingPolicyCache = srvcMessagingPolicyCache;
function srvcMessagingPolicyCacheById(messagingPolicyIds) {
    if (messagingPolicyIds) {
        messagingPolicyIds.map((messagingPolicyId) => {
            prisma_1.mongo.messagingPolicy
                .findUnique({
                where: {
                    id: messagingPolicyId,
                },
                include: include,
            })
                .then((messagingPolicy) => {
                if (messagingPolicy)
                    (0, mw_cache_1.handleCacheData)("Write", [{ key: "messagingPolicy_" + messagingPolicyId, data: messagingPolicy }]);
                else
                    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "messagingPolicy_" + messagingPolicyId }]);
            });
        });
    }
}
exports.srvcMessagingPolicyCacheById = srvcMessagingPolicyCacheById;
function srvcMessagingPolicyCacheByObject(messagingPolicies) {
    if (messagingPolicies) {
        messagingPolicies.map((e) => {
            if (e?.id) {
                prisma_1.mongo.messagingPolicy
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((messagingPolicy) => {
                    if (messagingPolicy)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "messagingPolicy_" + e.id, data: messagingPolicy }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "messagingPolicy_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcMessagingPolicyCacheByObject = srvcMessagingPolicyCacheByObject;
/**
 * Creates an messagingPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.MessagingPolicyCreateArgs} query - An object containing messagingPolicy and account data.
 * @returns {Promise<srvcMessagingPolicyCreateType>} - A Promise that resolves to the created messagingPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcMessagingPolicyCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let messagingPolicy = await client.messagingPolicy.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "messagingPolicy_" + messagingPolicy.id, data: messagingPolicy }]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([messagingPolicy.CommunicationPolicy]);
        (0, index_1.srvcParameterCacheByObject)(messagingPolicy.Parameters);
    }
    return messagingPolicy;
}
exports.srvcMessagingPolicyCreate = srvcMessagingPolicyCreate;
/**
 * Creates an messagingPolicy and an associated account in a database.
 *
 * @param {mongoPrisma.MessagingPolicyCreateManyArgs} query - An object containing messagingPolicy and account data.
 * @returns {Promise<srvcMessagingPolicyCreateManyType>} - A Promise that resolves to the created messagingPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcMessagingPolicyCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.messagingPolicy.createMany(query);
    let where = query.data;
    let messagingPolicies = await client.messagingPolicy.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        messagingPolicies.map((messagingPolicy) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "messagingPolicy_" + messagingPolicy.id, data: messagingPolicy }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([messagingPolicy.CommunicationPolicy]);
            (0, index_1.srvcParameterCacheByObject)(messagingPolicy.Parameters);
        });
    }
    return messagingPolicies;
}
exports.srvcMessagingPolicyCreateMany = srvcMessagingPolicyCreateMany;
/**
 * Deletes an messagingPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.MessagingPolicyDeleteArgs} query - An object containing information related to the messagingPolicy to be deleted.
 * @returns {Promise<srvcMessagingPolicyDeleteType>} - A Promise that resolves to the deleted messagingPolicy if successful.
 * @throws {Error} - If the messagingPolicy or associated entities are not found or the operation is not valid.
 */
async function srvcMessagingPolicyDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let messagingPolicy = await client.messagingPolicy.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "messagingPolicy_" + messagingPolicy.id }]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([messagingPolicy.CommunicationPolicy]);
    }
    messagingPolicy.parameterIds.map(async (parameterId) => {
        let parameter = await (0, index_1.srvcParameterReadById)(parameterId);
        if (parameter) {
            let messagingPolicyIds = parameter.messagingPolicyIds.filter((e) => {
                return e !== messagingPolicy.id;
            });
            await (0, index_1.srvcParameterUpdate)({
                where: {
                    id: parameterId,
                },
                data: {
                    messagingPolicyIds: messagingPolicyIds,
                },
            }, mongoTx);
        }
    });
    return messagingPolicy;
}
exports.srvcMessagingPolicyDelete = srvcMessagingPolicyDelete;
/**
 * Deletes an messagingPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.MessagingPolicyDeleteManyArgs} query - An object containing information related to the messagingPolicy to be deleted.
 * @returns {Promise<srvcMessagingPolicyDeleteManyType>} - A Promise that resolves to the deleted messagingPolicy if successful.
 * @throws {Error} - If the messagingPolicy or associated entities are not found or the operation is not valid.
 */
async function srvcMessagingPolicyDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let messagingPolicies = await client.messagingPolicy.findMany({
        where: query.where,
        include: include,
    });
    await client.messagingPolicy.deleteMany(query);
    messagingPolicies.map((messagingPolicy) => {
        if (!mongoTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "messagingPolicy_" + messagingPolicy.id }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([messagingPolicy.CommunicationPolicy]);
        }
        messagingPolicy.parameterIds.map(async (parameterId) => {
            let parameter = await (0, index_1.srvcParameterReadById)(parameterId);
            if (parameter) {
                let messagingPolicyIds = parameter.messagingPolicyIds.filter((e) => {
                    return e !== messagingPolicy.id;
                });
                await (0, index_1.srvcParameterUpdate)({
                    where: {
                        id: parameterId,
                    },
                    data: {
                        messagingPolicyIds: messagingPolicyIds,
                    },
                }, mongoTx);
            }
        });
    });
    return messagingPolicies;
}
exports.srvcMessagingPolicyDeleteMany = srvcMessagingPolicyDeleteMany;
/**
 * Finds and retrieves an messagingPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.MessagingPolicyFindUniqueArgs} query - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMessagingPolicyRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.messagingPolicy.findUnique(query);
}
exports.srvcMessagingPolicyRead = srvcMessagingPolicyRead;
/**
 * Finds and retrieves an messagingPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadByIdType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMessagingPolicyReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let messagingPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "messagingPolicy_" + id }]);
        if (!messagingPolicy[0]) {
            messagingPolicy = await client.messagingPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (messagingPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "messagingPolicy_" + id, data: messagingPolicy }]);
            }
            return messagingPolicy;
        }
        else {
            if (messagingPolicy[0]?.parameterIds) {
                messagingPolicy[0].Parameters = await (0, index_1.srvcParameterReadManyById)(messagingPolicy[0]?.parameterIds);
            }
            return messagingPolicy[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcMessagingPolicyReadById = srvcMessagingPolicyReadById;
/**
 * Finds and retrieves messagingPolicies from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadManyByIdType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMessagingPolicyReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let messagingPolicies = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let messagingPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "messagingPolicy_" + id }]);
                if (!messagingPolicy[0]) {
                    messagingPolicy = await client.messagingPolicy.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (messagingPolicy) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "messagingPolicy_" + id, data: messagingPolicy }]);
                    }
                    messagingPolicies.push(messagingPolicy);
                }
                else {
                    if (messagingPolicy[0]?.parameterIds) {
                        messagingPolicy[0].Parameters = await (0, index_1.srvcParameterReadManyById)(messagingPolicy[0]?.parameterIds);
                    }
                    messagingPolicies.push(messagingPolicy[0]);
                }
            }
            else {
                messagingPolicies.push(null);
            }
        }));
        return messagingPolicies;
    }
    else {
        return [null];
    }
}
exports.srvcMessagingPolicyReadManyById = srvcMessagingPolicyReadManyById;
/**
 * Finds and retrieves first messagingPolicy from a database based on specified criteria.
 *
 * @param {mongoPrisma.MessagingPolicyFindFirstArgs} query - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadFirstType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMessagingPolicyReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.messagingPolicy.findFirst(query);
}
exports.srvcMessagingPolicyReadFirst = srvcMessagingPolicyReadFirst;
/**
 * Finds and retrieves first messagingPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.MessagingPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadFirstorThrowType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMessagingPolicyReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.messagingPolicy.findFirstOrThrow(query);
}
exports.srvcMessagingPolicyReadFirstorThrow = srvcMessagingPolicyReadFirstorThrow;
/**
 * Finds and retrieves messagingPolicies from a database based on specified criteria.
 *
 * @param {mongoPrisma.MessagingPolicyFindManyArgs} query - An object containing search criteria and options for messagingPolicy retrieval.
 * @returns {Promise<srvcMessagingPolicyReadManyType>} - A Promise that resolves to an array of messagingPolicies that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcMessagingPolicyReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.messagingPolicy.findMany(query);
}
exports.srvcMessagingPolicyReadMany = srvcMessagingPolicyReadMany;
/**
 * Updates a messagingPolicy in a database based on the provided data.
 *
 * @param {mongoPrisma.MessagingPolicyUpdateArgs} query - An object containing information for updating the messagingPolicy.
 * @returns {Promise<srvcMessagingPolicyUpdateType>} - A Promise that resolves to the updated messagingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcMessagingPolicyUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let messagingPolicy = await client.messagingPolicy.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "messagingPolicy_" + messagingPolicy.id, data: messagingPolicy }]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([messagingPolicy.CommunicationPolicy]);
        (0, index_1.srvcParameterCacheByObject)(messagingPolicy.Parameters);
    }
    return messagingPolicy;
}
exports.srvcMessagingPolicyUpdate = srvcMessagingPolicyUpdate;
/**
 * Updates messagingPolicies in a database based on the provided data.
 *
 * @param {mongoPrisma.MessagingPolicyUpdateManyArgs} query - An object containing information for updating the messagingPolicy.
 * @returns {Promise<srvcMessagingPolicyUpdateManyType>} - A Promise that resolves to the updated messagingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcMessagingPolicyUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.messagingPolicy.updateMany(query);
    let messagingPolicies = await client.messagingPolicy.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        messagingPolicies.map((messagingPolicy) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "messagingPolicy_" + messagingPolicy.id, data: messagingPolicy }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([messagingPolicy.CommunicationPolicy]);
            (0, index_1.srvcParameterCacheByObject)(messagingPolicy.Parameters);
        });
    }
    return messagingPolicies;
}
exports.srvcMessagingPolicyUpdateMany = srvcMessagingPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1tZXNzYWdpbmdQb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLW1lc3NhZ2luZ1BvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FjaUI7QUFFakIsa0RBQXNEO0FBQ3RELHNDQUFrQztBQTRDbEMsNENBQTRDO0FBQzVDLGtCQUFrQjtBQUNsQiwyQkFBMkI7QUFDM0IsbUJBQW1CO0FBRW5CLElBQUksT0FBTyxHQUFHO0lBQ2IsbUJBQW1CLEVBQUU7UUFDcEIsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLFFBQVEsRUFBRSxJQUFJO1lBQ2QsT0FBTyxFQUFFLElBQUk7WUFDYixjQUFjLEVBQUUsSUFBSTtZQUNwQixRQUFRLEVBQUUsSUFBSTtZQUNkLFVBQVUsRUFBRSxJQUFJO1NBQ2hCO0tBQ0QsRUFBRSxPQUFPO0lBQ1YsVUFBVSxFQUFFO1FBQ1gsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLElBQUksRUFBRSxJQUFJO1lBQ1YsS0FBSyxFQUFFLElBQUk7WUFDWCxRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0QsRUFBRSxPQUFPO0lBQ1YsWUFBWSxFQUFFO1FBQ2IsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7U0FDUjtLQUNELEVBQUUsSUFBSTtJQUNQLGVBQWUsRUFBRTtRQUNoQixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsaUJBQWlCLEVBQUUsSUFBSTtZQUN2QixNQUFNLEVBQUUsSUFBSTtTQUNaO0tBQ0Q7Q0FDRCxDQUFDO0FBRUYsU0FBZ0Isd0JBQXdCLENBQUMsSUFBUyxFQUFFLFNBQXdCO0lBQzNFLElBQUksSUFBSSxJQUFJLFNBQVMsS0FBSyxhQUFhLEVBQUUsQ0FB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