"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcGoogleConfigUpdateMany = exports.srvcGoogleConfigUpdate = exports.srvcGoogleConfigReadMany = exports.srvcGoogleConfigReadFirstorThrow = exports.srvcGoogleConfigReadFirst = exports.srvcGoogleConfigReadManyById = exports.srvcGoogleConfigReadById = exports.srvcGoogleConfigRead = exports.srvcGoogleConfigDeleteMany = exports.srvcGoogleConfigDelete = exports.srvcGoogleConfigCreateMany = exports.srvcGoogleConfigCreate = exports.srvcGoogleConfigCacheByObject = exports.srvcGoogleConfigCache = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//googleConfig will have accurate data of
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1nb29nbGVDb25maWcuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWdvb2dsZUNvbmZpZy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FBcUc7QUFFckcsa0RBQXNEO0FBQ3RELHNDQUFrQztBQW9CbEMseUNBQXlDO0FBQ3pDLGlCQUFpQjtBQUVqQixJQUFJLE9BQU8sR0FBRztJQUNiLElBQUksRUFBRTtRQUNMLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixxQkFBcUIsRUFBRSxJQUFJO1lBQzNCLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsUUFBUSxFQUFFLElBQUk7WUFDZCxjQUFjLEVBQUUsSUFBSTtZQUNwQixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0Q7Q0FDRCxDQUFDO0FBRUYsU0FBZ0IscUJBQXFCLENBQUMsSUFBUyxFQUFFLFNBQXdCO0lBQ3hFLElBQUksQ0FBQyxJQUFJLElBQUksU0FBUyxLQUFLLFFBQVEsQ0FBQyxJQUFJLFNBQVMsS0FBSyxhQUFhLEVBQUUsQ0FBQztRQUNyRSxJQUFBLDZCQUFxQixFQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUM7SUFDcEMsQ0FBQztJQUNELElBQUksSUFBSSxJQUFJLENBQUMsU0FBUyxLQUFLLFFBQVEsSUFBSSxTQUFTLEtBQUssYUFBYSxDQUFDLEVBQUUsQ0FBQztRQUNyRSxJQUFBLDZCQUFxQixFQUFDLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUM7SUFDcEMsQ0FBQztBQUNGLENBQUM7QUFQRCxzREFPQztBQUVELFNBQWdCLDZCQUE2QixDQUFDLGFBQXlDO0lBQ3RGLElBQUksYUFBYSxFQUFFLENBQUM7UUFDbkIsYUFBYSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQTJCLEVBQUUsRUFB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