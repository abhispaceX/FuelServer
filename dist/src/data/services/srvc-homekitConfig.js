"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcHomekitConfigUpdateMany = exports.srvcHomekitConfigUpdate = exports.srvcHomekitConfigReadMany = exports.srvcHomekitConfigReadFirstorThrow = exports.srvcHomekitConfigReadFirst = exports.srvcHomekitConfigReadManyById = exports.srvcHomekitConfigReadById = exports.srvcHomekitConfigRead = exports.srvcHomekitConfigDeleteMany = exports.srvcHomekitConfigDelete = exports.srvcHomekitConfigCreateMany = exports.srvcHomekitConfigCreate = exports.srvcHomekitConfigCacheByObject = exports.srvcHomekitConfigCache = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//homekitConfig will have accurate data of
// Notifications:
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
    },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1ob21la2l0Q29uZmlnLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1ob21la2l0Q29uZmlnLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLG1DQUFxRztBQUVyRyxrREFBc0Q7QUFDdEQsc0NBQWtDO0FBb0JsQywwQ0FBMEM7QUFDMUMsaUJBQWlCO0FBRWpCLElBQUksT0FBTyxHQUFHO0lBQ2IsSUFBSSxFQUFFO1FBQ0wsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLHFCQUFxQixFQUFFLElBQUk7WUFDM0IsVUFBVSxFQUFFLElBQUk7WUFDaEIsUUFBUSxFQUFFLElBQUk7WUFDZCxRQUFRLEVBQUUsSUFBSTtZQUNkLGNBQWMsRUFBRSxJQUFJO1lBQ3BCLFNBQVMsRUFBRSxJQUFJO1NBQ2Y7S0FDRDtDQUNELENBQUM7QUFFRixTQUFnQixzQkFBc0IsQ0FBQyxJQUFTLEVBQUUsU0FBd0I7SUFDekUsSUFBSSxDQUFDLElBQUksSUFBSSxTQUFTLEtBQUssUUFBUSxDQUFDLElBQUksU0FBUyxLQUFLLGFBQWEsRUFBRSxDQUFDO1FBQ3JFLElBQUEsNkJBQXFCLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztJQUNwQyxDQUFDO0lBQ0QsSUFBSSxJQUFJLElBQUksQ0FBQyxTQUFTLEtBQUssUUFBUSxJQUFJLFNBQVMsS0FBSyxhQUFhLENBQUMsRUFBRSxDQUFDO1FBQ3JFLElBQUEsNkJBQXFCLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztJQUNwQyxDQUFDO0FBQ0YsQ0FBQztBQVBELHdEQU9DO0FBRUQsU0FBZ0IsOEJBQThCLENBQUMsY0FBMkM7SUFDekYsSUFBSSxjQUFjLEVBQUUsQ0FBQztRQUNwQixjQUFjLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBNEIsRUFBRSxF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