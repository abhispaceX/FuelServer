"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcItemTypeUpdateMany = exports.srvcItemTypeUpdate = exports.srvcItemTypeReadMany = exports.srvcItemTypeReadFirstorThrow = exports.srvcItemTypeReadFirst = exports.srvcItemTypeReadManyById = exports.srvcItemTypeReadById = exports.srvcItemTypeRead = exports.srvcItemTypeDeleteMany = exports.srvcItemTypeDelete = exports.srvcItemTypeCreateMany = exports.srvcItemTypeCreate = exports.srvcItemTypeCacheByObject = exports.srvcItemTypeCacheById = exports.srvcItemTypeCache = exports.srvcItemTypeUpdateVendor = exports.srvcItemTypeUpdateOrganization = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//itemType will have accurate data of
//Parameter: false
//CommunicationPolicy: true
//Item: true
let include = {
    Parameters: true,
    CommunicationPolicies: true,
    Items: true,
};
async function srvcItemTypeUpdateOrganization(organization) {
    try {
        if (!organization)
            throw new Error("Invalid Organization, Could not update Organization");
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
            throw new Error("Invalid Organization, Could not update Organization");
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
                    (0, mw_cache_1.handleCacheData)("Write", [{ key: itemTypeId, data: itemType }]);
                else
                    (0, mw_cache_1.handleCacheData)("Delete", [{ key: itemTypeId }]);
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: itemType }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: itemType.id, data: itemType }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: itemType.id, data: itemType }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: itemType.id }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: itemType.id }]);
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
        let itemType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!itemType[0]) {
            itemType = await client.itemType.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (itemType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: itemType }]);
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
                let itemType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!itemType[0]) {
                    itemType = await client.itemType.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (itemType) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: itemType }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: itemType.id, data: itemType }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: itemType.id, data: itemType }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)(itemType.CommunicationPolicies);
            (0, index_1.srvcParameterCacheByObject)(itemType.Parameters);
        });
    }
    return itemTypes;
}
exports.srvcItemTypeUpdateMany = srvcItemTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtVHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaXRlbVR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBbUJpQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBdUJsQyxxQ0FBcUM7QUFDckMsa0JBQWtCO0FBQ2xCLDJCQUEyQjtBQUMzQixZQUFZO0FBRVosSUFBSSxPQUFPLEdBQUc7SUFDYixVQUFVLEVBQUUsSUFBSTtJQUNoQixxQkFBcUIsRUFBRSxJQUFJO0lBQzNCLEtBQUssRUFBRSxJQUFJO0NBQ1gsQ0FBQztBQUVLLEtBQUssVUFBVSw4QkFBOEIsQ0FDbkQsWUFBZ0g7SUFFaEgsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLFlBQVk7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHFEQUFxRCxDQUFDLENBQUM7UUFDMUYsSUFBSSxTQUFTLEdBQUcsTUFBTSxvQkFBb0IsQ0FBQyxFQUFFLEtBQUssRUFBRSxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsRUFBRSxFQUFFLEVBQUUsTUFBTSxFQUFFLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLENBQUMsQ0FBQztRQUNqSCxJQUFJLFdBQVcsR0FBRyxTQUFTLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDN0MsSUFBSSxtQkFBbUIsR0FBRyxNQUFNLElBQUEsOEJBQXNCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsWUFBWSxDQUFDLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLFdBQVcsRUFBRSxFQUFFLEdBQUcsRUFBRSxXQUFXLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQztRQUN4SSxPQUFPLG1CQUFtQixDQUFDO0lBQzVCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFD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