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
    if (id) {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wYXJhbWV0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXBhcmFtZXRlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FpQmlCO0FBRWpCLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFlbEMsc0NBQXNDO0FBQ3RDLDRCQUE0QjtBQUM1QixnQkFBZ0I7QUFDaEIsdUJBQXVCO0FBRXZCLDhEQUE4RDtBQUM5RCxxQ0FBcUM7QUFDckMsSUFBSSxPQUFPLEdBQUc7SUFDYixTQUFTLEVBQUUsSUFBSSxFQUFFLEtBQUs7SUFDdEIsaUJBQWlCLEVBQUUsSUFBSSxFQUFFLEtBQUs7SUFDOUIsb0JBQW9CLEVBQUUsSUFBSSxFQUFFLHNCQUFzQjtDQUNsRCxDQUFDO0FBRUssS0FBSyxVQUFVLCtCQUErQixDQUNwRCxZQUFnSDtJQUVoSCxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsWUFBWTtZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMscURBQXFELENBQUMsQ0FBQztRQUMxRixJQUFJLFVBQVUsR0FBRyxNQUFNLHFCQUFxQixDQUFDLEVBQUUsS0FBSyxFQUFFLEVBQUUsY0FBYyxFQUFFLFlBQVksQ0FBQyxFQUFFLEVBQUUsRUFBRSxNQUFNLEVBQUUsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBQ25ILElBQUksWUFBWSxHQUFHLFVBQVUsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUMvQyxJQUFJLG1CQUFtQixHQUFHLE1BQU0sSUFBQSw4QkFBc0IsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxZQUFZLENBQUMsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLEVBQUUsWUFBWSxFQUFFLEVBQUUsR0FBRyxFQUFFLFlBQVksRUFBRSxFQUFFLEVBQUUsQ0FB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