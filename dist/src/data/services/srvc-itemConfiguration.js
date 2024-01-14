"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcItemConfigurationUpdateMany = exports.srvcItemConfigurationUpdate = exports.srvcItemConfigurationReadMany = exports.srvcItemConfigurationReadFirstorThrow = exports.srvcItemConfigurationReadFirst = exports.srvcItemConfigurationReadManyById = exports.srvcItemConfigurationReadById = exports.srvcItemConfigurationRead = exports.srvcItemConfigurationDeleteMany = exports.srvcItemConfigurationDelete = exports.srvcItemConfigurationCreateMany = exports.srvcItemConfigurationCreate = exports.srvcItemConfigurationCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//itemConfig will have accurate data of
// ItemConfigParameter: true
// Item: true
let include = {
    Item: true,
    ItemConfigParameters: true, //{d}
};
function srvcItemConfigurationCacheByObject(itemConfigurations) {
    if (itemConfigurations) {
        itemConfigurations.map((e) => {
            if (e?.id) {
                prisma_1.mongo.itemConfiguration
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((itemConfiguration) => {
                    if (itemConfiguration)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: itemConfiguration }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcItemConfigurationCacheByObject = srvcItemConfigurationCacheByObject;
/**
 * Creates an itemConfiguration and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigurationCreateArgs} query - An object containing itemConfiguration and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created itemConfiguration.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcItemConfigurationCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfiguration = await client.itemConfiguration.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: itemConfiguration.id, data: itemConfiguration }]);
        (0, index_1.srvcItemCacheByObject)([itemConfiguration.Item]);
    }
    return itemConfiguration;
}
exports.srvcItemConfigurationCreate = srvcItemConfigurationCreate;
/**
 * Creates an itemConfiguration and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigurationCreateManyArgs} query - An object containing itemConfiguration and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created itemConfiguration.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcItemConfigurationCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.itemConfiguration.createMany(query);
    let where = query.data;
    let itemConfigurations = await client.itemConfiguration.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        itemConfigurations.map((itemConfiguration) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: itemConfiguration.id, data: itemConfiguration }]);
            (0, index_1.srvcItemCacheByObject)([itemConfiguration.Item]);
        });
    }
    return itemConfigurations;
}
exports.srvcItemConfigurationCreateMany = srvcItemConfigurationCreateMany;
/**
 * Deletes an itemConfiguration, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigurationDeleteArgs} query - An object containing information related to the itemConfiguration to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted itemConfiguration if successful.
 * @throws {Error} - If the itemConfiguration or associated entities are not found or the operation is not valid.
 */
async function srvcItemConfigurationDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfiguration = await client.itemConfiguration.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: itemConfiguration.id }]);
        (0, index_1.srvcItemCacheByObject)([itemConfiguration.Item]);
        (0, index_1.srvcItemConfigParameterCacheByObject)(itemConfiguration.ItemConfigParameters);
    }
    return itemConfiguration;
}
exports.srvcItemConfigurationDelete = srvcItemConfigurationDelete;
/**
 * Deletes an itemConfiguration, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigurationDeleteManyArgs} query - An object containing information related to the itemConfiguration to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted itemConfiguration if successful.
 * @throws {Error} - If the itemConfiguration or associated entities are not found or the operation is not valid.
 */
async function srvcItemConfigurationDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfigurations = await client.itemConfiguration.findMany({
        where: query.where,
        include: include,
    });
    await client.itemConfiguration.deleteMany(query);
    if (!mongoTx) {
        itemConfigurations.map((itemConfiguration) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: itemConfiguration.id }]);
            (0, index_1.srvcItemCacheByObject)([itemConfiguration.Item]);
            (0, index_1.srvcItemConfigParameterCacheByObject)(itemConfiguration.ItemConfigParameters);
        });
    }
    return itemConfigurations;
}
exports.srvcItemConfigurationDeleteMany = srvcItemConfigurationDeleteMany;
/**
 * Finds and retrieves an itemConfiguration from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigurationFindUniqueArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigurationRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemConfiguration.findUnique(query);
}
exports.srvcItemConfigurationRead = srvcItemConfigurationRead;
/**
 * Finds and retrieves an itemConfiguration from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigurationReadById(id, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfiguration = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!itemConfiguration[0]) {
        itemConfiguration = await client.itemConfiguration.findUnique({
            where: {
                id: id,
            },
            include: include,
        });
        if (itemConfiguration) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: itemConfiguration }]);
        }
        return itemConfiguration;
    }
    return itemConfiguration[0];
}
exports.srvcItemConfigurationReadById = srvcItemConfigurationReadById;
/**
 * Finds and retrieves itemConfigurations from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigurationReadManyById(ids, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfigurations = [];
    await Promise.all(ids.map(async (id) => {
        let itemConfiguration = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!itemConfiguration[0]) {
            itemConfiguration = await client.itemConfiguration.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (itemConfiguration) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: itemConfiguration }]);
            }
            itemConfigurations.push(itemConfiguration);
        }
        else {
            itemConfigurations.push(itemConfiguration[0]);
        }
    }));
    return itemConfigurations;
}
exports.srvcItemConfigurationReadManyById = srvcItemConfigurationReadManyById;
/**
 * Finds and retrieves first itemConfiguration from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigurationFindFirstArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigurationReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemConfiguration.findFirst(query);
}
exports.srvcItemConfigurationReadFirst = srvcItemConfigurationReadFirst;
/**
 * Finds and retrieves first itemConfiguration from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ItemConfigurationFindFirstOrThrowArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigurationReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemConfiguration.findFirstOrThrow(query);
}
exports.srvcItemConfigurationReadFirstorThrow = srvcItemConfigurationReadFirstorThrow;
/**
 * Finds and retrieves itemConfigurations from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigurationFindManyArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigurationReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemConfiguration.findMany(query);
}
exports.srvcItemConfigurationReadMany = srvcItemConfigurationReadMany;
/**
 * Updates a itemConfiguration in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigurationUpdateArgs} query - An object containing information for updating the itemConfiguration.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemConfiguration if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcItemConfigurationUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfiguration = await client.itemConfiguration.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: itemConfiguration.id, data: itemConfiguration }]);
        (0, index_1.srvcItemCacheByObject)([itemConfiguration.Item]);
    }
    return itemConfiguration;
}
exports.srvcItemConfigurationUpdate = srvcItemConfigurationUpdate;
/**
 * Updates itemConfigurations in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigurationUpdateManyArgs} query - An object containing information for updating the itemConfiguration.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemConfiguration if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcItemConfigurationUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.itemConfiguration.updateMany(query);
    let itemConfigurations = await client.itemConfiguration.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        itemConfigurations.map((itemConfiguration) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: itemConfiguration.id, data: itemConfiguration }]);
            (0, index_1.srvcItemCacheByObject)([itemConfiguration.Item]);
        });
    }
    return itemConfigurations;
}
exports.srvcItemConfigurationUpdateMany = srvcItemConfigurationUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtQ29uZmlndXJhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaXRlbUNvbmZpZ3VyYXRpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQThHO0FBRTlHLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFHbEMsdUNBQXVDO0FBQ3ZDLDRCQUE0QjtBQUM1QixhQUFhO0FBRWIsSUFBSSxPQUFPLEdBQUc7SUFDYixJQUFJLEVBQUUsSUFBSTtJQUNWLG9CQUFvQixFQUFFLElBQUksRUFBRSxLQUFLO0NBQ2pDLENBQUM7QUFFRixTQUFnQixrQ0FBa0MsQ0FBQyxrQkFBdUI7SUFDekUsSUFBSSxrQkFBa0IsRUFBRTtRQUN2QixrQkFBa0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUNqQyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUU7Z0JBQ1YsY0FBSyxDQUFDLGlCQUFpQjtxQkFDckIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsaUJBQWlCLEVBQUUsRUFBRTtvQkFDM0IsSUFBSSxpQkFBaUI7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGlCQUFpQixFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDckYsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO2FBQ0o7UUFDRixDQUFDLENBQUMsQ0FBQztLQUNIO0FBQ0YsQ0FBQztBQWxCRCxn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