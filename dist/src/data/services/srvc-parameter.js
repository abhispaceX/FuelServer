"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcParameterUpdateMany = exports.srvcParameterUpdate = exports.srvcParameterReadMany = exports.srvcParameterReadFirstorThrow = exports.srvcParameterReadFirst = exports.srvcParameterReadManyById = exports.srvcParameterReadById = exports.srvcParameterRead = exports.srvcParameterDeleteMany = exports.srvcParameterDelete = exports.srvcParameterCreateMany = exports.srvcParameterCreate = exports.srvcParameterCacheByObject = exports.srvcParameterCacheById = exports.srvcParameterCache = exports.srvcParameterUpdateVendor = exports.srvcParameterUpdateOrganization = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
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
    ActionTemplateParameters: true, //{} delete on cascade
};
async function srvcParameterUpdateOrganization(organization) {
    try {
        if (!organization)
            throw new errorHandler_1.ServerError("Invalid Organization, Could not update Organization");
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
            throw new errorHandler_1.ServerError("Invalid Organization, Could not update Organization");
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
                    (0, mw_cache_1.handleCacheData)("Write", [{ key: "parameter_" + parameterId, data: parameter }]);
                else
                    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "parameter_" + parameterId }]);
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "parameter_" + parameter.id, data: parameter }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "parameter_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "parameter_" + parameter.id, data: parameter }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "parameter_" + parameter.id, data: parameter }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "parameter_" + parameter.id }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "parameter_" + parameter.id }]);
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
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let parameter = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "parameter_" + id }]);
        if (!parameter[0]) {
            parameter = await client.parameter.findUnique({
                where: {
                    id: id,
                },
            });
            if (parameter) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "parameter_" + id, data: parameter }]);
            }
            return parameter;
        }
        else {
            return parameter[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let parameters = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let parameter = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "parameter_" + id }]);
                if (!parameter[0]) {
                    await client.parameter
                        .findUnique({
                        where: {
                            id: id,
                        },
                    })
                        .then((parameter) => {
                        if (parameter) {
                            (0, mw_cache_1.handleCacheData)("Write", [{ key: "parameter_" + id, data: parameter }]);
                        }
                        parameters.push(parameter);
                    });
                }
                else {
                    parameters.push(parameter[0]);
                }
            }
            else {
                parameters.push(null);
            }
        }));
        return parameters;
    }
    else {
        return [null];
    }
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "parameter_" + parameter.id, data: parameter }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "parameter_" + parameter.id, data: parameter }]);
        });
    }
    return parameters;
}
exports.srvcParameterUpdateMany = srvcParameterUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wYXJhbWV0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXBhcmFtZXRlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FZaUI7QUFFakIsa0RBQXNEO0FBQ3RELHNDQUFrQztBQUNsQyx1RUFBbUU7QUF1Qm5FLHNDQUFzQztBQUN0Qyw0QkFBNEI7QUFDNUIsZ0JBQWdCO0FBQ2hCLHVCQUF1QjtBQUV2Qiw4REFBOEQ7QUFDOUQscUNBQXFDO0FBQ3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsU0FBUyxFQUFFLElBQUksRUFBRSxLQUFLO0lBQ3RCLGlCQUFpQixFQUFFLElBQUksRUFBRSxLQUFLO0lBQzlCLG9CQUFvQixFQUFFLElBQUksRUFBRSxzQkFBc0I7SUFDbEQsd0JBQXdCLEVBQUUsSUFBSSxFQUFFLHNCQUFzQjtDQUN0RCxDQUFDO0FBRUssS0FBSyxVQUFVLCtCQUErQixDQUNwRCxZQUFnSDtJQUVoSCxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsWUFBWTtZQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFDLHFEQUFxRCxDQUFDLENBQUM7UUFDaEcsSUFBSSxVQUFVLEdBQUcsTUFBTSxxQkFBcUIsQ0FBQyxFQUFFLEtBQUssRUFBRSxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsRUFBRSxFQUFFLEVBQUUsTUFBTSxFQUFFLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLENBQUMsQ0FBQztRQUNuSCxJQUFJLFlBQVksR0FBRyxVQUFVLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDL0MsSUFBSSxtQkFBbUIsR0FBRyxNQUFNLElBQUEsOEJBQXNCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsWUFBWSxDQUFDLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFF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