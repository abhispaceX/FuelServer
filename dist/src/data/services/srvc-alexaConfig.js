"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAlexaConfigUpdateMany = exports.srvcAlexaConfigUpdate = exports.srvcAlexaConfigReadMany = exports.srvcAlexaConfigReadFirstorThrow = exports.srvcAlexaConfigReadFirst = exports.srvcAlexaConfigReadManyById = exports.srvcAlexaConfigReadById = exports.srvcAlexaConfigRead = exports.srvcAlexaConfigDeleteMany = exports.srvcAlexaConfigDelete = exports.srvcAlexaConfigCreateMany = exports.srvcAlexaConfigCreate = exports.srvcAlexaConfigCacheByObject = exports.srvcAlexaConfigCache = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//alexaConfig will have accurate data of
// Notifications:
let include = {
    Item: {
        select: {
            id: true,
            name: true,
            itemTypeId: true,
            communicationPolicyId: true,
            isSecure: true,
            vendorId: true,
            organizationId: true,
            gatewayId: true,
        },
    },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hbGV4YUNvbmZpZy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWxleGFDb25maWcudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBQXFHO0FBRXJHLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFvQmxDLHdDQUF3QztBQUN4QyxpQkFBaUI7QUFFakIsSUFBSSxPQUFPLEdBQUc7SUFDYixJQUFJLEVBQUU7UUFDTCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsVUFBVSxFQUFFLElBQUk7WUFDaEIscUJBQXFCLEVBQUUsSUFBSTtZQUMzQixRQUFRLEVBQUUsSUFBSTtZQUNkLFFBQVEsRUFBRSxJQUFJO1lBQ2QsY0FBYyxFQUFFLElBQUk7WUFDcEIsU0FBUyxFQUFFLElBQUk7U0FDZjtLQUNEO0NBQ0QsQ0FBQztBQUVGLFNBQWdCLG9CQUFvQixDQUFDLElBQVMsRUFBRSxTQUF3QjtJQUN2RSxJQUFJLENBQUMsSUFBSSxJQUFJLFNBQVMsS0FBSyxRQUFRLENBQUMsSUFBSSxTQUFTLEtBQUssYUFBYSxFQUFFLENBQUM7UUFDckUsSUFBQSw2QkFBcUIsRUFBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO0lBQ3BDLENBQUM7SUFDRCxJQUFJLElBQUksSUFBSSxDQUFDLFNBQVMsS0FBSyxRQUFRLElBQUksU0FBUyxLQUFLLGFBQWEsQ0FBQyxFQUFFLENBQUM7UUFDckUsSUFBQSw2QkFBcUIsRUFBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO0lBQ3BDLENBQUM7QUFDRixDQUFDO0FBUEQsb0RBT0M7QUFFRCxTQUFnQiw0QkFBNEIsQ0FBQyxZQUFtQjtJQUMvRCxJQUFJLFlBQVksRUFBRSxDQUFDO1FBQ2xCLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZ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