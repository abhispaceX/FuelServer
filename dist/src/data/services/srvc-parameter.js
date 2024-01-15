"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcParameterUpdateMany = exports.srvcParameterUpdate = exports.srvcParameterReadMany = exports.srvcParameterReadFirstorThrow = exports.srvcParameterReadFirst = exports.srvcParameterReadManyById = exports.srvcParameterReadById = exports.srvcParameterRead = exports.srvcParameterDeleteMany = exports.srvcParameterDelete = exports.srvcParameterCreateMany = exports.srvcParameterCreate = exports.srvcParameterCacheByObject = exports.srvcParameterCacheById = exports.srvcParameterCache = exports.srvcParameterUpdateOrganization = void 0;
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
async function srvcParameterUpdateOrganization(params) {
    try {
        if (!params.organization || !params.vendor || !params.parameter)
            throw new Error("Invalid Field Variables, could not update Organization");
        if (params.type === "CREATE") {
            await (0, index_1.srvcOrganizationUpdate)({ where: { id: params.organization.id }, data: { ParameterIds: { push: params.parameter.id } } });
            await (0, index_1.srvcVendorUpdate)({ where: { id: params.vendor.id }, data: { ParameterIds: { push: params.parameter.id } } });
        }
        else {
            let updatedOrganizationParameterList = params.organization.ParameterIds.filter((e) => e !== params.parameter.id);
            let updatedVendorParameterList = params.vendor.ParameterIds.filter((e) => e !== params.parameter.id);
            await (0, index_1.srvcOrganizationUpdate)({ where: { id: params.organization.id }, data: { ParameterIds: { set: updatedOrganizationParameterList } } });
            await (0, index_1.srvcVendorUpdate)({ where: { id: params.vendor.id }, data: { ParameterIds: { set: updatedVendorParameterList } } });
        }
    }
    catch (err) {
        throw err;
    }
}
exports.srvcParameterUpdateOrganization = srvcParameterUpdateOrganization;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wYXJhbWV0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXBhcmFtZXRlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FjaUI7QUFFakIsa0RBQXNEO0FBQ3RELHNDQUFrQztBQWdCbEMsc0NBQXNDO0FBQ3RDLDRCQUE0QjtBQUM1QixnQkFBZ0I7QUFDaEIsdUJBQXVCO0FBRXZCLDhEQUE4RDtBQUM5RCxxQ0FBcUM7QUFDckMsSUFBSSxPQUFPLEdBQUc7SUFDYixTQUFTLEVBQUUsSUFBSSxFQUFFLEtBQUs7SUFDdEIsaUJBQWlCLEVBQUUsSUFBSSxFQUFFLEtBQUs7SUFDOUIsb0JBQW9CLEVBQUUsSUFBSSxFQUFFLHNCQUFzQjtDQUNsRCxDQUFDO0FBRUssS0FBSyxVQUFVLCtCQUErQixDQUFDLE1BS3JEO0lBQ0EsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLE1BQU0sQ0FBQyxZQUFZLElBQUksQ0FBQyxNQUFNLENBQUMsTUFBTSxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVM7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHdEQUF3RCxDQUFDLENBQUM7UUFDM0ksSUFBSSxNQUFNLENBQUMsSUFBSSxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQzlCLE1BQU0sSUFBQSw4QkFBc0IsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsWUFBWSxDQUFDLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLFlBQVksRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLENBQUMsU0FBUyxDQUFDLEVBQUUsRUFBRSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQy9ILE1BQU0sSUFBQSx3QkFBZ0IsRUFBQyxFQUFFLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRSxNQUFNLENBQUMsTUFBTSxDQUFDLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLFlBQVksRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLENBQUMsU0FBUyxDQUFDLEVBQUUsRUFBRSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBQ3BILENBQUM7YUFBTSxDQUFDO1lBQ1AsSUFBSSxnQ0FBZ0MsR0FBRyxNQUFNLENBQUMsWUFBWSxDQUFDLFlBQVksQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsS0FBSyxNQUFNLENBQUMsU0FBUyxDQUFDLEVBQUUsQ0FBQyxDQUFDO1lBQ2pILElBQUksMEJBQTBCLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxZQUFZLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLEtBQUssTUFBTSxDQUFDLFNBQVMsQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUNyRyxNQUFNLElBQUEsOEJBQXNCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsTUFBTSxDQUFDLFlBQVksQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxZQUFZLEVBQUUsRUFBRSxHQUFHLEVBQUUsZ0NBQWdDLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQztZQUMzSSxNQUFNLElBQUEsd0JBQWdCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxZQUFZLEVBQUUsRUFBRSxHQUFHLEVBQUUsMEJBQTBCLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQztRQUMxSCxDQUFDO0lBQ0YsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBcEJELDBFQW9CQztBQUVELFNBQWdCLGtCQUFrQixDQUFDLFNBQWdDLEVBQUUsU0FBd0I7SUFDNUYsSUFBSSxTQUFTLElBQUksU0FBUyxLQUFLLFFBQVEsRUFBRSxDQUFDO1FBQ3pDLDBCQUEwQixDQUFDLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQztRQUN4QyxJQUFBLDZCQUFxQixFQUFDLFNBQVMsQ0FBQyxXQUFXLENBQUMsQ0FBQztRQUM3QyxJQUFBLG9DQUE0QixFQUFDLFNBQVMsQ0FBQyxrQkFBa0IsQ0FBQyxDQUFDO0lBQzVELENBQUM7QUFDRixDQUFDO0FBTkQsZ0RBTUM7QUFFRCxTQUFnQixzQkFBc0IsQ0FBQyxZQUFzQjtJQUM1RCxJQUFJLFlBQVksRUFBRSxDQUFDO1FBQ2xCLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQyxXQUFtQixFQUFFLEVBQUU7WUFDeEMsY0FBSyxDQUFDLFNBQVM7aUJBQ2IsVUFBVSxDQUFDO2dCQUNYLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsV0FBVztpQkFDZjthQUNELENBQUM7aUJBQ0QsSUFBSSxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUU7Z0JBQ25CLElBQUksU0FBUztvQkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxFQUFFLElBQUksRUFBRSxTQUFTLEVBQUUsQ0FBQyxDQUFDLENBQUM7O29CQUM1RSxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ3hELENBQUMsQ0FBQyxDQUFDO1FBQ0wsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWZELHdEQWVDO0FBRUQsU0FBZ0IsMEJBQTBCLENBQUMsVUFBbUM7SUFDN0UsSUFBSSxVQUFVLEVBQUUsQ0FBQztRQUNoQixVQUFVLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBd0IsRUFBRSxFQUFFO1lBQzNDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxTQUFTO3FCQUNiLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO2lCQUNELENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUU7b0JBQ25CLElBQUksU0FBUzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsU0FBUyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsU0FBUyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDN0UsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFqQkQsZ0VBaUJDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxLQUFzQyxFQUN0QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksU0FBUyxHQUFHLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxNQUFNLENBQUM7UUFDN0MsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUNkLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxTQUFTLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxTQUFTLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDcEUsQ0FBQztJQUNELE9BQU8sU0FBUyxDQUFDO0FBQ2xCLENBQUM7QUFaRCxrREFZQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FDNUMsS0FBMEMsRUFDMUMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3pDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENBQUM7SUFDNUIsSUFBSSxVQUFVLEdBQUcsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQztRQUNoRCxLQUFLLEVBQUUsS0FBSztLQUNaLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUNkLFVBQVUsQ0FBQyxHQUFHLENBQUMsQ0FBQyxTQUFTLEVBQUUsRUFBRTtZQUM1QixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsU0FBUyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsU0FBUyxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQ3BFLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztJQUNELE9BQU8sVUFBVSxDQUFDO0FBQ25CLENBQUM7QUFoQkQsMERBZ0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxLQUFzQyxFQUN0QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBRXZDLElBQUksU0FBUyxHQUFHLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxNQUFNLENBQUM7UUFDN0MsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO0tBQ2xCLENBQUMsQ0FBQztJQUVILElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUNkLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxTQUFTLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ3BELENBQUM7SUFFRCxTQUFTLENBQUMsV0FBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsVUFBa0IsRUFBRSxFQUFFO1FBQ3RELElBQUksUUFBUSxHQUFHLE1BQU0sSUFBQSw0QkFBb0IsRUFBQyxVQUFVLENBQUMsQ0FBQztRQUN0RCxJQUFJLFFBQVEsRUFBRSxDQUFDO1lBQ2QsSUFBSSxZQUFZLEdBQUcsUUFBUSxDQUFDLFlBQVksQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTtnQkFDckQsT0FBTyxDQUFDLEtBQUssU0FBUyxDQUFDLEVBQUUsQ0FBQztZQUMzQixDQUFDLENBQUMsQ0FBQztZQUNILE1BQU0sSUFBQSwwQkFBa0IsRUFDdkI7Z0JBQ0MsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxVQUFVO2lCQUNkO2dCQUNELElBQUksRUFBRTtvQkFDTCxZQUFZLEVBQUUsWUFBWTtpQkFDMUI7YUFDRCxFQUNELE9BQU8sQ0FDUCxDQUFDO1FBQ0gsQ0FBQztJQUNGLENBQUMsQ0FBQyxDQUFDO0lBRUgsU0FBUyxDQUFDLGtCQUFrQixDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsaUJBQWlCLEVBQUUsRUFBRTtRQUM1RCxJQUFJLGVBQWUsR0FBRyxNQUFNLElBQUEsNEJBQW9CLEVBQUMsaUJBQWlCLENBQUMsQ0FBQztRQUNwRSxJQUFJLGVBQWUsRUFBRSxDQUFDO1lBQ3JCLElBQUksWUFBWSxHQUFHLGVBQWUsQ0FBQyxZQUFZLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUU7Z0JBQzVELE9BQU8sQ0FBQyxLQUFLLFNBQVMsQ0FBQyxFQUFFLENBQUM7WUFDM0IsQ0FBQyxDQUFDLENBQUM7WUFDSCxNQUFNLElBQUEscUNBQTZCLEVBQ2xDO2dCQUNDLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsaUJBQWlCO2lCQUNyQjtnQkFDRCxJQUFJLEVBQUU7b0JBQ0wsWUFBWSxFQUFFLFlBQVk7aUJBQzFCO2FBQ0QsRUFDRCxPQUFPLENBQ1AsQ0FBQztRQUNILENBQUM7SUFDRixDQUFDLENBQUMsQ0FBQztJQUNILE9BQU8sU0FBUyxDQUFDO0FBQ2xCLENBQUM7QUF0REQsa0RBc0RDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUM1QyxLQUEwQyxFQUMxQyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksVUFBVSxHQUFHLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxRQUFRLENBQUM7UUFDaEQsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO0tBQ2xCLENBQUMsQ0FBQztJQUNILE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDekMsVUFBVSxDQUFDLEdBQUcsQ0FBQyxDQUFDLFNBQVMsRUFBRSxFQUFFO1FBQzVCLElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztZQUNkLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxTQUFTLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQ3BELENBQUM7UUFFRCxTQUFTLENBQUMsV0FBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsVUFBa0IsRUFBRSxFQUFFO1lBQ3RELElBQUksUUFBUSxHQUFHLE1BQU0sSUFBQSw0QkFBb0IsRUFBQyxVQUFVLENBQUMsQ0FBQztZQUN0RCxJQUFJLFFBQVEsRUFBRSxDQUFDO2dCQUNkLElBQUksWUFBWSxHQUFHLFFBQVEsQ0FBQyxZQUFZLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUU7b0JBQ3JELE9BQU8sQ0FBQyxLQUFLLFNBQVMsQ0FBQyxFQUFFLENBQUM7Z0JBQzNCLENBQUMsQ0FBQyxDQUFDO2dCQUNILE1BQU0sSUFBQSwwQkFBa0IsRUFDdkI7b0JBQ0MsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxVQUFVO3FCQUNkO29CQUNELElBQUksRUFBRTt3QkFDTCxZQUFZLEVBQUUsWUFBWTtxQkFDMUI7aUJBQ0QsRUFDRCxPQUFPLENBQ1AsQ0FBQztZQUNILENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztRQUVILFNBQVMsQ0FBQyxrQkFBa0IsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLGlCQUFpQixFQUFFLEVBQUU7WUFDNUQsSUFBSSxlQUFlLEdBQUcsTUFBTSxJQUFBLDRCQUFvQixFQUFDLGlCQUFpQixDQUFDLENBQUM7WUFDcEUsSUFBSSxlQUFlLEVBQUUsQ0FBQztnQkFDckIsSUFBSSxZQUFZLEdBQUcsZUFBZSxDQUFDLFlBQVksQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRTtvQkFDNUQsT0FBTyxDQUFDLEtBQUssU0FBUyxDQUFDLEVBQUUsQ0FBQztnQkFDM0IsQ0FBQyxDQUFDLENBQUM7Z0JBQ0gsTUFBTSxJQUFBLHFDQUE2QixFQUNsQztvQkFDQyxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLGlCQUFpQjtxQkFDckI7b0JBQ0QsSUFBSSxFQUFFO3dCQUNMLFlBQVksRUFBRSxZQUFZO3FCQUMxQjtpQkFDRCxFQUNELE9BQU8sQ0FDUCxDQUFDO1lBQ0gsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQyxDQUFDLENBQUM7SUFDSCxPQUFPLFVBQVUsQ0FBQztBQUNuQixDQUFDO0FBdkRELDBEQXVEQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FDdEMsS0FBMEMsRUFDMUMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDakQsQ0FBQztBQU5ELDhDQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFDLEVBQVUsRUFBRSxPQUFnQztJQUN2RixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksU0FBUyxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUNsRSxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7UUFDbkIsU0FBUyxHQUFHLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxVQUFVLENBQUM7WUFDN0MsS0FBSyxFQUFFO2dCQUNOLEVBQUUsRUFBRSxFQUFFO2FBQ047U0FDRCxDQUFDLENBQUM7UUFDSCxJQUFJLFNBQVMsRUFBRSxDQUFDO1lBQ2YsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsU0FBUyxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQzFELENBQUM7UUFDRCxPQUFPLFNBQVMsQ0FBQztJQUNsQixDQUFDO0lBQ0QsT0FBTyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUM7QUFDckIsQ0FBQztBQWZELHNEQWVDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHlCQUF5QixDQUFDLEdBQWEsRUFBRSxPQUFnQztJQUM5RixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksVUFBVSxHQUFRLEVBQUUsQ0FBQztJQUN6QixNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQ2hCLEdBQUcsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO1FBQ3BCLElBQUksU0FBUyxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUNsRSxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDbkIsTUFBTSxNQUFNLENBQUMsU0FBUztpQkFDcEIsVUFBVSxDQUFDO2dCQUNYLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsRUFBRTtpQkFDTjthQUNELENBQUM7aUJBQ0QsSUFBSSxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUU7Z0JBQ25CLElBQUksU0FBUyxFQUFFLENBQUM7b0JBQ2YsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsU0FBUyxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUMxRCxDQUFDO2dCQUNELFVBQVUsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUM7WUFDNUIsQ0FBQyxDQUFDLENBQUM7UUFDTCxDQUFDO2FBQU0sQ0FBQztZQUNQLFVBQVUsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDL0IsQ0FBQztJQUNGLENBQUMsQ0FBQyxDQUNGLENBQUM7SUFDRixPQUFPLFVBQVUsQ0FBQztBQUNuQixDQUFDO0FBekJELDhEQXlCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxzQkFBc0IsQ0FDM0MsS0FBeUMsRUFDekMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDaEQsQ0FBQztBQU5ELHdEQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDZCQUE2QixDQUNsRCxLQUFnRCxFQUNoRCxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE9BQU8sTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLGdCQUFnQixDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ3ZELENBQUM7QUFORCxzRUFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FDMUMsS0FBd0MsRUFDeEMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDL0MsQ0FBQztBQU5ELHNEQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxLQUFzQyxFQUN0QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksU0FBUyxHQUFHLE1BQU0sTUFBTSxDQUFDLFNBQVMsQ0FBQyxNQUFNLENBQUM7UUFDN0MsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7UUFDZCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsU0FBUyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsU0FBUyxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ3BFLENBQUM7SUFDRCxPQUFPLFNBQVMsQ0FBQztBQUNsQixDQUFDO0FBYkQsa0RBYUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQzVDLEtBQTBDLEVBQzFDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN6QyxJQUFJLFVBQVUsR0FBRyxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsUUFBUSxDQUFDO1FBQ2hELEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztLQUNsQixDQUFDLENBQUM7SUFFSCxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7UUFDZCxVQUFVLENBQUMsR0FBRyxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUU7WUFDNUIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFNBQVMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUNwRSxDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7SUFDRCxPQUFPLFVBQVUsQ0FBQztBQUNuQixDQUFDO0FBaEJELDBEQWdCQyJ9