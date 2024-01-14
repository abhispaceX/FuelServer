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
    CommunicationPolicy: true,
    Parameters: true,
    Transactions: true, //{}
};
function srvcMessagingPolicyCache(data, operation) {
    if (data && operation === "CREATE_MANY") {
        srvcMessagingPolicyCacheByObject([data.messagingPolicy]);
        (0, index_1.srvcTransactionCacheByObject)(data.messagingPolicy.Transactions);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([data.messagingPolicy.CommunicationPolicy]);
        (0, index_1.srvcParameterCacheByObject)(data.messagingPolicy.Parameters);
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
                    (0, mw_cache_1.handleCacheData)("Write", [{ key: messagingPolicyId, data: messagingPolicy }]);
                else
                    (0, mw_cache_1.handleCacheData)("Delete", [{ key: messagingPolicyId }]);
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: messagingPolicy }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: messagingPolicy.id, data: messagingPolicy }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: messagingPolicy.id, data: messagingPolicy }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: messagingPolicy.id }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: messagingPolicy.id }]);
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let messagingPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!messagingPolicy[0]) {
        messagingPolicy = await client.messagingPolicy.findUnique({
            where: {
                id: id,
            },
            include: include,
        });
        if (messagingPolicy) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: messagingPolicy }]);
        }
        return messagingPolicy;
    }
    messagingPolicy[0].Parameters = await (0, index_1.srvcParameterReadManyById)(messagingPolicy[0].parameterIds);
    return messagingPolicy[0];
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let messagingPolicies = [];
    await Promise.all(ids.map(async (id) => {
        let messagingPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!messagingPolicy[0]) {
            messagingPolicy = await client.messagingPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (messagingPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: messagingPolicy }]);
            }
            messagingPolicies.push(messagingPolicy);
        }
        else {
            messagingPolicy[0].Parameters = await (0, index_1.srvcParameterReadManyById)(messagingPolicy[0].parameterIds);
            messagingPolicies.push(messagingPolicy[0]);
        }
    }));
    return messagingPolicies;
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: messagingPolicy.id, data: messagingPolicy }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: messagingPolicy.id, data: messagingPolicy }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([messagingPolicy.CommunicationPolicy]);
            (0, index_1.srvcParameterCacheByObject)(messagingPolicy.Parameters);
        });
    }
    return messagingPolicies;
}
exports.srvcMessagingPolicyUpdateMany = srvcMessagingPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1tZXNzYWdpbmdQb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLW1lc3NhZ2luZ1BvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FTaUI7QUFFakIsa0RBQXNEO0FBQ3RELHNDQUFrQztBQTZCbEMsNENBQTRDO0FBQzVDLGtCQUFrQjtBQUNsQiwyQkFBMkI7QUFDM0IsbUJBQW1CO0FBRW5CLElBQUksT0FBTyxHQUFHO0lBQ2IsbUJBQW1CLEVBQUUsSUFBSTtJQUN6QixVQUFVLEVBQUUsSUFBSTtJQUNoQixZQUFZLEVBQUUsSUFBSSxFQUFFLElBQUk7Q0FDeEIsQ0FBQztBQUVGLFNBQWdCLHdCQUF3QixDQUFDLElBQVMsRUFBRSxTQUF3QjtJQUMzRSxJQUFJLElBQUksSUFBSSxTQUFTLEtBQUssYUFBYSxFQUFFO1FBQ3hDLGdDQUFnQyxDQUFDLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxDQUFDLENBQUM7UUFDekQsSUFBQSxvQ0FBNEIsRUFBQyxJQUFJLENBQUMsZUFBZSxDQUFDLFlBQVksQ0FBQyxDQUFDO1FBQ2hFLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxJQUFJLENBQUMsZUFBZSxDQUFDLG1CQUFtQixDQUFDLENBQUMsQ0FBQztRQUNqRixJQUFBLGtDQUEwQixFQUFDLElBQUksQ0FBQyxlQUFlLENBQUMsVUFBVSxDQUFDLENBQUM7S0FDNUQ7QUFDRixDQUFDO0FBUEQsNERBT0M7QUFFRCxTQUFnQiw0QkFBNEIsQ0FBQyxrQkFBNEI7SUFDeEUsSUFBSSxrQkFBa0IsRUFBRTtRQUN2QixrQkFBa0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxpQkFBeUIsRUFBRSxFQUFFO1lBQ3BELGNBQUssQ0FBQyxlQUFlO2lCQUNuQixVQUFVLENBQUM7Z0JBQ1gsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxpQkFBaUI7aUJBQ3JCO2dCQUNELE9BQU8sRUFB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