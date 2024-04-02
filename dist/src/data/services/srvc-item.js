"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcItemUpdateMany = exports.srvcItemUpdate = exports.srvcItemReadMany = exports.srvcItemReadFirstorThrow = exports.srvcItemReadFirst = exports.srvcItemReadManyById = exports.srvcItemReadById = exports.srvcItemRead = exports.srvcItemDeleteMany = exports.srvcItemDelete = exports.srvcItemCreateMany = exports.srvcItemCreate = exports.srvcItemCacheByObject = exports.srvcItemCache = exports.srvcItemUpdateVendor = exports.srvcItemUpdateOrganization = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//item will have accurate data of
// CommunicationPolicy: false
// Dashboard:
// ItemConfiguration: true
// ItemType: false
// Devices: true
//removed Devices
let include = {
    CommunicationPolicy: true, //{cud}
    Dashboards: true, //{}
    ItemConfiguration: true, //{ud}
    ItemType: true, //{cud}
    Devices: true, //{d}
};
async function srvcItemUpdateOrganization(organization) {
    try {
        if (!organization)
            throw new Error("Invalid Organization, Could not update Organization");
        let items = await srvcItemReadMany({ where: { organizationId: organization.id }, select: { id: true } });
        let itemIds = items.map((e) => e.id);
        let updatedOrganization = await (0, index_1.srvcOrganizationUpdate)({ where: { id: organization.id }, data: { ItemIds: { set: itemIds } } });
        return updatedOrganization;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcItemUpdateOrganization = srvcItemUpdateOrganization;
async function srvcItemUpdateVendor(vendorId) {
    try {
        let vendor = await (0, index_1.srvcVendorReadById)(vendorId);
        if (!vendor)
            throw new Error("Invalid VendorId, Could not update Vendor");
        let items = await prisma_1.mongo.item.findMany({ where: { vendorId: vendorId } });
        let itemIds = items.map((e) => e.id);
        let updatedVendor = await (0, index_1.srvcVendorUpdate)({ where: { id: vendor.id }, data: { ItemIds: { set: itemIds } } });
        return updatedVendor;
    }
    catch (err) {
        throw err;
    }
}
exports.srvcItemUpdateVendor = srvcItemUpdateVendor;
function srvcItemCache(data, operation) {
    if (data && operation === "CREATE") {
        srvcItemCacheByObject([data.item]);
        (0, index_1.srvcItemConfigurationCacheByObject)([data.itemConfiguration]);
        (0, index_1.srvcItemTypeCacheByObject)([data.item.ItemType]);
        (0, index_1.srvcDeviceCacheByObject)(data.item.Devices);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([data.item.CommunicationPolicy]);
        if (data.itemParamConfigurations) {
            (0, index_1.srvcItemConfigParameterCacheByObject)(data.itemParamConfigurations);
            data.itemParamConfigurations.map((itemParamConfiguration) => {
                (0, index_1.srvcParameterCacheByObject)([itemParamConfiguration.Parameter]);
            });
        }
    }
    if (data && operation === "CREATE_MANY") {
        srvcItemCacheByObject([data.item]);
        (0, index_1.srvcItemConfigurationCacheByObject)([data.item.ItemConfiguration]);
        (0, index_1.srvcItemTypeCacheByObject)([data.item.ItemType]);
        (0, index_1.srvcDeviceCacheByObject)(data.item.Devices);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([data.item.CommunicationPolicy]);
    }
    if (data && (operation === "UPDATE" || operation === "UPDATE_MANY")) {
        srvcItemCacheByObject([data.item]);
        (0, index_1.srvcItemConfigurationCacheByObject)([data.newItemConfig]);
        (0, index_1.srvcItemConfigurationCacheByObject)([data.itemConfiguration]);
        (0, index_1.srvcItemConfigParameterCacheByObject)(data.itemConfiguration.ItemConfigParameters);
        (0, index_1.srvcItemConfigParameterCacheByObject)(data.newItemConfig?.ItemConfigParameters);
        (0, index_1.srvcItemTypeCacheByObject)([data.item.ItemType]);
        (0, index_1.srvcDeviceCacheByObject)(data.item.Devices);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([data.item.CommunicationPolicy]);
        (0, index_1.srvcComponentCacheByObject)(data.components);
        if (data.components) {
            data.components.map((component) => {
                (0, index_1.srvcTransactionCacheByObject)(component.Transactions);
            });
        }
        if (data.itemConfiguration.ItemConfigParameters) {
            data.itemConfiguration.ItemConfigParameters.map((itemParamConfiguration) => {
                (0, index_1.srvcParameterCacheById)([itemParamConfiguration.parameterId]);
            });
        }
    }
}
exports.srvcItemCache = srvcItemCache;
function srvcItemCacheByObject(items) {
    if (items) {
        items.map((e) => {
            if (e?.id) {
                prisma_1.mongo.item
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((item) => {
                    if (item)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: item }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcItemCacheByObject = srvcItemCacheByObject;
/**
 * Creates an item and an associated account in a database.
 *
 * @param {mongoPrisma.ItemCreateArgs} query - An object containing item and account data.
 * @returns {Promise<srvcItemCreateType>} - A Promise that resolves to the created item.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcItemCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let item = await client.item.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: item.id, data: item }]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([item.CommunicationPolicy]);
        (0, index_1.srvcItemTypeCacheByObject)([item.ItemType]);
    }
    return item;
}
exports.srvcItemCreate = srvcItemCreate;
/**
 * Creates an item and an associated account in a database.
 *
 * @param {mongoPrisma.ItemCreateManyArgs} query - An object containing item and account data.
 * @returns {Promise<srvcItemCreateManyType>} - A Promise that resolves to the created item.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcItemCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.item.createMany(query);
    let where = query.data;
    let items = await client.item.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        items.map((item) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: item.id, data: item }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([item.CommunicationPolicy]);
            (0, index_1.srvcItemTypeCacheByObject)([item.ItemType]);
        });
    }
    return items;
}
exports.srvcItemCreateMany = srvcItemCreateMany;
/**
 * Deletes an item, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemDeleteArgs} query - An object containing information related to the item to be deleted.
 * @returns {Promise<srvcItemDeleteType>} - A Promise that resolves to the deleted item if successful.
 * @throws {Error} - If the item or associated entities are not found or the operation is not valid.
 */
async function srvcItemDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let item = await client.item.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: item.id }]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([item.CommunicationPolicy]);
        (0, index_1.srvcItemTypeCacheByObject)([item.ItemType]);
        (0, index_1.srvcItemConfigurationCacheByObject)([item.ItemConfiguration]);
    }
    return item;
}
exports.srvcItemDelete = srvcItemDelete;
/**
 * Deletes an item, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemDeleteManyArgs} query - An object containing information related to the item to be deleted.
 * @returns {Promise<srvcItemDeleteManyType>} - A Promise that resolves to the deleted item if successful.
 * @throws {Error} - If the item or associated entities are not found or the operation is not valid.
 */
async function srvcItemDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let items = await client.item.findMany({
        where: query.where,
        include: include,
    });
    await client.item.deleteMany(query);
    if (!mongoTx) {
        items.map((item) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: item.id }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([item.CommunicationPolicy]);
            (0, index_1.srvcItemTypeCacheByObject)([item.ItemType]);
            (0, index_1.srvcItemConfigurationCacheByObject)([item.ItemConfiguration]);
        });
    }
    return items;
}
exports.srvcItemDeleteMany = srvcItemDeleteMany;
/**
 * Finds and retrieves an item from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemFindUniqueArgs} query - An object containing search criteria and options for item retrieval.
 * @returns {Promise<srvcItemReadType>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.item.findUnique(query);
}
exports.srvcItemRead = srvcItemRead;
/**
 * Finds and retrieves an item from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for item retrieval.
 * @returns {Promise<srvcItemReadByIdType>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let item = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!item[0]) {
            item = await client.item.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (item) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: item }]);
            }
            return item;
        }
        else {
            if (item[0]?.communicationPolicyId) {
                item[0].CommunicationPolicy = await (0, index_1.srvcCommunicationPolicyReadById)(item[0]?.communicationPolicyId);
                delete item[0].CommunicationPolicy.Messages;
                delete item[0].CommunicationPolicy.ConnectionPolicies;
                delete item[0].CommunicationPolicy.Items;
                delete item[0].CommunicationPolicy.ItemType;
            }
            if (item[0]?.itemTypeId) {
                item[0].ItemType = await (0, index_1.srvcItemTypeReadById)(item[0]?.itemTypeId);
                delete item[0].ItemType.Parameters;
                delete item[0].ItemType.Items;
                delete item[0].ItemType.CommunicationPolicies;
            }
            return item[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcItemReadById = srvcItemReadById;
/**
 * Finds and retrieves items from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for item retrieval.
 * @returns {Promise<srvcItemReadManyByIdType>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let items = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let item = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!item[0]) {
                    item = await client.item.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (item) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: item }]);
                    }
                    items.push(item);
                }
                else {
                    if (item[0]?.communicationPolicyId) {
                        item[0].CommunicationPolicy = await (0, index_1.srvcCommunicationPolicyReadById)(item[0]?.communicationPolicyId);
                        if (item[0].CommunicationPolicy) {
                            delete item[0].CommunicationPolicy.Messages;
                            delete item[0].CommunicationPolicy.ConnectionPolicies;
                            delete item[0].CommunicationPolicy.Items;
                            delete item[0].CommunicationPolicy.ItemType;
                        }
                    }
                    if (item[0]?.itemTypeId) {
                        item[0].ItemType = await (0, index_1.srvcItemTypeReadById)(item[0]?.itemTypeId);
                        if (item[0].ItemType) {
                            delete item[0].ItemType.Parameters;
                            delete item[0].ItemType.Items;
                            delete item[0].ItemType.CommunicationPolicies;
                        }
                    }
                    items.push(item[0]);
                }
            }
            else {
                items.push(null);
            }
        }));
        return items;
    }
    else {
        return [null];
    }
}
exports.srvcItemReadManyById = srvcItemReadManyById;
/**
 * Finds and retrieves first item from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemFindFirstArgs} query - An object containing search criteria and options for item retrieval.
 * @returns {Promise<srvcItemReadFirstType>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.item.findFirst(query);
}
exports.srvcItemReadFirst = srvcItemReadFirst;
/**
 * Finds and retrieves first item from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ItemFindFirstOrThrowArgs} query - An object containing search criteria and options for item retrieval.
 * @returns {Promise<srvcItemReadFirstorThrowType>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.item.findFirstOrThrow(query);
}
exports.srvcItemReadFirstorThrow = srvcItemReadFirstorThrow;
/**
 * Finds and retrieves items from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemFindManyArgs} query - An object containing search criteria and options for item retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.item.findMany(query);
}
exports.srvcItemReadMany = srvcItemReadMany;
/**
 * Updates a item in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemUpdateArgs} query - An object containing information for updating the item.
 * @returns {Promise<srvcItemUpdateType>} - A Promise that resolves to the updated item if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcItemUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let item = await client.item.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: item.id, data: item }]);
        (0, index_1.srvcItemConfigurationCacheByObject)([item.ItemConfiguration]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([item.CommunicationPolicy]);
        (0, index_1.srvcItemTypeCacheByObject)([item.ItemType]);
    }
    return item;
}
exports.srvcItemUpdate = srvcItemUpdate;
/**
 * Updates items in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemUpdateManyArgs} query - An object containing information for updating the item.
 * @returns {Promise<srvcItemUpdateManyType>} - A Promise that resolves to the updated item if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcItemUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.item.updateMany(query);
    let items = await client.item.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        items.map(async (item) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: item.id, data: item }]);
            (0, index_1.srvcItemConfigurationCacheByObject)([item.ItemConfiguration]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([item.CommunicationPolicy]);
            (0, index_1.srvcItemTypeCacheByObject)([item.ItemType]);
        });
    }
    return items;
}
exports.srvcItemUpdateMany = srvcItemUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1pdGVtLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLG1DQXNCaUI7QUFFakIsa0RBQXNEO0FBQ3RELHNDQUFrQztBQWlDbEMsaUNBQWlDO0FBQ2pDLDZCQUE2QjtBQUM3QixhQUFhO0FBQ2IsMEJBQTBCO0FBQzFCLGtCQUFrQjtBQUNsQixnQkFBZ0I7QUFFaEIsaUJBQWlCO0FBQ2pCLElBQUksT0FBTyxHQUFHO0lBQ2IsbUJBQW1CLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDbEMsVUFBVSxFQUFFLElBQUksRUFBRSxJQUFJO0lBQ3RCLGlCQUFpQixFQUFFLElBQUksRUFBRSxNQUFNO0lBQy9CLFFBQVEsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUN2QixPQUFPLEVBQUUsSUFBSSxFQUFFLEtBQUs7Q0FDcEIsQ0FBQztBQUVLLEtBQUssVUFBVSwwQkFBMEIsQ0FDL0MsWUFBZ0g7SUFFaEgsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLFlBQVk7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHFEQUFxRCxDQUFDLENBQUM7UUFDMUYsSUFBSSxLQUFLLEdBQUcsTUFBTSxnQkFBZ0IsQ0FBQyxFQUFFLEtBQUssRUFBRSxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsRUFBRSxFQUFFLEVBQUUsTUFBTSxFQUFFLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLENBQUMsQ0FBQztRQUN6RyxJQUFJLE9BQU8sR0FBRyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDckMsSUFBSSxtQkFBbUIsR0FBRyxNQUFNLElBQUEsOEJBQXNCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsWUFBWSxDQUFDLEVBQUUsRUFBRSxFQUFFLElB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