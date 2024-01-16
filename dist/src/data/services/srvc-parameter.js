"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcParameterUpdateMany = exports.srvcParameterUpdate = exports.srvcParameterReadMany = exports.srvcParameterReadFirstorThrow = exports.srvcParameterReadFirst = exports.srvcParameterReadManyById = exports.srvcParameterReadById = exports.srvcParameterRead = exports.srvcParameterDeleteMany = exports.srvcParameterDelete = exports.srvcParameterCreateMany = exports.srvcParameterCreate = exports.srvcParameterCacheByObject = exports.srvcParameterCacheById = exports.srvcParameterCache = exports.srvcParameterUpdateVendor = exports.srvcParameterUpdateOrganization = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//parameter will have accurate data of
//itemConfigParameters: true
//itemType: true
//messagingPolicy: true
// itemConfigParameters removed and only ids used in ItemTypes
// what relations are getting updated
let include = {
    ItemTypes: true, //{d}
    MessagingPolicies: true, //{d}
    ItemConfigParameters: true, //{} delete on cascade
};
async function srvcParameterUpdateOrganization(organization) {
    try {
        if (!organization)
            throw new Error("Invalid Organization, Could not update Organization");
        let parameters = await srvcParameterReadMany({ where: { organizationId: organization.id }, select: { id: true } });
        let parameterIds = parameters.map((e) => e.id);
        let updatedOrganization = await (0, index_1.srvcOrganizationUpdate)({ where: { id: organization.id }, data: { ParameterIds: { set: parameterIds } } });
        return updatedOrganization;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcParameterUpdateOrganization = srvcParameterUpdateOrganization;
async function srvcParameterUpdateVendor(vendor) {
    try {
        if (!vendor)
            throw new Error("Invalid Organization, Could not update Organization");
        let parameters = await srvcParameterReadMany({ where: { vendorId: vendor.id }, select: { id: true } });
        let parameterIds = parameters.map((e) => e.id);
        let updatedVendor = await (0, index_1.srvcVendorUpdate)({ where: { id: vendor.id }, data: { ParameterIds: { set: parameterIds } } });
        return updatedVendor;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcParameterUpdateVendor = srvcParameterUpdateVendor;
function srvcParameterCache(parameter, operation) {
    if (parameter && operation === "CREATE") {
        srvcParameterCacheByObject([parameter]);
        (0, index_1.srvcItemTypeCacheById)(parameter.itemTypeIds);
        (0, index_1.srvcMessagingPolicyCacheById)(parameter.messagingPolicyIds);
    }
}
exports.srvcParameterCache = srvcParameterCache;
function srvcParameterCacheById(parameterIds) {
    if (parameterIds) {
        parameterIds.map((parameterId) => {
            prisma_1.mongo.parameter
                .findUnique({
                where: {
                    id: parameterId,
                },
            })
                .then((parameter) => {
                if (parameter)
                    (0, mw_cache_1.handleCacheData)("Write", [{ key: parameterId, data: parameter }]);
                else
                    (0, mw_cache_1.handleCacheData)("Delete", [{ key: parameterId }]);
            });
        });
    }
}
exports.srvcParameterCacheById = srvcParameterCacheById;
function srvcParameterCacheByObject(parameters) {
    if (parameters) {
        parameters.map((e) => {
            if (e?.id) {
                prisma_1.mongo.parameter
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                })
                    .then((parameter) => {
                    if (parameter)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: parameter.id, data: parameter }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcParameterCacheByObject = srvcParameterCacheByObject;
/**
 * Creates an parameter and an associated account in a database.
 *
 * @param {mongoPrisma.ParameterCreateArgs} query - An object containing parameter and account data.
 * @returns {Promise<srvcParameterCreateType>} - A Promise that resolves to the created parameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcParameterCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let parameter = await client.parameter.create({
        data: query.data,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: parameter.id, data: parameter }]);
    }
    return parameter;
}
exports.srvcParameterCreate = srvcParameterCreate;
/**
 * Creates an parameter and an associated account in a database.
 *
 * @param {mongoPrisma.ParameterCreateManyArgs} query - An object containing parameter and account data.
 * @returns {Promise<srvcParameterCreateManyType>} - A Promise that resolves to the created parameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcParameterCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.parameter.createMany(query);
    let where = query.data;
    let parameters = await client.parameter.findMany({
        where: where,
    });
    if (!mongoTx) {
        parameters.map((parameter) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: parameter.id, data: parameter }]);
        });
    }
    return parameters;
}
exports.srvcParameterCreateMany = srvcParameterCreateMany;
/**
 * Deletes an parameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ParameterDeleteArgs} query - An object containing information related to the parameter to be deleted.
 * @returns {Promise<srvcParameterDeleteType>} - A Promise that resolves to the deleted parameter if successful.
 * @throws {Error} - If the parameter or associated entities are not found or the operation is not valid.
 */
async function srvcParameterDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let parameter = await client.parameter.delete({
        where: query.where,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: parameter.id }]);
    }
    parameter.itemTypeIds.map(async (itemTypeId) => {
        let itemType = await (0, index_1.srvcItemTypeReadById)(itemTypeId);
        if (itemType) {
            let parameterIds = itemType.parameterIds.filter((e) => {
                return e !== parameter.id;
            });
            await (0, index_1.srvcItemTypeUpdate)({
                where: {
                    id: itemTypeId,
                },
                data: {
                    parameterIds: parameterIds,
                },
            }, mongoTx);
        }
    });
    parameter.messagingPolicyIds.map(async (messagingPolicyId) => {
        let messagingPolicy = await (0, index_1.srvcItemTypeReadById)(messagingPolicyId);
        if (messagingPolicy) {
            let parameterIds = messagingPolicy.parameterIds.filter((e) => {
                return e !== parameter.id;
            });
            await (0, index_1.srvcMessagingPolicyUpdateMany)({
                where: {
                    id: messagingPolicyId,
                },
                data: {
                    parameterIds: parameterIds,
                },
            }, mongoTx);
        }
    });
    return parameter;
}
exports.srvcParameterDelete = srvcParameterDelete;
/**
 * Deletes an parameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ParameterDeleteManyArgs} query - An object containing information related to the parameter to be deleted.
 * @returns {Promise<srvcParameterDeleteManyType>} - A Promise that resolves to the deleted parameter if successful.
 * @throws {Error} - If the parameter or associated entities are not found or the operation is not valid.
 */
async function srvcParameterDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let parameters = await client.parameter.findMany({
        where: query.where,
    });
    await client.parameter.deleteMany(query);
    parameters.map((parameter) => {
        if (!mongoTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: parameter.id }]);
        }
        parameter.itemTypeIds.map(async (itemTypeId) => {
            let itemType = await (0, index_1.srvcItemTypeReadById)(itemTypeId);
            if (itemType) {
                let parameterIds = itemType.parameterIds.filter((e) => {
                    return e !== parameter.id;
                });
                await (0, index_1.srvcItemTypeUpdate)({
                    where: {
                        id: itemTypeId,
                    },
                    data: {
                        parameterIds: parameterIds,
                    },
                }, mongoTx);
            }
        });
        parameter.messagingPolicyIds.map(async (messagingPolicyId) => {
            let messagingPolicy = await (0, index_1.srvcItemTypeReadById)(messagingPolicyId);
            if (messagingPolicy) {
                let parameterIds = messagingPolicy.parameterIds.filter((e) => {
                    return e !== parameter.id;
                });
                await (0, index_1.srvcMessagingPolicyUpdateMany)({
                    where: {
                        id: messagingPolicyId,
                    },
                    data: {
                        parameterIds: parameterIds,
                    },
                }, mongoTx);
            }
        });
    });
    return parameters;
}
exports.srvcParameterDeleteMany = srvcParameterDeleteMany;
/**
 * Finds and retrieves an parameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ParameterFindUniqueArgs} query - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcParameterRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.parameter.findUnique(query);
}
exports.srvcParameterRead = srvcParameterRead;
/**
 * Finds and retrieves an parameter from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadByIdType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcParameterReadById(id, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let parameter = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!parameter[0]) {
        parameter = await client.parameter.findUnique({
            where: {
                id: id,
            },
        });
        if (parameter) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: parameter }]);
        }
        return parameter;
    }
    return parameter[0];
}
exports.srvcParameterReadById = srvcParameterReadById;
/**
 * Finds and retrieves parameters from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadManyByIdType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcParameterReadManyById(ids, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let parameters = [];
    await Promise.all(ids.map(async (id) => {
        let parameter = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!parameter[0]) {
            await client.parameter
                .findUnique({
                where: {
                    id: id,
                },
            })
                .then((parameter) => {
                if (parameter) {
                    (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: parameter }]);
                }
                parameters.push(parameter);
            });
        }
        else {
            parameters.push(parameter[0]);
        }
    }));
    return parameters;
}
exports.srvcParameterReadManyById = srvcParameterReadManyById;
/**
 * Finds and retrieves first parameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ParameterFindFirstArgs} query - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadFirstType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcParameterReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.parameter.findFirst(query);
}
exports.srvcParameterReadFirst = srvcParameterReadFirst;
/**
 * Finds and retrieves first parameter from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ParameterFindFirstOrThrowArgs} query - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadFirstorThrowType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcParameterReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.parameter.findFirstOrThrow(query);
}
exports.srvcParameterReadFirstorThrow = srvcParameterReadFirstorThrow;
/**
 * Finds and retrieves parameters from a database based on specified criteria.
 *
 * @param {mongoPrisma.ParameterFindManyArgs} query - An object containing search criteria and options for parameter retrieval.
 * @returns {Promise<srvcParameterReadManyType>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcParameterReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.parameter.findMany(query);
}
exports.srvcParameterReadMany = srvcParameterReadMany;
/**
 * Updates a parameter in a database based on the provided data.
 *
 * @param {mongoPrisma.ParameterUpdateArgs} query - An object containing information for updating the parameter.
 * @returns {Promise<srvcParameterUpdateType>} - A Promise that resolves to the updated parameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcParameterUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let parameter = await client.parameter.update({
        where: query.where,
        data: query.data,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: parameter.id, data: parameter }]);
    }
    return parameter;
}
exports.srvcParameterUpdate = srvcParameterUpdate;
/**
 * Updates parameters in a database based on the provided data.
 *
 * @param {mongoPrisma.ParameterUpdateManyArgs} query - An object containing information for updating the parameter.
 * @returns {Promise<srvcParameterUpdateManyType>} - A Promise that resolves to the updated parameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcParameterUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.parameter.updateMany(query);
    let parameters = await client.parameter.findMany({
        where: query.where,
    });
    if (!mongoTx) {
        parameters.map((parameter) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: parameter.id, data: parameter }]);
        });
    }
    return parameters;
}
exports.srvcParameterUpdateMany = srvcParameterUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wYXJhbWV0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXBhcmFtZXRlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FpQmlCO0FBRWpCLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFnQmxDLHNDQUFzQztBQUN0Qyw0QkFBNEI7QUFDNUIsZ0JBQWdCO0FBQ2hCLHVCQUF1QjtBQUV2Qiw4REFBOEQ7QUFDOUQscUNBQXFDO0FBQ3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsU0FBUyxFQUFFLElBQUksRUFBRSxLQUFLO0lBQ3RCLGlCQUFpQixFQUFFLElBQUksRUFBRSxLQUFLO0lBQzlCLG9CQUFvQixFQUFFLElBQUksRUFBRSxzQkFBc0I7Q0FDbEQsQ0FBQztBQUVLLEtBQUssVUFBVSwrQkFBK0IsQ0FDcEQsWUFBZ0g7SUFFaEgsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLFlBQVk7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHFEQUFxRCxDQUFDLENBQUM7UUFDMUYsSUFBSSxVQUFVLEdBQUcsTUFBTSxxQkFBcUIsQ0FBQyxFQUFFLEtBQUssRUFBRSxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsRUFBRSxFQUFFLEVBQUUsTUFBTSxFQUFFLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLENBQUMsQ0FBQztRQUNuSCxJQUFJLFlBQVksR0FBRyxVQUFVLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDL0MsSUFBSSxtQkFBbUIsR0FBRyxNQUFNLElBQUEsOEJBQXNCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsWUFBWSxDQUFDLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLFlBQVksRUFBRSxFQUFFLEdBQUcsRUFBRSxZQUFZLEVBQUUsRUFBRSxFQUFFLENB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