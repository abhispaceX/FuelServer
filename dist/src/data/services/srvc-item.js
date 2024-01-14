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
    CommunicationPolicy: true,
    Dashboards: true,
    ItemConfiguration: true,
    ItemType: true,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1pdGVtLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLG1DQWVpQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBbUNsQyxpQ0FBaUM7QUFDakMsNkJBQTZCO0FBQzdCLGFBQWE7QUFDYiwwQkFBMEI7QUFDMUIsa0JBQWtCO0FBQ2xCLGdCQUFnQjtBQUVoQixpQkFBaUI7QUFDakIsSUFBSSxPQUFPLEdBQUc7SUFDYixtQkFBbUIsRUFBRSxJQUFJO0lBQ3pCLFVBQVUsRUFBRSxJQUFJO0lBQ2hCLGlCQUFpQixFQUFFLElBQUk7SUFDdkIsUUFBUSxFQUFFLElBQUk7SUFDZCxPQUFPLEVBQUUsSUFBSSxFQUFFLEtBQUs7Q0FDcEIsQ0FBQztBQUVGLFNBQWdCLGFBQWEsQ0FBQyxJQUFTLEVBQUUsU0FBd0I7SUFDaEUsSUFBSSxJQUFJLElBQUksU0FBUyxLQUFLLFFBQVEsRUFBRTtRQUNuQyxxQkFBcUIsQ0FBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO1FBQ25DLElBQUEsMENBQWtDLEVBQUMsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsQ0FBQyxDQUFDO1FBQzdELElBQUEsaUNBQXlCLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUM7UUFDaEQsSUFBQSwrQkFBdUIsRUFBQyxJQUFJLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1FBQzNDLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLENBQUMsQ0FBQztRQUN0RSxJQUFJLElBQUksQ0FBQyx1QkFBdUIsRUFBRTtZQUNqQyxJQUFBLDRDQUFvQyxFQUFDLElBQUksQ0FBQyx1QkFBdUIsQ0FBQyxDQUFDO1lBQ25FLElBQUksQ0FBQyx1QkFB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