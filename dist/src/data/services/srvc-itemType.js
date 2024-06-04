"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcItemTypeUpdateMany = exports.srvcItemTypeUpdate = exports.srvcItemTypeReadMany = exports.srvcItemTypeReadFirstorThrow = exports.srvcItemTypeReadFirst = exports.srvcItemTypeReadManyById = exports.srvcItemTypeReadById = exports.srvcItemTypeRead = exports.srvcItemTypeDeleteMany = exports.srvcItemTypeDelete = exports.srvcItemTypeCreateMany = exports.srvcItemTypeCreate = exports.srvcItemTypeCacheByObject = exports.srvcItemTypeCacheById = exports.srvcItemTypeCache = exports.srvcItemTypeUpdateVendor = exports.srvcItemTypeUpdateOrganization = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
//itemType will have accurate data of
//Parameter: false
//CommunicationPolicy: true
//Item: true
let include = {
    Parameters: {
        select: {
            id: true,
            name: true,
            type: true,
            value: true,
            vendorId: true,
        },
    },
    CommunicationPolicies: {
        select: {
            id: true,
            name: true,
            protocol: true,
            centric: true,
            organizationId: true,
            vendorId: true,
            itemTypeId: true,
        },
    },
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
    },
};
async function srvcItemTypeUpdateOrganization(organization) {
    try {
        if (!organization)
            throw new errorHandler_1.ServerError("Invalid Organization, Could not update Organization");
        let itemTypes = await srvcItemTypeReadMany({ where: { organizationId: organization.id }, select: { id: true } });
        let itemTypeIds = itemTypes.map((e) => e.id);
        let updatedOrganization = await (0, index_1.srvcOrganizationUpdate)({ where: { id: organization.id }, data: { ItemTypeIds: { set: itemTypeIds } } });
        return updatedOrganization;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcItemTypeUpdateOrganization = srvcItemTypeUpdateOrganization;
async function srvcItemTypeUpdateVendor(vendor) {
    try {
        if (!vendor)
            throw new errorHandler_1.ServerError("Invalid Organization, Could not update Organization");
        let itemTypes = await srvcItemTypeReadMany({ where: { vendorId: vendor.id }, select: { id: true } });
        let itemTypeIds = itemTypes.map((e) => e.id);
        let updatedVendor = await (0, index_1.srvcVendorUpdate)({ where: { id: vendor.id }, data: { ItemTypeIds: { set: itemTypeIds } } });
        return updatedVendor;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcItemTypeUpdateVendor = srvcItemTypeUpdateVendor;
function srvcItemTypeCache(data, operation) {
    if (data && operation === "CREATE") {
        srvcItemTypeCacheByObject([data.itemType]);
        (0, index_1.srvcParameterCacheByObject)(data.itemType.Parameters);
        (0, index_1.srvcCommunicationPolicyCacheByObject)(data.itemType.CommunicationPolicies);
        (0, index_1.srvcItemCacheByObject)(data.itemType.Items);
        (0, index_1.srvcOrganizationCacheByObject)([data.organization]);
        (0, index_1.srvcVendorCacheByObject)([data.vendor]);
    }
    if (data && operation === "CREATE_MANY") {
        srvcItemTypeCacheByObject([data.itemType]);
        (0, index_1.srvcParameterCacheByObject)(data.itemType.Parameters);
        (0, index_1.srvcCommunicationPolicyCacheByObject)(data.itemType.CommunicationPolicies);
        (0, index_1.srvcItemCacheByObject)(data.itemType.Items);
    }
}
exports.srvcItemTypeCache = srvcItemTypeCache;
function srvcItemTypeCacheById(itemTypeIds) {
    if (itemTypeIds) {
        itemTypeIds.map((itemTypeId) => {
            prisma_1.mongo.itemType
                .findUnique({
                where: {
                    id: itemTypeId,
                },
                include: include,
            })
                .then((itemType) => {
                if (itemType)
                    (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemType_" + itemTypeId, data: itemType }]);
                else
                    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "itemType_" + itemTypeId }]);
            });
        });
    }
}
exports.srvcItemTypeCacheById = srvcItemTypeCacheById;
function srvcItemTypeCacheByObject(itemTypes) {
    if (itemTypes) {
        itemTypes.map((e) => {
            if (e?.id) {
                prisma_1.mongo.itemType
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((itemType) => {
                    if (itemType)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemType_" + e.id, data: itemType }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "itemType_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcItemTypeCacheByObject = srvcItemTypeCacheByObject;
/**
 * Creates an itemType and an associated account in a database.
 *
 * @param {mongoPrisma.ItemTypeCreateArgs} query - An object containing itemType and account data.
 * @returns {Promise<srvcItemTypeCreateType>} - A Promise that resolves to the created itemType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcItemTypeCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemType = await client.itemType.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemType_" + itemType.id, data: itemType }]);
        (0, index_1.srvcParameterCacheByObject)(itemType.Parameters);
    }
    return itemType;
}
exports.srvcItemTypeCreate = srvcItemTypeCreate;
/**
 * Creates an itemType and an associated account in a database.
 *
 * @param {mongoPrisma.ItemTypeCreateManyArgs} query - An object containing itemType and account data.
 * @returns {Promise<srvcItemTypeCreateManyType>} - A Promise that resolves to the created itemType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcItemTypeCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.itemType.createMany(query);
    let where = query.data;
    let itemTypes = await client.itemType.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        itemTypes.map((itemType) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemType_" + itemType.id, data: itemType }]);
            (0, index_1.srvcParameterCacheByObject)(itemType.Parameters);
        });
    }
    return itemTypes;
}
exports.srvcItemTypeCreateMany = srvcItemTypeCreateMany;
/**
 * Deletes an itemType, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemTypeDeleteArgs} query - An object containing information related to the itemType to be deleted.
 * @returns {Promise<srvcItemTypeDeleteType>} - A Promise that resolves to the deleted itemType if successful.
 * @throws {Error} - If the itemType or associated entities are not found or the operation is not valid.
 */
async function srvcItemTypeDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemType = await client.itemType.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "itemType_" + itemType.id }]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)(itemType.CommunicationPolicies);
    }
    itemType.parameterIds.map(async (parameterId) => {
        let parameter = await (0, index_1.srvcParameterReadById)(parameterId);
        if (parameter) {
            let itemTypeIds = parameter.itemTypeIds.filter((e) => {
                return e !== itemType.id;
            });
            await (0, index_1.srvcParameterUpdate)({
                where: {
                    id: parameterId,
                },
                data: {
                    itemTypeIds: itemTypeIds,
                },
            });
        }
    });
    return itemType;
}
exports.srvcItemTypeDelete = srvcItemTypeDelete;
/**
 * Deletes an itemType, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemTypeDeleteManyArgs} query - An object containing information related to the itemType to be deleted.
 * @returns {Promise<srvcItemTypeDeleteManyType>} - A Promise that resolves to the deleted itemType if successful.
 * @throws {Error} - If the itemType or associated entities are not found or the operation is not valid.
 */
async function srvcItemTypeDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemTypes = await client.itemType.findMany({
        where: query.where,
        include: include,
    });
    await client.itemType.deleteMany(query);
    itemTypes.map((itemType) => {
        if (!mongoTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "itemType_" + itemType.id }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)(itemType.CommunicationPolicies);
        }
        itemType.parameterIds.map(async (parameterId) => {
            let parameter = await (0, index_1.srvcParameterReadById)(parameterId);
            if (parameter) {
                let itemTypeIds = parameter.itemTypeIds.filter((e) => {
                    return e !== itemType.id;
                });
                await (0, index_1.srvcParameterUpdate)({
                    where: {
                        id: parameterId,
                    },
                    data: {
                        itemTypeIds: itemTypeIds,
                    },
                }, mongoTx);
            }
        });
    });
    return itemTypes;
}
exports.srvcItemTypeDeleteMany = srvcItemTypeDeleteMany;
/**
 * Finds and retrieves an itemType from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemTypeFindUniqueArgs} query - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemTypeRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemType.findUnique(query);
}
exports.srvcItemTypeRead = srvcItemTypeRead;
/**
 * Finds and retrieves an itemType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadByIdType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemTypeReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let itemType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "itemType_" + id }]);
        if (!itemType[0]) {
            itemType = await client.itemType.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (itemType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemType_" + id, data: itemType }]);
            }
            return itemType;
        }
        else {
            if (itemType[0]?.parameterIds) {
                itemType[0].Parameters = await (0, index_1.srvcParameterReadManyById)(itemType[0]?.parameterIds);
            }
            return itemType[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcItemTypeReadById = srvcItemTypeReadById;
/**
 * Finds and retrieves itemTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadManyByIdType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemTypeReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let itemTypes = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let itemType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "itemType_" + id }]);
                if (!itemType[0]) {
                    itemType = await client.itemType.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (itemType) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemType_" + id, data: itemType }]);
                    }
                    itemTypes.push(itemType);
                }
                else {
                    if (itemType[0]?.parameterIds) {
                        itemType[0].Parameters = await (0, index_1.srvcParameterReadManyById)(itemType[0]?.parameterIds);
                    }
                    itemTypes.push(itemType[0]);
                }
            }
            else {
                itemTypes.push(null);
            }
        }));
        return itemTypes;
    }
    else {
        return [null];
    }
}
exports.srvcItemTypeReadManyById = srvcItemTypeReadManyById;
/**
 * Finds and retrieves first itemType from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemTypeFindFirstArgs} query - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadFirstType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemTypeReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemType.findFirst(query);
}
exports.srvcItemTypeReadFirst = srvcItemTypeReadFirst;
/**
 * Finds and retrieves first itemType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ItemTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadFirstorThrowType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemTypeReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemType.findFirstOrThrow(query);
}
exports.srvcItemTypeReadFirstorThrow = srvcItemTypeReadFirstorThrow;
/**
 * Finds and retrieves itemTypes from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemTypeFindManyArgs} query - An object containing search criteria and options for itemType retrieval.
 * @returns {Promise<srvcItemTypeReadManyType>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemTypeReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemType.findMany(query);
}
exports.srvcItemTypeReadMany = srvcItemTypeReadMany;
/**
 * Updates a itemType in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemTypeUpdateArgs} query - An object containing information for updating the itemType.
 * @returns {Promise<srvcItemTypeUpdateType>} - A Promise that resolves to the updated itemType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcItemTypeUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemType = await client.itemType.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemType_" + itemType.id, data: itemType }]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)(itemType.CommunicationPolicies);
        (0, index_1.srvcParameterCacheByObject)(itemType.Parameters);
    }
    return itemType;
}
exports.srvcItemTypeUpdate = srvcItemTypeUpdate;
/**
 * Updates itemTypes in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemTypeUpdateManyArgs} query - An object containing information for updating the itemType.
 * @returns {Promise<srvcItemTypeUpdateManyType>} - A Promise that resolves to the updated itemType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcItemTypeUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.itemType.updateMany(query);
    let itemTypes = await client.itemType.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        itemTypes.map((itemType) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemType_" + itemType.id, data: itemType }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)(itemType.CommunicationPolicies);
            (0, index_1.srvcParameterCacheByObject)(itemType.Parameters);
        });
    }
    return itemTypes;
}
exports.srvcItemTypeUpdateMany = srvcItemTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtVHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaXRlbVR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBa0JpQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBQ2xDLHVFQUFtRTtBQXNDbkUscUNBQXFDO0FBQ3JDLGtCQUFrQjtBQUNsQiwyQkFBMkI7QUFDM0IsWUFBWTtBQUVaLElBQUksT0FBTyxHQUFHO0lBQ2IsVUFBVSxFQUFFO1FBQ1gsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLElBQUksRUFBRSxJQUFJO1lBQ1YsS0FBSyxFQUFFLElBQUk7WUFDWCxRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0Q7SUFDRCxxQkFBcUIsRUFBRTtRQUN0QixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsUUFBUSxFQUFFLElBQUk7WUFDZCxPQUFPLEVBQUUsSUFBSTtZQUNiLGNBQWMsRUFBRSxJQUFJO1lBQ3BCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsVUFBVSxFQUFFLElBQUk7U0FDaEI7S0FDRDtJQUNELEtBQUssRUFBRTtRQUNOLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixxQkFBcUIsRUFBRSxJQUFJO1lBQzNCLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsUUFBUSxFQUFFLElBQUk7WUFDZCxjQUFjLEVBQUUsSUFBSTtZQUNwQixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0Q7Q0FDRCxDQUFDO0FBRUssS0FBSyxVQUFVLDhCQUE4QixDQUNuRCxZQUFnSDtJQUVoSCxJQUFJLENBQUM7UUFDSixJQUFJLENBQUMsWUFBWTtZQUFFLE1BQU0sSUFBSSwwQkFBVyxDQUFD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