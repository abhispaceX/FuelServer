"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcItemTypeUpdateMany = exports.srvcItemTypeUpdate = exports.srvcItemTypeReadMany = exports.srvcItemTypeReadFirstorThrow = exports.srvcItemTypeReadFirst = exports.srvcItemTypeReadManyById = exports.srvcItemTypeReadById = exports.srvcItemTypeRead = exports.srvcItemTypeDeleteMany = exports.srvcItemTypeDelete = exports.srvcItemTypeCreateMany = exports.srvcItemTypeCreate = exports.srvcItemTypeCacheByObject = exports.srvcItemTypeCacheById = exports.srvcItemTypeCache = exports.srvcItemTypeUpdateOrganization = void 0;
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
async function srvcItemTypeUpdateOrganization(params) {
    try {
        if (!params.organization || !params.vendor || !params.itemType)
            throw new Error("Invalid Field Variables, could not update Organization");
        if (params.type === "CREATE") {
            await (0, index_1.srvcOrganizationUpdate)({ where: { id: params.organization.id }, data: { ItemTypeIds: { push: params.itemType.id } } });
            await (0, index_1.srvcVendorUpdate)({ where: { id: params.vendor.id }, data: { ItemTypeIds: { push: params.itemType.id } } });
        }
        else {
            let updatedOrganizationParameterList = params.organization.ItemTypeIds.filter((e) => e !== params.itemType.id);
            let updatedVendorParameterList = params.vendor.ItemTypeIds.filter((e) => e !== params.itemType.id);
            await (0, index_1.srvcOrganizationUpdate)({ where: { id: params.organization.id }, data: { ItemTypeIds: { set: updatedOrganizationParameterList } } });
            await (0, index_1.srvcVendorUpdate)({ where: { id: params.vendor.id }, data: { ItemTypeIds: { set: updatedVendorParameterList } } });
        }
    }
    catch (err) {
        throw err;
    }
}
exports.srvcItemTypeUpdateOrganization = srvcItemTypeUpdateOrganization;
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
    itemType[0].Parameters = await (0, index_1.srvcParameterReadManyById)(itemType[0].parameterIds);
    return itemType[0];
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemTypes = [];
    await Promise.all(ids.map(async (id) => {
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
            itemType[0].Parameters = await (0, index_1.srvcParameterReadManyById)(itemType[0].parameterIds);
            itemTypes.push(itemType[0]);
        }
    }));
    return itemTypes;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtVHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaXRlbVR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBZ0JpQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBdUJsQyxxQ0FBcUM7QUFDckMsa0JBQWtCO0FBQ2xCLDJCQUEyQjtBQUMzQixZQUFZO0FBRVosSUFBSSxPQUFPLEdBQUc7SUFDYixVQUFVLEVBQUUsSUFBSTtJQUNoQixxQkFBcUIsRUFBRSxJQUFJO0lBQzNCLEtBQUssRUFBRSxJQUFJO0NBQ1gsQ0FBQztBQUVLLEtBQUssVUFBVSw4QkFBOEIsQ0FBQyxNQUtwRDtJQUNBLElBQUksQ0FBQztRQUNKLElBQUksQ0FBQyxNQUFNLENBQUMsWUFBWSxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sSUFBSSxDQUFDLE1BQU0sQ0FBQyxRQUFRO1lBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyx3REFBd0QsQ0FBQyxDQUFDO1FBQzFJLElBQUksTUFBTSxDQUFDLElBQUksS0FBSyxRQUFRLEVBQUUsQ0FBQztZQUM5QixNQUFNLElBQUEsOEJBQXNCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsTUFBTSxDQUFDLFlBQVksQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxXQUFXLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxDQUFDLFFBQVEsQ0FBQyxFQUFFLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQztZQUM3SCxNQUFNLElBQUEsd0JBQWdCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxXQUFXLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxDQUFDLFFBQVEsQ0FBQyxFQUFFLEVBQUUsRUFBRSxFQUFFLENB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