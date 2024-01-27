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
    Item: true, //{cud}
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
 * @returns {Promise<srvcItemConfigurationCreateType>} - A Promise that resolves to the created itemConfiguration.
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
 * @returns {Promise<srvcItemConfigurationCreateManyType>} - A Promise that resolves to the created itemConfiguration.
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
 * @returns {Promise<srvcItemConfigurationDeleteType>} - A Promise that resolves to the deleted itemConfiguration if successful.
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
 * @returns {Promise<srvcItemConfigurationDeleteManyType>} - A Promise that resolves to the deleted itemConfiguration if successful.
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
 * @returns {Promise<srvcItemConfigurationReadType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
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
 * @returns {Promise<srvcItemConfigurationReadByIdType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigurationReadById(id, mongoTx) {
    if (id) {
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
        else {
            return itemConfiguration[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcItemConfigurationReadById = srvcItemConfigurationReadById;
/**
 * Finds and retrieves itemConfigurations from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<srvcItemConfigurationReadManyByIdType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigurationReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let itemConfigurations = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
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
            }
            else {
                itemConfigurations.push(null);
            }
        }));
        return itemConfigurations;
    }
    else {
        return [null];
    }
}
exports.srvcItemConfigurationReadManyById = srvcItemConfigurationReadManyById;
/**
 * Finds and retrieves first itemConfiguration from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigurationFindFirstArgs} query - An object containing search criteria and options for itemConfiguration retrieval.
 * @returns {Promise<srvcItemConfigurationReadFirstType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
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
 * @returns {Promise<srvcItemConfigurationReadFirstorThrowType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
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
 * @returns {Promise<srvcItemConfigurationReadManyType>} - A Promise that resolves to an array of itemConfigurations that match the criteria.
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
 * @returns {Promise<srvcItemConfigurationUpdateType>} - A Promise that resolves to the updated itemConfiguration if successful.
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
 * @returns {Promise<srvcItemConfigurationUpdateManyType>} - A Promise that resolves to the updated itemConfiguration if successful.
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtQ29uZmlndXJhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaXRlbUNvbmZpZ3VyYXRpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQThHO0FBRTlHLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFnQmxDLHVDQUF1QztBQUN2Qyw0QkFBNEI7QUFDNUIsYUFBYTtBQUViLElBQUksT0FBTyxHQUFHO0lBQ2IsSUFBSSxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ25CLG9CQUFvQixFQUFFLElBQUksRUFBRSxLQUFLO0NBQ2pDLENBQUM7QUFFRixTQUFnQixrQ0FBa0MsQ0FBQyxrQkFBdUI7SUFDekUsSUFBSSxrQkFBa0IsRUFBRSxDQUFDO1FBQ3hCLGtCQUFrQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ2pDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxpQkFBaUI7cUJBQ3JCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGlCQUFpQixFQUFFLEVBQUU7b0JBQzNCLElBQUksaUJBQWlCO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxpQkFBaUIsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3JGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMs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