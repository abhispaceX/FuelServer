"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcHomekitConfigUpdateMany = exports.srvcHomekitConfigUpdate = exports.srvcHomekitConfigReadMany = exports.srvcHomekitConfigReadFirstorThrow = exports.srvcHomekitConfigReadFirst = exports.srvcHomekitConfigReadManyById = exports.srvcHomekitConfigReadById = exports.srvcHomekitConfigRead = exports.srvcHomekitConfigDeleteMany = exports.srvcHomekitConfigDelete = exports.srvcHomekitConfigCreateMany = exports.srvcHomekitConfigCreate = exports.srvcHomekitConfigCacheByObject = exports.srvcHomekitConfigCache = exports.homeKitConfigInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.homeKitConfigInclude = {
    select: {
        id: true,
        itemId: true,
    },
};
//homekitConfig will have accurate data of
// Notifications:
let include = {
    Item: index_1.itemInclude,
};
function srvcHomekitConfigCache(data, operation) {
    if ((data && operation === "CREATE") || operation === "CREATE_MANY") {
        (0, index_1.srvcItemCacheByObject)([data.item]);
    }
    if (data && (operation === "UPDATE" || operation === "UPDATE_MANY")) {
        (0, index_1.srvcItemCacheByObject)([data.item]);
    }
}
exports.srvcHomekitConfigCache = srvcHomekitConfigCache;
function srvcHomekitConfigCacheByObject(homekitConfigs) {
    if (homekitConfigs) {
        homekitConfigs.map((e) => {
            if (e?.id) {
                prisma_1.mongo.homekitConfig
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((homekitConfig) => {
                    if (homekitConfig)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "homekitConfig_" + e.id, data: homekitConfig }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "homekitConfig_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcHomekitConfigCacheByObject = srvcHomekitConfigCacheByObject;
/**
 * Creates an homekitConfig and an associated account in a database.
 *
 * @param {mongoPrisma.HomekitConfigCreateArgs} query - An object containing homekitConfig and account data.
 * @returns {Promise<srvcHomekitConfigCreateType>} - A Promise that resolves to the created homekitConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcHomekitConfigCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let homekitConfig = await client.homekitConfig.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "homekitConfig_" + homekitConfig.id, data: homekitConfig }]);
        (0, index_1.srvcItemCacheByObject)([homekitConfig.Item]);
    }
    return homekitConfig;
}
exports.srvcHomekitConfigCreate = srvcHomekitConfigCreate;
/**
 * Creates an homekitConfig and an associated account in a database.
 *
 * @param {mongoPrisma.HomekitConfigCreateManyArgs} query - An object containing homekitConfig and account data.
 * @returns {Promise<srvcHomekitConfigCreateManyType>} - A Promise that resolves to the created homekitConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcHomekitConfigCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.homekitConfig.createMany(query);
    let where = query.data;
    let homekitConfigs = await client.homekitConfig.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        homekitConfigs.map((homekitConfig) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "homekitConfig_" + homekitConfig.id, data: homekitConfig }]);
            (0, index_1.srvcItemCacheByObject)([homekitConfig.Item]);
        });
    }
    return homekitConfigs;
}
exports.srvcHomekitConfigCreateMany = srvcHomekitConfigCreateMany;
/**
 * Deletes an homekitConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.HomekitConfigDeleteArgs} query - An object containing information related to the homekitConfig to be deleted.
 * @returns {Promise<srvcHomekitConfigDeleteType>} - A Promise that resolves to the deleted homekitConfig if successful.
 * @throws {Error} - If the homekitConfig or associated entities are not found or the operation is not valid.
 */
async function srvcHomekitConfigDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let homekitConfig = await client.homekitConfig.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "homekitConfig_" + homekitConfig.id }]);
        (0, index_1.srvcItemCacheByObject)([homekitConfig.Item]);
    }
    return homekitConfig;
}
exports.srvcHomekitConfigDelete = srvcHomekitConfigDelete;
/**
 * Deletes an homekitConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.HomekitConfigDeleteManyArgs} query - An object containing information related to the homekitConfig to be deleted.
 * @returns {Promise<srvcHomekitConfigDeleteManyType>} - A Promise that resolves to the deleted homekitConfig if successful.
 * @throws {Error} - If the homekitConfig or associated entities are not found or the operation is not valid.
 */
async function srvcHomekitConfigDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let homekitConfigs = await client.homekitConfig.findMany({
        where: query.where,
        include: include,
    });
    await client.homekitConfig.deleteMany(query);
    if (!mongoTx) {
        homekitConfigs.map((homekitConfig) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "homekitConfig_" + homekitConfig.id }]);
            (0, index_1.srvcItemCacheByObject)([homekitConfig.Item]);
        });
    }
    return homekitConfigs;
}
exports.srvcHomekitConfigDeleteMany = srvcHomekitConfigDeleteMany;
/**
 * Finds and retrieves an homekitConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.HomekitConfigFindUniqueArgs} query - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcHomekitConfigRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.homekitConfig.findUnique(query);
}
exports.srvcHomekitConfigRead = srvcHomekitConfigRead;
/**
 * Finds and retrieves an homekitConfig from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadByIdType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcHomekitConfigReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let homekitConfig = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "homekitConfig_" + id }]);
        if (!homekitConfig[0]) {
            homekitConfig = await client.homekitConfig.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (homekitConfig) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "homekitConfig_" + id, data: homekitConfig }]);
            }
            return homekitConfig;
        }
        else {
            return homekitConfig[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcHomekitConfigReadById = srvcHomekitConfigReadById;
/**
 * Finds and retrieves homekitConfigs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadManyByIdType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcHomekitConfigReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let homekitConfigs = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let homekitConfig = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "homekitConfig_" + id }]);
                if (!homekitConfig[0]) {
                    homekitConfig = await client.homekitConfig.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (homekitConfig) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "homekitConfig_" + id, data: homekitConfig }]);
                    }
                    homekitConfigs.push(homekitConfig);
                }
                else {
                    homekitConfigs.push(homekitConfig[0]);
                }
            }
            else {
                homekitConfigs.push(null);
            }
        }));
        return homekitConfigs;
    }
    else {
        return [null];
    }
}
exports.srvcHomekitConfigReadManyById = srvcHomekitConfigReadManyById;
/**
 * Finds and retrieves first homekitConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.HomekitConfigFindFirstArgs} query - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadFirstType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcHomekitConfigReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.homekitConfig.findFirst(query);
}
exports.srvcHomekitConfigReadFirst = srvcHomekitConfigReadFirst;
/**
 * Finds and retrieves first homekitConfig from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.HomekitConfigFindFirstOrThrowArgs} query - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadFirstorThrowType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcHomekitConfigReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.homekitConfig.findFirstOrThrow(query);
}
exports.srvcHomekitConfigReadFirstorThrow = srvcHomekitConfigReadFirstorThrow;
/**
 * Finds and retrieves homekitConfigs from a database based on specified criteria.
 *
 * @param {mongoPrisma.HomekitConfigFindManyArgs} query - An object containing search criteria and options for homekitConfig retrieval.
 * @returns {Promise<srvcHomekitConfigReadManyType>} - A Promise that resolves to an array of homekitConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcHomekitConfigReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.homekitConfig.findMany(query);
}
exports.srvcHomekitConfigReadMany = srvcHomekitConfigReadMany;
/**
 * Updates a homekitConfig in a database based on the provided data.
 *
 * @param {mongoPrisma.HomekitConfigUpdateArgs} query - An object containing information for updating the homekitConfig.
 * @returns {Promise<srvcHomekitConfigUpdateType>} - A Promise that resolves to the updated homekitConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcHomekitConfigUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let homekitConfig = await client.homekitConfig.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "homekitConfig_" + homekitConfig.id, data: homekitConfig }]);
        (0, index_1.srvcItemCacheByObject)([homekitConfig.Item]);
    }
    return homekitConfig;
}
exports.srvcHomekitConfigUpdate = srvcHomekitConfigUpdate;
/**
 * Updates homekitConfigs in a database based on the provided data.
 *
 * @param {mongoPrisma.HomekitConfigUpdateManyArgs} query - An object containing information for updating the homekitConfig.
 * @returns {Promise<srvcHomekitConfigUpdateManyType>} - A Promise that resolves to the updated homekitConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcHomekitConfigUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.homekitConfig.updateMany(query);
    let homekitConfigs = await client.homekitConfig.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        homekitConfigs.map((homekitConfig) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "homekitConfig_" + homekitConfig.id, data: homekitConfig }]);
            (0, index_1.srvcItemCacheByObject)([homekitConfig.Item]);
        });
    }
    return homekitConfigs;
}
exports.srvcHomekitConfigUpdateMany = srvcHomekitConfigUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1ob21la2l0Q29uZmlnLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1ob21la2l0Q29uZmlnLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLG1DQUFrSDtBQUVsSCxrREFBc0Q7QUFDdEQsc0NBQWtDO0FBT3JCLFFBQUEsb0JBQW9CLEdBQUc7SUFDbkMsTUFBTSxFQUFFO1FBQ1AsRUFBRSxFQUFFLElBQUk7UUFDUixNQUFNLEVBQUUsSUFBSTtLQUNaO0NBQ0QsQ0FBQztBQWVGLDBDQUEwQztBQUMxQyxpQkFBaUI7QUFFakIsSUFBSSxPQUFPLEdBQUc7SUFDYixJQUFJLEVBQUUsbUJBQVc7Q0FDakIsQ0FBQztBQUVGLFNBQWdCLHNCQUFzQixDQUFDLElBQVMsRUFBRSxTQUF3QjtJQUN6RSxJQUFJLENBQUMsSUFBSSxJQUFJLFNBQVMsS0FBSyxRQUFRLENBQUMsSUFBSSxTQUFTLEtBQUssYUFBYSxFQUFFLENBQUM7UUFDckUsSUFBQSw2QkFBcUIsRUFBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO0lBQ3BDLENBQUM7SUFDRCxJQUFJLElBQUksSUFBSSxDQUFDLFNBQVMsS0FBSyxRQUFRLElBQUksU0FBUyxLQUFLLGFBQWEsQ0FBQyxFQUFFLENBQUM7UUFDckUsSUFBQSw2QkFBcUIsRUFBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO0lBQ3BDLENBQUM7QUFDRixDQUFDO0FBUEQsd0RBT0M7QUFFRCxTQUFnQiw4QkFBOEIsQ0FBQyxjQUEyQztJQUN6RixJQUFJLGNBQWMsRUFBRSxDQUFDO1FBQ3BCLGNBQWMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUE0QixFQUFFLEVBQUU7WUFDbkQsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLGFBQWE7cUJBQ2pCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVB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