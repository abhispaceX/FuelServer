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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtQ29uZmlndXJhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaXRlbUNvbmZpZ3VyYXRpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQThHO0FBRTlHLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFHbEMsdUNBQXVDO0FBQ3ZDLDRCQUE0QjtBQUM1QixhQUFhO0FBRWIsSUFBSSxPQUFPLEdBQUc7SUFDYixJQUFJLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDbkIsb0JBQW9CLEVBQUUsSUFBSSxFQUFFLEtBQUs7Q0FDakMsQ0FBQztBQUVGLFNBQWdCLGtDQUFrQyxDQUFDLGtCQUF1QjtJQUN6RSxJQUFJLGtCQUFrQixFQUFFLENBQUM7UUFDeEIsa0JBQWtCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDakMsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLGlCQUFpQjtxQkFDckIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsaUJBQWlCLEVBQUUsRUFBRTtvQkFDM0IsSUFBSSxpQkFBaUI7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGlCQUFpQixFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDckYsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxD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