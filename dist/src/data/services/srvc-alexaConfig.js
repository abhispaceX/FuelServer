"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAlexaConfigUpdateMany = exports.srvcAlexaConfigUpdate = exports.srvcAlexaConfigReadMany = exports.srvcAlexaConfigReadFirstorThrow = exports.srvcAlexaConfigReadFirst = exports.srvcAlexaConfigReadManyById = exports.srvcAlexaConfigReadById = exports.srvcAlexaConfigRead = exports.srvcAlexaConfigDeleteMany = exports.srvcAlexaConfigDelete = exports.srvcAlexaConfigCreateMany = exports.srvcAlexaConfigCreate = exports.srvcAlexaConfigCacheByObject = exports.srvcAlexaConfigCache = exports.alexaConfigInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.alexaConfigInclude = {
    select: {
        id: true,
        itemId: true,
    },
};
//alexaConfig will have accurate data of
// Notifications:
let include = {
    Item: index_1.itemInclude,
};
function srvcAlexaConfigCache(data, operation) {
    if ((data && operation === "CREATE") || operation === "CREATE_MANY") {
        (0, index_1.srvcItemCacheByObject)([data.item]);
    }
    if (data && (operation === "UPDATE" || operation === "UPDATE_MANY")) {
        (0, index_1.srvcItemCacheByObject)([data.item]);
    }
}
exports.srvcAlexaConfigCache = srvcAlexaConfigCache;
function srvcAlexaConfigCacheByObject(alexaConfigs) {
    if (alexaConfigs) {
        alexaConfigs.map((e) => {
            if (e?.id) {
                prisma_1.mongo.alexaConfig
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((alexaConfig) => {
                    if (alexaConfig)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "alexaConfig_" + e.id, data: alexaConfig }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "alexaConfig_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcAlexaConfigCacheByObject = srvcAlexaConfigCacheByObject;
/**
 * Creates an alexaConfig and an associated account in a database.
 *
 * @param {mongoPrisma.AlexaConfigCreateArgs} query - An object containing alexaConfig and account data.
 * @returns {Promise<srvcAlexaConfigCreateType>} - A Promise that resolves to the created alexaConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAlexaConfigCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let alexaConfig = await client.alexaConfig.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "alexaConfig_" + alexaConfig.id, data: alexaConfig }]);
        (0, index_1.srvcItemCacheByObject)([alexaConfig.Item]);
    }
    return alexaConfig;
}
exports.srvcAlexaConfigCreate = srvcAlexaConfigCreate;
/**
 * Creates an alexaConfig and an associated account in a database.
 *
 * @param {mongoPrisma.AlexaConfigCreateManyArgs} query - An object containing alexaConfig and account data.
 * @returns {Promise<srvcAlexaConfigCreateManyType>} - A Promise that resolves to the created alexaConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAlexaConfigCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.alexaConfig.createMany(query);
    let where = query.data;
    let alexaConfigs = await client.alexaConfig.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        alexaConfigs.map((alexaConfig) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "alexaConfig_" + alexaConfig.id, data: alexaConfig }]);
            (0, index_1.srvcItemCacheByObject)([alexaConfig.Item]);
        });
    }
    return alexaConfigs;
}
exports.srvcAlexaConfigCreateMany = srvcAlexaConfigCreateMany;
/**
 * Deletes an alexaConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AlexaConfigDeleteArgs} query - An object containing information related to the alexaConfig to be deleted.
 * @returns {Promise<srvcAlexaConfigDeleteType>} - A Promise that resolves to the deleted alexaConfig if successful.
 * @throws {Error} - If the alexaConfig or associated entities are not found or the operation is not valid.
 */
async function srvcAlexaConfigDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let alexaConfig = await client.alexaConfig.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "alexaConfig_" + alexaConfig.id }]);
        (0, index_1.srvcItemCacheByObject)([alexaConfig.Item]);
    }
    return alexaConfig;
}
exports.srvcAlexaConfigDelete = srvcAlexaConfigDelete;
/**
 * Deletes an alexaConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AlexaConfigDeleteManyArgs} query - An object containing information related to the alexaConfig to be deleted.
 * @returns {Promise<srvcAlexaConfigDeleteManyType>} - A Promise that resolves to the deleted alexaConfig if successful.
 * @throws {Error} - If the alexaConfig or associated entities are not found or the operation is not valid.
 */
async function srvcAlexaConfigDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let alexaConfigs = await client.alexaConfig.findMany({
        where: query.where,
        include: include,
    });
    await client.alexaConfig.deleteMany(query);
    if (!mongoTx) {
        alexaConfigs.map((alexaConfig) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "alexaConfig_" + alexaConfig.id }]);
            (0, index_1.srvcItemCacheByObject)([alexaConfig.Item]);
        });
    }
    return alexaConfigs;
}
exports.srvcAlexaConfigDeleteMany = srvcAlexaConfigDeleteMany;
/**
 * Finds and retrieves an alexaConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.AlexaConfigFindUniqueArgs} query - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAlexaConfigRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.alexaConfig.findUnique(query);
}
exports.srvcAlexaConfigRead = srvcAlexaConfigRead;
/**
 * Finds and retrieves an alexaConfig from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadByIdType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAlexaConfigReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let alexaConfig = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "alexaConfig_" + id }]);
        if (!alexaConfig[0]) {
            alexaConfig = await client.alexaConfig.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (alexaConfig) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "alexaConfig_" + id, data: alexaConfig }]);
            }
            return alexaConfig;
        }
        else {
            return alexaConfig[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcAlexaConfigReadById = srvcAlexaConfigReadById;
/**
 * Finds and retrieves alexaConfigs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadManyByIdType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAlexaConfigReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let alexaConfigs = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let alexaConfig = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "alexaConfig_" + id }]);
                if (!alexaConfig[0]) {
                    alexaConfig = await client.alexaConfig.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (alexaConfig) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "alexaConfig_" + id, data: alexaConfig }]);
                    }
                    alexaConfigs.push(alexaConfig);
                }
                else {
                    alexaConfigs.push(alexaConfig[0]);
                }
            }
            else {
                alexaConfigs.push(null);
            }
        }));
        return alexaConfigs;
    }
    else {
        return [null];
    }
}
exports.srvcAlexaConfigReadManyById = srvcAlexaConfigReadManyById;
/**
 * Finds and retrieves first alexaConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.AlexaConfigFindFirstArgs} query - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadFirstType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAlexaConfigReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.alexaConfig.findFirst(query);
}
exports.srvcAlexaConfigReadFirst = srvcAlexaConfigReadFirst;
/**
 * Finds and retrieves first alexaConfig from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.AlexaConfigFindFirstOrThrowArgs} query - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadFirstorThrowType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAlexaConfigReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.alexaConfig.findFirstOrThrow(query);
}
exports.srvcAlexaConfigReadFirstorThrow = srvcAlexaConfigReadFirstorThrow;
/**
 * Finds and retrieves alexaConfigs from a database based on specified criteria.
 *
 * @param {mongoPrisma.AlexaConfigFindManyArgs} query - An object containing search criteria and options for alexaConfig retrieval.
 * @returns {Promise<srvcAlexaConfigReadManyType>} - A Promise that resolves to an array of alexaConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAlexaConfigReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.alexaConfig.findMany(query);
}
exports.srvcAlexaConfigReadMany = srvcAlexaConfigReadMany;
/**
 * Updates a alexaConfig in a database based on the provided data.
 *
 * @param {mongoPrisma.AlexaConfigUpdateArgs} query - An object containing information for updating the alexaConfig.
 * @returns {Promise<srvcAlexaConfigUpdateType>} - A Promise that resolves to the updated alexaConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAlexaConfigUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let alexaConfig = await client.alexaConfig.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "alexaConfig_" + alexaConfig.id, data: alexaConfig }]);
        (0, index_1.srvcItemCacheByObject)([alexaConfig.Item]);
    }
    return alexaConfig;
}
exports.srvcAlexaConfigUpdate = srvcAlexaConfigUpdate;
/**
 * Updates alexaConfigs in a database based on the provided data.
 *
 * @param {mongoPrisma.AlexaConfigUpdateManyArgs} query - An object containing information for updating the alexaConfig.
 * @returns {Promise<srvcAlexaConfigUpdateManyType>} - A Promise that resolves to the updated alexaConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAlexaConfigUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.alexaConfig.updateMany(query);
    let alexaConfigs = await client.alexaConfig.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        alexaConfigs.map((alexaConfig) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "alexaConfig_" + alexaConfig.id, data: alexaConfig }]);
            (0, index_1.srvcItemCacheByObject)([alexaConfig.Item]);
        });
    }
    return alexaConfigs;
}
exports.srvcAlexaConfigUpdateMany = srvcAlexaConfigUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hbGV4YUNvbmZpZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWxleGFDb25maWcudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBQWtIO0FBRWxILGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFPckIsUUFBQSxrQkFBa0IsR0FBRztJQUNqQyxNQUFNLEVBQUU7UUFDUCxFQUFFLEVBQUUsSUFBSTtRQUNSLE1BQU0sRUFBRSxJQUFJO0tBQ1o7Q0FDRCxDQUFDO0FBZUYsd0NBQXdDO0FBQ3hDLGlCQUFpQjtBQUVqQixJQUFJLE9BQU8sR0FBRztJQUNiLElBQUksRUFBRSxtQkFBVztDQUNqQixDQUFDO0FBRUYsU0FBZ0Isb0JBQW9CLENBQUMsSUFBUyxFQUFFLFNBQXdCO0lBQ3ZFLElBQUksQ0FBQyxJQUFJLElBQUksU0FBUyxLQUFLLFFBQVEsQ0FBQyxJQUFJLFNBQVMsS0FBSyxhQUFhLEVBQUUsQ0FBQztRQUNyRSxJQUFBLDZCQUFxQixFQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUM7SUFDcEMsQ0FBQztJQUNELElBQUksSUFBSSxJQUFJLENBQUMsU0FBUyxLQUFLLFFBQVEsSUFBSSxTQUFTLEtBQUssYUFBYSxDQUFDLEVBQUUsQ0FBQztRQUNyRSxJQUFBLDZCQUFxQixFQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUM7SUFDcEMsQ0FBQztBQUNGLENBQUM7QUFQRCxvREFPQztBQUVELFNBQWdCLDRCQUE0QixDQUFDLFlBQW1CO0lBQy9ELElBQUksWUFBWSxFQUFFLENBQUM7UUFDbEIsWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzNCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxXQUFXO3FCQUNmLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JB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