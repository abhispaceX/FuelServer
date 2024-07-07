"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcGoogleConfigUpdateMany = exports.srvcGoogleConfigUpdate = exports.srvcGoogleConfigReadMany = exports.srvcGoogleConfigReadFirstorThrow = exports.srvcGoogleConfigReadFirst = exports.srvcGoogleConfigReadManyById = exports.srvcGoogleConfigReadById = exports.srvcGoogleConfigRead = exports.srvcGoogleConfigDeleteMany = exports.srvcGoogleConfigDelete = exports.srvcGoogleConfigCreateMany = exports.srvcGoogleConfigCreate = exports.srvcGoogleConfigCacheByObject = exports.srvcGoogleConfigCache = exports.googleConfigInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.googleConfigInclude = {
    select: {
        id: true,
        itemId: true,
    },
};
//googleConfig will have accurate data of
// Notifications:
let include = {
    Item: index_1.itemInclude,
};
function srvcGoogleConfigCache(data, operation) {
    if ((data && operation === "CREATE") || operation === "CREATE_MANY") {
        (0, index_1.srvcItemCacheByObject)([data.item]);
    }
    if (data && (operation === "UPDATE" || operation === "UPDATE_MANY")) {
        (0, index_1.srvcItemCacheByObject)([data.item]);
    }
}
exports.srvcGoogleConfigCache = srvcGoogleConfigCache;
function srvcGoogleConfigCacheByObject(googleConfigs) {
    if (googleConfigs) {
        googleConfigs.map((e) => {
            if (e?.id) {
                prisma_1.mongo.googleConfig
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((googleConfig) => {
                    if (googleConfig)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "googleConfig_" + e.id, data: googleConfig }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "googleConfig_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcGoogleConfigCacheByObject = srvcGoogleConfigCacheByObject;
/**
 * Creates an googleConfig and an associated account in a database.
 *
 * @param {mongoPrisma.GoogleConfigCreateArgs} query - An object containing googleConfig and account data.
 * @returns {Promise<srvcGoogleConfigCreateType>} - A Promise that resolves to the created googleConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcGoogleConfigCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let googleConfig = await client.googleConfig.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "googleConfig_" + googleConfig.id, data: googleConfig }]);
        (0, index_1.srvcItemCacheByObject)([googleConfig.Item]);
    }
    return googleConfig;
}
exports.srvcGoogleConfigCreate = srvcGoogleConfigCreate;
/**
 * Creates an googleConfig and an associated account in a database.
 *
 * @param {mongoPrisma.GoogleConfigCreateManyArgs} query - An object containing googleConfig and account data.
 * @returns {Promise<srvcGoogleConfigCreateManyType>} - A Promise that resolves to the created googleConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcGoogleConfigCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.googleConfig.createMany(query);
    let where = query.data;
    let googleConfigs = await client.googleConfig.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        googleConfigs.map((googleConfig) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "googleConfig_" + googleConfig.id, data: googleConfig }]);
            (0, index_1.srvcItemCacheByObject)([googleConfig.Item]);
        });
    }
    return googleConfigs;
}
exports.srvcGoogleConfigCreateMany = srvcGoogleConfigCreateMany;
/**
 * Deletes an googleConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.GoogleConfigDeleteArgs} query - An object containing information related to the googleConfig to be deleted.
 * @returns {Promise<srvcGoogleConfigDeleteType>} - A Promise that resolves to the deleted googleConfig if successful.
 * @throws {Error} - If the googleConfig or associated entities are not found or the operation is not valid.
 */
async function srvcGoogleConfigDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let googleConfig = await client.googleConfig.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "googleConfig_" + googleConfig.id }]);
        (0, index_1.srvcItemCacheByObject)([googleConfig.Item]);
    }
    return googleConfig;
}
exports.srvcGoogleConfigDelete = srvcGoogleConfigDelete;
/**
 * Deletes an googleConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.GoogleConfigDeleteManyArgs} query - An object containing information related to the googleConfig to be deleted.
 * @returns {Promise<srvcGoogleConfigDeleteManyType>} - A Promise that resolves to the deleted googleConfig if successful.
 * @throws {Error} - If the googleConfig or associated entities are not found or the operation is not valid.
 */
async function srvcGoogleConfigDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let googleConfigs = await client.googleConfig.findMany({
        where: query.where,
        include: include,
    });
    await client.googleConfig.deleteMany(query);
    if (!mongoTx) {
        googleConfigs.map((googleConfig) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "googleConfig_" + googleConfig.id }]);
            (0, index_1.srvcItemCacheByObject)([googleConfig.Item]);
        });
    }
    return googleConfigs;
}
exports.srvcGoogleConfigDeleteMany = srvcGoogleConfigDeleteMany;
/**
 * Finds and retrieves an googleConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.GoogleConfigFindUniqueArgs} query - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGoogleConfigRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.googleConfig.findUnique(query);
}
exports.srvcGoogleConfigRead = srvcGoogleConfigRead;
/**
 * Finds and retrieves an googleConfig from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadByIdType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGoogleConfigReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let googleConfig = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "googleConfig_" + id }]);
        if (!googleConfig[0]) {
            googleConfig = await client.googleConfig.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (googleConfig) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "googleConfig_" + id, data: googleConfig }]);
            }
            return googleConfig;
        }
        else {
            return googleConfig[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcGoogleConfigReadById = srvcGoogleConfigReadById;
/**
 * Finds and retrieves googleConfigs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadManyByIdType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGoogleConfigReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let googleConfigs = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let googleConfig = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "googleConfig_" + id }]);
                if (!googleConfig[0]) {
                    googleConfig = await client.googleConfig.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (googleConfig) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "googleConfig_" + id, data: googleConfig }]);
                    }
                    googleConfigs.push(googleConfig);
                }
                else {
                    googleConfigs.push(googleConfig[0]);
                }
            }
            else {
                googleConfigs.push(null);
            }
        }));
        return googleConfigs;
    }
    else {
        return [null];
    }
}
exports.srvcGoogleConfigReadManyById = srvcGoogleConfigReadManyById;
/**
 * Finds and retrieves first googleConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.GoogleConfigFindFirstArgs} query - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadFirstType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGoogleConfigReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.googleConfig.findFirst(query);
}
exports.srvcGoogleConfigReadFirst = srvcGoogleConfigReadFirst;
/**
 * Finds and retrieves first googleConfig from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.GoogleConfigFindFirstOrThrowArgs} query - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadFirstorThrowType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGoogleConfigReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.googleConfig.findFirstOrThrow(query);
}
exports.srvcGoogleConfigReadFirstorThrow = srvcGoogleConfigReadFirstorThrow;
/**
 * Finds and retrieves googleConfigs from a database based on specified criteria.
 *
 * @param {mongoPrisma.GoogleConfigFindManyArgs} query - An object containing search criteria and options for googleConfig retrieval.
 * @returns {Promise<srvcGoogleConfigReadManyType>} - A Promise that resolves to an array of googleConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGoogleConfigReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.googleConfig.findMany(query);
}
exports.srvcGoogleConfigReadMany = srvcGoogleConfigReadMany;
/**
 * Updates a googleConfig in a database based on the provided data.
 *
 * @param {mongoPrisma.GoogleConfigUpdateArgs} query - An object containing information for updating the googleConfig.
 * @returns {Promise<srvcGoogleConfigUpdateType>} - A Promise that resolves to the updated googleConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcGoogleConfigUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let googleConfig = await client.googleConfig.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "googleConfig_" + googleConfig.id, data: googleConfig }]);
        (0, index_1.srvcItemCacheByObject)([googleConfig.Item]);
    }
    return googleConfig;
}
exports.srvcGoogleConfigUpdate = srvcGoogleConfigUpdate;
/**
 * Updates googleConfigs in a database based on the provided data.
 *
 * @param {mongoPrisma.GoogleConfigUpdateManyArgs} query - An object containing information for updating the googleConfig.
 * @returns {Promise<srvcGoogleConfigUpdateManyType>} - A Promise that resolves to the updated googleConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcGoogleConfigUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.googleConfig.updateMany(query);
    let googleConfigs = await client.googleConfig.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        googleConfigs.map((googleConfig) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "googleConfig_" + googleConfig.id, data: googleConfig }]);
            (0, index_1.srvcItemCacheByObject)([googleConfig.Item]);
        });
    }
    return googleConfigs;
}
exports.srvcGoogleConfigUpdateMany = srvcGoogleConfigUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1nb29nbGVDb25maWcuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9zZXJ2aWNlcy9zcnZjLWdvb2dsZUNvbmZpZy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FBa0g7QUFFbEgsa0RBQXNEO0FBQ3RELHNDQUFrQztBQU9yQixRQUFBLG1CQUFtQixHQUFHO0lBQ2xDLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IsTUFBTSxFQUFFLElBQUk7S0FDWjtDQUNELENBQUM7QUFlRix5Q0FBeUM7QUFDekMsaUJBQWlCO0FBRWpCLElBQUksT0FBTyxHQUFHO0lBQ2IsSUFBSSxFQUFFLG1CQUFXO0NBQ2pCLENBQUM7QUFFRixTQUFnQixxQkFBcUIsQ0FBQyxJQUFTLEVBQUUsU0FBd0I7SUFDeEUsSUFBSSxDQUFDLElBQUksSUFBSSxTQUFTLEtBQUssUUFBUSxDQUFDLElBQUksU0FBUyxLQUFLLGFBQWEsRUFBRSxDQUFDO1FBQ3JFLElBQUEsNkJBQXFCLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztJQUNwQyxDQUFDO0lBQ0QsSUFBSSxJQUFJLElBQUksQ0FBQyxTQUFTLEtBQUssUUFBUSxJQUFJLFNBQVMsS0FBSyxhQUFhLENBQUMsRUFBRSxDQUFDO1FBQ3JFLElBQUEsNkJBQXFCLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztJQUNwQyxDQUFDO0FBQ0YsQ0FBQztBQVBELHNEQU9DO0FBRUQsU0FBZ0IsNkJBQTZCLENBQUMsYUFBeUM7SUFDdEYsSUFBSSxhQUFhLEVBQUUsQ0FBQztRQUNuQixhQUFhLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBMkIsRUFBRSxFQUFFO1lBQ2pELElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxZQUFZO3FCQUNoQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFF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