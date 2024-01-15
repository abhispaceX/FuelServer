"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcItemUpdateMany = exports.srvcItemUpdate = exports.srvcItemReadMany = exports.srvcItemReadFirstorThrow = exports.srvcItemReadFirst = exports.srvcItemReadManyById = exports.srvcItemReadById = exports.srvcItemRead = exports.srvcItemDeleteMany = exports.srvcItemDelete = exports.srvcItemCreateMany = exports.srvcItemCreate = exports.srvcItemCacheByObject = exports.srvcItemCache = void 0;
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
        (0, index_1.srvcItemConfigParameterCacheByObject)(data.newItemConfig.ItemConfigParameters);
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
    if (mongoTx) {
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
    if (mongoTx) {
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
    if (mongoTx) {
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
    item[0].CommunicationPolicy = await (0, index_1.srvcCommunicationPolicyReadById)(item[0].communicationPolicyId);
    delete item[0].CommunicationPolicy.Messages;
    delete item[0].CommunicationPolicy.ConnectionPolicies;
    delete item[0].CommunicationPolicy.Items;
    delete item[0].CommunicationPolicy.ItemType;
    item[0].ItemType = await (0, index_1.srvcItemTypeReadById)(item[0].itemTypeId);
    delete item[0].ItemType.Parameters;
    delete item[0].ItemType.Items;
    delete item[0].ItemType.CommunicationPolicies;
    return item[0];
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let items = [];
    await Promise.all(ids.map(async (id) => {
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
            item[0].CommunicationPolicy = await (0, index_1.srvcCommunicationPolicyReadById)(item[0].communicationPolicyId);
            delete item[0].CommunicationPolicy.Messages;
            delete item[0].CommunicationPolicy.ConnectionPolicies;
            delete item[0].CommunicationPolicy.Items;
            delete item[0].CommunicationPolicy.ItemType;
            item[0].ItemType = await (0, index_1.srvcItemTypeReadById)(item[0].itemTypeId);
            delete item[0].ItemType.Parameters;
            delete item[0].ItemType.Items;
            delete item[0].ItemType.CommunicationPolicies;
            items.push(item[0]);
        }
    }));
    return items;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1pdGVtLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLG1DQWVpQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBbUNsQyxpQ0FBaUM7QUFDakMsNkJBQTZCO0FBQzdCLGFBQWE7QUFDYiwwQkFBMEI7QUFDMUIsa0JBQWtCO0FBQ2xCLGdCQUFnQjtBQUVoQixpQkFBaUI7QUFDakIsSUFBSSxPQUFPLEdBQUc7SUFDYixtQkFBbUIsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUNsQyxVQUFVLEVBQUUsSUFBSSxFQUFFLElBQUk7SUFDdEIsaUJBQWlCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDL0IsUUFBUSxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ3ZCLE9BQU8sRUFBRSxJQUFJLEVBQUUsS0FBSztDQUNwQixDQUFDO0FBRUYsU0FBZ0IsYUFBYSxDQUFDLElBQVMsRUFBRSxTQUF3QjtJQUNoRSxJQUFJLElBQUksSUFBSSxTQUFTLEtBQUssUUFBUSxFQUFFLENBQUM7UUFDcEMscUJBQXFCLENBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztRQUNuQyxJQUFBLDBDQUFrQyxFQUFDLENBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLENBQUMsQ0FBQztRQUM3RCxJQUFBLGlDQUF5QixFQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDO1FBQ2hELElBQUEsK0JBQXVCLEVBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUMzQyxJQUFBLDRDQUFvQyxFQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLENBQUM7UUFDdEUsSUFBSSxJQUFJLENBQUMsdUJBQXVCLEVBQUUsQ0FBQztZQUNsQyxJQUFBLDRDQUFvQyxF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