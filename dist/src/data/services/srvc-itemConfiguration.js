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
    Item: {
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
    }, //{cud}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfiguration_" + e.id, data: itemConfiguration }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "itemConfiguration_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfiguration_" + itemConfiguration.id, data: itemConfiguration }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfiguration_" + itemConfiguration.id, data: itemConfiguration }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "itemConfiguration_" + itemConfiguration.id }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "itemConfiguration_" + itemConfiguration.id }]);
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
        let itemConfiguration = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "itemConfiguration_" + id }]);
        if (!itemConfiguration[0]) {
            itemConfiguration = await client.itemConfiguration.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (itemConfiguration) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfiguration_" + id, data: itemConfiguration }]);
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
                let itemConfiguration = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "itemConfiguration_" + id }]);
                if (!itemConfiguration[0]) {
                    itemConfiguration = await client.itemConfiguration.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (itemConfiguration) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfiguration_" + id, data: itemConfiguration }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfiguration_" + itemConfiguration.id, data: itemConfiguration }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfiguration_" + itemConfiguration.id, data: itemConfiguration }]);
            (0, index_1.srvcItemCacheByObject)([itemConfiguration.Item]);
        });
    }
    return itemConfigurations;
}
exports.srvcItemConfigurationUpdateMany = srvcItemConfigurationUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtQ29uZmlndXJhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaXRlbUNvbmZpZ3VyYXRpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQTRIO0FBRTVILGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUF3QmxDLHVDQUF1QztBQUN2Qyw0QkFBNEI7QUFDNUIsYUFBYTtBQUViLElBQUksT0FBTyxHQUFHO0lBQ2IsSUFBSSxFQUFFO1FBQ0wsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLHFCQUFxQixFQUFFLElBQUk7WUFDM0IsVUFBVSxFQUFFLElBQUk7WUFDaEIsUUFBUSxFQUFFLElBQUk7WUFDZCxRQUFRLEVBQUUsSUFBSTtZQUNkLGNBQWMsRUFBRSxJQUFJO1lBQ3BCLFNBQVMsRUFBRSxJQUFJO1NBQ2Y7S0FDRCxFQUFFLE9BQU87SUFDVixvQkFBb0IsRUFBRSxJQUFJLEVBQUUsS0FBSztDQUNqQyxDQUFDO0FBRUYsU0FBZ0Isa0NBQWtDLENBQUMsa0JBQXVCO0lBQ3pFLElBQUksa0JBQWtCLEVBQUUsQ0FBQztRQUN4QixrQkFBa0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUNqQyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxjQUFLLENBQUMsaUJBQWlCO3FCQUNyQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxpQkFBaUIsRUFBRSxFQUFFO29CQUMzQixJQUFJLGlCQUFpQjt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsb0JBQW9CLEdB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