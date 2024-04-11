"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcItemUpdateMany = exports.srvcItemUpdate = exports.srvcItemReadMany = exports.srvcItemReadFirstorThrow = exports.srvcItemReadFirst = exports.srvcItemReadManyById = exports.srvcItemReadById = exports.srvcItemRead = exports.srvcItemDeleteMany = exports.srvcItemDelete = exports.srvcItemCreateMany = exports.srvcItemCreate = exports.srvcItemCacheByObject = exports.srvcItemCache = exports.srvcItemUpdateVendor = exports.srvcItemUpdateOrganization = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const srvc_gateway_1 = require("./srvc-gateway");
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
    Gateway: true,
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
        if (data.item.Gateway) {
            (0, srvc_gateway_1.srvcGatewayCacheByObject)([data.item.Gateway]);
        }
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
        if (data.item.Gateway) {
            (0, srvc_gateway_1.srvcGatewayCacheByObject)([data.item.Gateway]);
        }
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
        if (data.item.Gateway) {
            (0, srvc_gateway_1.srvcGatewayCacheByObject)([data.item.Gateway]);
        }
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
        if (item?.Gateway) {
            (0, srvc_gateway_1.srvcGatewayCacheByObject)([item.Gateway]);
        }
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
            if (item?.Gateway) {
                (0, srvc_gateway_1.srvcGatewayCacheByObject)([item.Gateway]);
            }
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
        if (item?.Gateway) {
            (0, srvc_gateway_1.srvcGatewayCacheByObject)([item.Gateway]);
        }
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
            if (item?.Gateway) {
                (0, srvc_gateway_1.srvcGatewayCacheByObject)([item.Gateway]);
            }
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
            if (item[0]?.gatewayId) {
                item[0].Gateway = await (0, srvc_gateway_1.srvcGatewayReadById)(item[0]?.gatewayId);
                if (item[0].Gateway) {
                    delete item[0].Gateway.Items;
                    delete item[0].Gateway.CommunicationPolicy;
                }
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
                    if (item[0]?.gatewayId) {
                        item[0].Gateway = await (0, srvc_gateway_1.srvcGatewayReadById)(item[0]?.gatewayId);
                        if (item[0].Gateway) {
                            delete item[0].Gateway.Items;
                            delete item[0].Gateway.CommunicationPolicy;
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
        if (item?.Gateway) {
            (0, srvc_gateway_1.srvcGatewayCacheByObject)([item.Gateway]);
        }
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
            if (item?.Gateway) {
                (0, srvc_gateway_1.srvcGatewayCacheByObject)([item.Gateway]);
            }
        });
    }
    return items;
}
exports.srvcItemUpdateMany = srvcItemUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1pdGVtLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQVVBLG1DQXNCaUI7QUFFakIsa0RBQXNEO0FBQ3RELHNDQUFrQztBQUNsQyxpREFBK0U7QUFxQy9FLGlDQUFpQztBQUNqQyw2QkFBNkI7QUFDN0IsYUFBYTtBQUNiLDBCQUEwQjtBQUMxQixrQkFBa0I7QUFDbEIsZ0JBQWdCO0FBRWhCLGlCQUFpQjtBQUNqQixJQUFJLE9BQU8sR0FBRztJQUNiLG1CQUFtQixFQUFFLElBQUksRUFBRSxPQUFPO0lBQ2xDLFVBQVUsRUFBRSxJQUFJLEVBQUUsSUFBSTtJQUN0QixpQkFBaUIsRUFBRSxJQUFJLEVBQUUsTUFBTTtJQUMvQixRQUFRLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDdkIsT0FBTyxFQUFFLElBQUksRUFBRSxLQUFLO0lBQ3BCLE9BQU8sRUFBRSxJQUFJO0NBQ2IsQ0FBQztBQUVLLEtBQUssVUFBVSwwQkFBMEIsQ0FDL0MsWUFBZ0g7SUFFaEgsSUFBSSxDQUFDO1FBQ0osSUFBSSxDQUFDLFlBQVk7WUFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHFEQUFxRCxDQUFDLENBQUM7UUFDMUYsSUFBSSxLQUFLLEdBQUcsTUFBTSxnQkFBZ0IsQ0FBQyxFQUFFLEtBQUssRUFBRSxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsRUFBRSxFQUFFLEVBQUUsTUFBTSxFQUFFLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLENBQUMsQ0FBQztRQUN6RyxJQUFJLE9BQU8sR0FBRyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDckMsSUFBSSxtQkFBbUIsR0FBRyxNQUFNLElBQUEsOEJBQXNCLEVBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUUsWUFBWSxDQUFDLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxFQUFFLE9BQU8sRUFBRSxFQUFFLEdBQUcsRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQztRQUNoSSxPQUFPLG1CQUFtQixDQUFDO0lBQzVCLENBQUM7SUFBQyxPQUFPLEdBQUcsRUFBRSxDQUFDO1FBQ2QsTUFBTSxHQUFHLENBQUM7SUFDWCxDQUFDO0FBQ0YsQ0FBQztBQVpELGdFQVlDO0FBRU0sS0FBSyxVQUFVLG9CQUFvQixDQUFDLFFBQWdCO0lBQzFELElBQUksQ0FBQztRQUNKLElBQUksTUFBTSxHQUFHLE1BQU0sSUFBQSwwQkFBa0IsRUFBQyxRQUFRLENBQUMsQ0FBQztRQUNoRCxJQUFJLENBQUMsTUFBTTtZQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsMkNBQTJDLENBQUMsQ0FBQztRQUMxRSxJQUFJLEtBQUssR0FBRyxNQUFNLGNBQUssQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLEVBQUUsS0FBSyxFQUFFLEVBQUUsUUFBUSxFQUFFLFFBQVEsRUFBRSxFQUFFLENBQUMsQ0FBQztRQUN6RSxJQUFJLE9BQU8sR0FBRyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDckMsSUFBSSxhQUFhLEdBQUcsTUFBTSxJQUFBLHdCQUFnQixFQUFDLEVBQUUsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxPQUFPLEVBQUUsRUFBRSxHQUFHLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxDQUFDLENBQUM7UUFDOUcsT0FBTyxhQUFhLENBQUM7SUFDdEIsQ0FBQztJQUFDLE9BQU8sR0FBRyxFQUFFLENBQUM7UUFDZCxNQUFNLEdBQUcsQ0FBQztJQUNYLENBQUM7QUFDRixDQUFDO0FBWEQsb0RBV0M7QUFFRCxTQUFnQixhQUFhLENBQUMsSUFBUyxFQUFFLFNBQXdCO0lBQ2hFLElBQUksSUFBSSxJQUFJLFNBQVMsS0FBSyxRQUFRLEVBQUUsQ0FBQztRQUNwQyxxQkFBcUIsQ0FBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO1FBQ25DLElBQUEsMENBQWtDLEVBQUMsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsQ0FBQyxDQUFDO1FBQzdELElBQUEsaUNBQXlCLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUM7UUFDaEQsSUFBQSwrQkFBdUIsRUFBQyxJQUFJLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1FBQzNDLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLENBQUMsQ0FBQztRQUN0RSxJQUFJLElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7WUFDdkIsSUFBQSx1Q0FBd0IsRUFBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztRQUMvQyxDQUFDO1FBQ0QsSUFBSSxJQUFJLENBQUMsdUJBQXVCLEVBQUUsQ0FBQztZQUNsQyxJQUFBLDRDQUFvQyxFQUFDLElBQUksQ0FBQyx1QkFBdUIsQ0FBQyxDQUFDO1lBQ25FLElBQUksQ0FBQyx1QkFBdUIsQ0FBQyxHQUFHLENBQUMsQ0FBQyxzQkFBMkIsRUFBRSxFQUFFO2dCQUNoRSxJQUFBLGtDQUEwQixFQUFDLENBQUMsc0JBQXNCLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQztZQUNoRSxDQUFDLENBQUMsQ0FBQztRQUNKLENBQUM7SUFDRixDQUFDO0lBQ0QsSUFBSSxJQUFJLElBQUksU0FBUyxLQUFLLGFBQWEsRUFBRSxDQUFDO1FBQ3pDLHFCQUFxQixDQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUM7UUFDbkMsSUFBQSwwQ0FBa0MsRUFBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsQ0FBQyxDQUFDO1FBQ2xFLElBQUEsaUNBQXlCLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUM7UUFDaEQsSUFBQSwrQkFBdUIsRUFBQyxJQUFJLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1FBQzNDLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLENBQUMsQ0FBQztRQUN0RSxJQUFJLElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7WUFDdkIsSUFBQSx1Q0FBd0IsRUFBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztRQUMvQyxDQUFDO0lBQ0YsQ0FBQztJQUNELElBQUksSUFBSSxJQUFJLENBQUMsU0FBUyxLQUFLLFFBQVEsSUFBSSxTQUFTLEtBQUssYUFBYSxDQUFDLEVBQUUsQ0FBQztRQUNyRSxxQkFBcUIsQ0FBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO1FBQ25DLElBQUEsMENBQWtDLEVBQUMsQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQztRQUN6RCxJQUFBLDBDQUFrQyxFQUFDLENBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLENBQUMsQ0FBQztRQUM3RCxJQUFBLDRDQUFvQyxFQUFDLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxvQkFBb0IsQ0FBQyxDQUFDO1FBQ2xGLElBQUEsNENBQW9DLEVBQUMsSUFBSSxDQUFDLGFBQWEsRUFBRSxvQkFBb0IsQ0FBQyxDQUFDO1FBQy9FLElBQUEsaUNBQXlCLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUM7UUFDaEQsSUFBQSwrQkFBdUIsRUFBQyxJQUFJLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1FBQzNDLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLENBQUMsQ0FBQztRQUN0RSxJQUFBLGtDQUEwQixFQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsQ0FBQztRQUM1QyxJQUFJLElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7WUFDdkIsSUFBQSx1Q0FBd0IsRUFBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztRQUMvQyxDQUFDO1FBQ0QsSUFBSSxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7WUFDckIsSUFBSSxDQUFDLFVBQVUsQ0FBQyxHQUFHLENBQUMsQ0FBQyxTQUFjLEVBQUUsRUFBRTtnQkFDdEMsSUFBQSxvQ0FBNEIsRUFBQyxTQUFTLENBQUMsWUFBWSxDQUFDLENBQUM7WUFDdEQsQ0FBQyxDQUFDLENBQUM7UUFDSixDQUFDO1FBQ0QsSUFBSSxJQUFJLENBQUMsaUJBQWlCLENBQUMsb0JBQW9CLEVBQUUsQ0FBQztZQUNqRCxJQUFJLENBQUMsaUJBQWlCLENBQUMsb0JBQW9CLENBQUMsR0FBRyxDQUFDLENBQUMsc0JBQTJCLEVBQUUsRUFBRTtnQkFDL0UsSUFBQSw4QkFBc0IsRUFBQyxDQUFDLHNCQUFzQixDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUM7WUFDOUQsQ0FBQyxDQUFDLENBQUM7UUFDSixDQUFDO0lBQ0YsQ0FBQztBQUNGLENBQUM7QUFuREQsc0NBbURDO0FBRUQsU0FBZ0IscUJBQXFCLENBQUMsS0FBeUI7SUFDOUQsSUFBSSxLQUFLLEVBQUUsQ0FBQztRQUNYLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUNwQixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxjQUFLLENBQUMsSUFBSTtxQkFDUixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxJQUFJLEVBQUUsRUFBRTtvQkFDZCxJQUFJLElBQUk7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzNELElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFDO0FBbEJELHNEQWtCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxjQUFjLENBQUMsS0FBaUMsRUFBRSxPQUFnQztJQUN2RyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksSUFBSSxHQUFHLE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUM7UUFDbkMsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUNkLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxJQUFJLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDekQsSUFBQSw0Q0FBb0MsRUFBQyxDQUFDLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLENBQUM7UUFDakUsSUFBQSxpQ0FBeUIsRUFBQyxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDO1FBQzNDLElBQUksSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDO1lBQ25CLElBQUEsdUNBQXdCLEVBQUMsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztRQUMxQyxDQUFDO0lBQ0YsQ0FBQztJQUNELE9BQU8sSUFBSSxDQUFDO0FBQ2IsQ0FBQztBQWZELHdDQWVDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUFDLEtBQXFDLEVBQUUsT0FBZ0M7SUFDL0csSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxNQUFNLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3BDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENBQUM7SUFDNUIsSUFBSSxLQUFLLEdBQUcsTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQztRQUN0QyxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUVILElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUNkLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLEVBQUUsRUFBRTtZQUNsQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ3pELElBQUEsNENBQW9DLEVBQUMsQ0FBQyxJQUFJLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO1lBQ2pFLElBQUEsaUNBQXlCLEVBQUMsQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQztZQUMzQyxJQUFJLElBQUksRUFBRSxPQUFPLEVBQUUsQ0FBQztnQkFDbkIsSUFBQSx1Q0FBd0IsRUFBQyxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDO1lBQzFDLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7SUFDRCxPQUFPLEtBQUssQ0FBQztBQUNkLENBQUM7QUFwQkQsZ0RBb0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGNBQWMsQ0FBQyxLQUFpQyxFQUFFLE9BQWdDO0lBQ3ZHLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxJQUFJLEdBQUcsTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQztRQUNuQyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQ2QsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDOUMsSUFBQSw0Q0FBb0MsRUFBQyxDQUFDLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLENBQUM7UUFDakUsSUFBQSxpQ0FBeUIsRUFBQyxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDO1FBQzNDLElBQUEsMENBQWtDLEVBQUMsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsQ0FBQyxDQUFDO1FBQzdELElBQUksSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDO1lBQ25CLElBQUEsdUNBQXdCLEVBQUMsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztRQUMxQyxDQUFDO0lBQ0YsQ0FBQztJQUNELE9BQU8sSUFBSSxDQUFDO0FBQ2IsQ0FBQztBQWhCRCx3Q0FnQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsa0JBQWtCLENBQUMsS0FBcUMsRUFBRSxPQUFnQztJQUMvRyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksS0FBSyxHQUFHLE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUM7UUFDdEMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDcEMsSUFBSSxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQ2QsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksRUFBRSxFQUFFO1lBQ2xCLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxJQUFJLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQzlDLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxJQUFJLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO1lBQ2pFLElBQUEsaUNBQXlCLEVBQUMsQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQztZQUMzQyxJQUFBLDBDQUFrQyxFQUFDLENBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLENBQUMsQ0FBQztZQUM3RCxJQUFJLElBQUksRUFBRSxPQUFPLEVBQUUsQ0FBQztnQkFDbkIsSUFBQSx1Q0FBd0IsRUFBQyxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDO1lBQzFDLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7SUFDRCxPQUFPLEtBQUssQ0FBQztBQUNkLENBQUM7QUFuQkQsZ0RBbUJDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLFlBQVksQ0FBQyxLQUFxQyxFQUFFLE9BQWdDO0lBQ3pHLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzVDLENBQUM7QUFIRCxvQ0FHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxnQkFBZ0IsQ0FBQyxFQUFVLEVBQUUsT0FBZ0M7SUFDbEYsSUFBSSxFQUFFLEVBQUUsQ0FBQztRQUNSLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7UUFDdkMsSUFBSSxJQUFJLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBRTdELElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUNkLElBQUksR0FBRyxNQUFNLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDO2dCQUNuQyxLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLEVBQUU7aUJBQ047Z0JBQ0QsT0FBTyxFQUFFLE9BQU87YUFDaEIsQ0FBQyxDQUFDO1lBRUgsSUFBSSxJQUFJLEVBQUUsQ0FBQztnQkFDVixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDckQsQ0FBQztZQUVELE9BQU8sSUFBSSxDQUFDO1FBQ2IsQ0FBQzthQUFNLENBQUM7WUFDUCxJQUFJLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxxQkFBcUIsRUFBRSxDQUFDO2dCQUNwQyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsbUJBQW1CLEdBQUcsTUFBTSxJQUFBLHVDQUErQixFQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxxQkFBcUIsQ0FBQyxDQUFDO2dCQUNwRyxPQUFPLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxtQkFBbUIsQ0FBQyxRQUFRLENBQUM7Z0JBQzVDLE9BQU8sSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLGtCQUFrQixDQUFDO2dCQUN0RCxPQUFPLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxtQkFBbUIsQ0FBQyxLQUFLLENBQUM7Z0JBQ3pDLE9BQU8sSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLFFBQVEsQ0FBQztZQUM3QyxDQUFDO1lBRUQsSUFBSSxJQUFJLENBQUMsQ0FBQyxDQUFDLEVBQUUsVUFBVSxFQUFFLENBQUM7Z0JBQ3pCLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxRQUFRLEdBQUcsTUFBTSxJQUFBLDRCQUFvQixFQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxVQUFVLENBQUMsQ0FBQztnQkFDbkUsT0FBTyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLFVBQVUsQ0FBQztnQkFDbkMsT0FBTyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQztnQkFDOUIsT0FBTyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLHFCQUFxQixDQUFDO1lBQy9DLENBQUM7WUFFRCxJQUFJLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxTQUFTLEVBQUUsQ0FBQztnQkFDeEIsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sR0FBRyxNQUFNLElBQUEsa0NBQW1CLEVBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxFQUFFLFNBQVMsQ0FBQyxDQUFDO2dCQUNoRSxJQUFJLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLEVBQUUsQ0FBQztvQkFDckIsT0FBTyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQztvQkFDN0IsT0FBTyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLG1CQUFtQixDQUFDO2dCQUM1QyxDQUFDO1lBQ0YsQ0FBQztZQUVELE9BQU8sSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ2hCLENBQUM7SUFDRixDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU8sSUFBSSxDQUFDO0lBQ2IsQ0FBQztBQUNGLENBQUM7QUEvQ0QsNENBK0NDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUFDLEdBQWEsRUFBRSxPQUFnQztJQUN6RixJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1FBQzNCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7UUFDdkMsSUFBSSxLQUFLLEdBQVEsRUFBRSxDQUFDO1FBQ3BCLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FDaEIsR0FBRyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUU7WUFDcEIsSUFBSSxFQUFFLEVBQUUsQ0FBQztnQkFDUixJQUFJLElBQUksR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQzdELElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDZCxJQUFJLEdBQUcsTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQzt3QkFDbkMsS0FBSyxFQUFFOzRCQUNOLEVBQUUsRUFBRSxFQUFFO3lCQUNOO3dCQUNELE9BQU8sRUFBRSxPQUFPO3FCQUNoQixDQUFDLENBQUM7b0JBQ0gsSUFBSSxJQUFJLEVBQUUsQ0FBQzt3QkFDVixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUM7b0JBQ3JELENBQUM7b0JBQ0QsS0FBSyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztnQkFDbEIsQ0FBQztxQkFBTSxDQUFDO29CQUNQLElBQUksSUFBSSxDQUFDLENBQUMsQ0FBQyxFQUFFLHFCQUFxQixFQUFFLENBQUM7d0JBQ3BDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxtQkFBbUIsR0FBRyxNQUFNLElBQUEsdUNBQStCLEVBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxFQUFFLHFCQUFxQixDQUFDLENBQUM7d0JBQ3BHLElBQUksSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixFQUFFLENBQUM7NEJBQ2pDLE9BQU8sSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLFFBQVEsQ0FBQzs0QkFDNUMsT0FBTyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsbUJBQW1CLENBQUMsa0JBQWtCLENBQUM7NEJBQ3RELE9BQU8sSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLG1CQUFtQixDQUFDLEtBQUssQ0FBQzs0QkFDekMsT0FBTyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsbUJBQW1CLENBQUMsUUFBUSxDQUFDO3dCQUM3QyxDQUFDO29CQUNGLENBQUM7b0JBQ0QsSUFBSSxJQUFJLENBQUMsQ0FBQyxDQUFDLEVBQUUsVUFBVSxFQUFFLENBQUM7d0JBQ3pCLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxRQUFRLEdBQUcsTUFBTSxJQUFBLDRCQUFvQixFQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxVQUFVLENBQUMsQ0FBQzt3QkFDbkUsSUFBSSxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsUUFBUSxFQUFFLENBQUM7NEJBQ3RCLE9BQU8sSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxVQUFVLENBQUM7NEJBQ25DLE9BQU8sSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUM7NEJBQzlCLE9BQU8sSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxxQkFBcUIsQ0FBQzt3QkFDL0MsQ0FBQztvQkFDRixDQUFDO29CQUVELElBQUksSUFBSSxDQUFDLENBQUMsQ0FBQyxFQUFFLFNBQVMsRUFBRSxDQUFDO3dCQUN4QixJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxHQUFHLE1BQU0sSUFBQSxrQ0FBbUIsRUFBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLEVBQUUsU0FBUyxDQUFDLENBQUM7d0JBQ2hFLElBQUksSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sRUFBRSxDQUFDOzRCQUNyQixPQUFPLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDOzRCQUM3QixPQUFPLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsbUJBQW1CLENBQUM7d0JBQzVDLENBQUM7b0JBQ0YsQ0FBQztvQkFFRCxLQUFLLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUNyQixDQUFDO1lBQ0YsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLEtBQUssQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDbEIsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUNGLENBQUM7UUFDRixPQUFPLEtBQUssQ0FBQztJQUNkLENBQUM7U0FBTSxDQUFDO1FBQ1AsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ2YsQ0FBQztBQUNGLENBQUM7QUF6REQsb0RBeURDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUFDLEtBQW9DLEVBQUUsT0FBZ0M7SUFDN0csSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDM0MsQ0FBQztBQUhELDhDQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHdCQUF3QixDQUM3QyxLQUEyQyxFQUMzQyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE9BQU8sTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLGdCQUFnQixDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ2xELENBQUM7QUFORCw0REFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxnQkFBZ0IsQ0FDckMsS0FBbUMsRUFDbkMsT0FBZ0M7SUFNaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDMUMsQ0FBQztBQVZELDRDQVVDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGNBQWMsQ0FBQyxLQUFpQyxFQUFFLE9BQWdDO0lBQ3ZHLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxJQUFJLEdBQUcsTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQztRQUNuQyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUNkLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxJQUFJLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDekQsSUFBQSwwQ0FBa0MsRUFBQyxDQUFDLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDLENBQUM7UUFDN0QsSUFBQSw0Q0FBb0MsRUFBQyxDQUFDLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLENBQUM7UUFDakUsSUFBQSxpQ0FBeUIsRUFBQyxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDO1FBQzNDLElBQUksSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDO1lBQ25CLElBQUEsdUNBQXdCLEVBQUMsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztRQUMxQyxDQUFDO0lBQ0YsQ0FBQztJQUNELE9BQU8sSUFBSSxDQUFDO0FBQ2IsQ0FBQztBQWpCRCx3Q0FpQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsa0JBQWtCLENBQUMsS0FBcUMsRUFBRSxPQUFnQztJQUMvRyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDcEMsSUFBSSxLQUFLLEdBQUcsTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQztRQUN0QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQ2QsS0FBSyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsSUFBSSxFQUFFLEVBQUU7WUFDeEIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxDQUFDLENBQUMsQ0FBQztZQUN6RCxJQUFBLDBDQUFrQyxFQUFDLENBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLENBQUMsQ0FBQztZQUM3RCxJQUFBLDRDQUFvQyxFQUFDLENBQUMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLENBQUMsQ0FBQztZQUNqRSxJQUFBLGlDQUF5QixFQUFDLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUM7WUFDM0MsSUFBSSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUM7Z0JBQ25CLElBQUEsdUNBQXdCLEVBQUMsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztZQUMxQyxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0lBQ0QsT0FBTyxLQUFLLENBQUM7QUFDZCxDQUFDO0FBbkJELGdEQW1CQyJ9