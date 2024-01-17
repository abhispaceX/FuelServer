"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSessionConfigUpdateMany = exports.srvcSessionConfigUpdate = exports.srvcSessionConfigReadMany = exports.srvcSessionConfigReadFirstorThrow = exports.srvcSessionConfigReadFirst = exports.srvcSessionConfigReadManyById = exports.srvcSessionConfigReadById = exports.srvcSessionConfigRead = exports.srvcSessionConfigDeleteMany = exports.srvcSessionConfigDelete = exports.srvcSessionConfigCreateMany = exports.srvcSessionConfigCreate = exports.srvcSessionConfigCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Sessions: true,
};
function srvcSessionConfigCacheByObject(sessionConfigs) {
    if (sessionConfigs) {
        sessionConfigs.map((e) => {
            if (e?.id) {
                prisma_1.mongo.sessionConfig
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                })
                    .then((sessionConfig) => {
                    if (sessionConfig)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: sessionConfig.id, data: sessionConfig }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcSessionConfigCacheByObject = srvcSessionConfigCacheByObject;
/**
 * Creates an sessionConfig and an associated account in a database.
 *
 * @param {mongoPrisma.SessionConfigCreateArgs} query - An object containing sessionConfig and account data.
 * @returns {Promise<srvcSessionConfigCreateType>} - A Promise that resolves to the created sessionConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSessionConfigCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let sessionConfig = await client.sessionConfig.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: sessionConfig.id, data: sessionConfig }]);
    return sessionConfig;
}
exports.srvcSessionConfigCreate = srvcSessionConfigCreate;
/**
 * Creates an sessionConfig and an associated account in a database.
 *
 * @param {mongoPrisma.SessionConfigCreateManyArgs} query - An object containing sessionConfig and account data.
 * @returns {Promise<srvcSessionConfigCreateManyType>} - A Promise that resolves to the created sessionConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSessionConfigCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.sessionConfig.createMany(query);
    let where = query.data;
    let sessionConfigs = await client.sessionConfig.findMany({
        where: where,
        include: include,
    });
    for (let sessionConfig of sessionConfigs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: sessionConfig.id, data: sessionConfig }]);
    }
    return sessionConfigs;
}
exports.srvcSessionConfigCreateMany = srvcSessionConfigCreateMany;
/**
 * Deletes an sessionConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SessionConfigDeleteArgs} query - An object containing information related to the sessionConfig to be deleted.
 * @returns {Promise<srvcSessionConfigDeleteType>} - A Promise that resolves to the deleted sessionConfig if successful.
 * @throws {Error} - If the sessionConfig or associated entities are not found or the operation is not valid.
 */
async function srvcSessionConfigDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let sessionConfig = await client.sessionConfig.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: sessionConfig.id }]);
    return sessionConfig;
}
exports.srvcSessionConfigDelete = srvcSessionConfigDelete;
/**
 * Deletes an sessionConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SessionConfigDeleteManyArgs} query - An object containing information related to the sessionConfig to be deleted.
 * @returns {Promise<srvcSessionConfigDeleteManyType>} - A Promise that resolves to the deleted sessionConfig if successful.
 * @throws {Error} - If the sessionConfig or associated entities are not found or the operation is not valid.
 */
async function srvcSessionConfigDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let sessionConfigs = await client.sessionConfig.findMany({
        where: query.where,
        include: include,
    });
    await client.sessionConfig.deleteMany(query);
    for (let sessionConfig of sessionConfigs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: sessionConfig.id }]);
    }
    return sessionConfigs;
}
exports.srvcSessionConfigDeleteMany = srvcSessionConfigDeleteMany;
/**
 * Finds and retrieves an sessionConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionConfigFindUniqueArgs} query - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionConfigRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.sessionConfig.findUnique(query);
}
exports.srvcSessionConfigRead = srvcSessionConfigRead;
/**
 * Finds and retrieves an sessionConfig from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadByIdType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionConfigReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let sessionConfig = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!sessionConfig[0]) {
            sessionConfig = await client.sessionConfig.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (sessionConfig) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: sessionConfig }]);
            }
            return sessionConfig;
        }
        else {
            return sessionConfig[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcSessionConfigReadById = srvcSessionConfigReadById;
/**
 * Finds and retrieves sessionConfigs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadManyByIdType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionConfigReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let sessionConfigs = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let sessionConfig = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!sessionConfig[0]) {
                    sessionConfig = await client.sessionConfig.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (sessionConfig) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: sessionConfig }]);
                    }
                    sessionConfigs.push(sessionConfig);
                }
                else {
                    sessionConfigs.push(sessionConfig[0]);
                }
            }
            else {
                sessionConfigs.push(null);
            }
        }));
        return sessionConfigs;
    }
    else {
        return [null];
    }
}
exports.srvcSessionConfigReadManyById = srvcSessionConfigReadManyById;
/**
 * Finds and retrieves first sessionConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionConfigFindFirstArgs} query - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadFirstType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionConfigReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.sessionConfig.findFirst(query);
}
exports.srvcSessionConfigReadFirst = srvcSessionConfigReadFirst;
/**
 * Finds and retrieves first sessionConfig from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.SessionConfigFindFirstOrThrowArgs} query - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadFirstorThrowType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionConfigReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.sessionConfig.findFirstOrThrow(query);
}
exports.srvcSessionConfigReadFirstorThrow = srvcSessionConfigReadFirstorThrow;
/**
 * Finds and retrieves sessionConfigs from a database based on specified criteria.
 *
 * @param {mongoPrisma.SessionConfigFindManyArgs} query - An object containing search criteria and options for sessionConfig retrieval.
 * @returns {Promise<srvcSessionConfigReadManyType>} - A Promise that resolves to an array of sessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionConfigReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.sessionConfig.findMany(query);
}
exports.srvcSessionConfigReadMany = srvcSessionConfigReadMany;
/**
 * Updates a sessionConfig in a database based on the provided data.
 *
 * @param {mongoPrisma.SessionConfigUpdateArgs} query - An object containing information for updating the sessionConfig.
 * @returns {Promise<srvcSessionConfigUpdateType>} - A Promise that resolves to the updated sessionConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSessionConfigUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let sessionConfig = await client.sessionConfig.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: sessionConfig.id, data: sessionConfig }]);
    return sessionConfig;
}
exports.srvcSessionConfigUpdate = srvcSessionConfigUpdate;
/**
 * Updates sessionConfigs in a database based on the provided data.
 *
 * @param {mongoPrisma.SessionConfigUpdateManyArgs} query - An object containing information for updating the sessionConfig.
 * @returns {Promise<srvcSessionConfigUpdateManyType>} - A Promise that resolves to the updated sessionConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSessionConfigUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.sessionConfig.updateMany(query);
    let sessionConfigs = await client.sessionConfig.findMany({
        where: query.where,
        include: include,
    });
    for (let sessionConfig of sessionConfigs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: sessionConfig.id, data: sessionConfig }]);
    }
    return sessionConfigs;
}
exports.srvcSessionConfigUpdateMany = srvcSessionConfigUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZXNzaW9uQ29uZmlnLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZXNzaW9uQ29uZmlnLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFnQmxDLElBQUksT0FBTyxHQUFHO0lBQ2IsUUFBUSxFQUFFLElBQUk7Q0FDZCxDQUFDO0FBRUYsU0FBZ0IsOEJBQThCLENBQUMsY0FBMkM7SUFDekYsSUFBSSxjQUFjLEVBQUUsQ0FBQztRQUNwQixjQUFjLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBNEIsRUFBRSxFQUFFO1lBQ25ELElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxhQUFhO3FCQUNqQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtpQkFDRCxDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGFBQWEsRUFBRSxFQUFFO29CQUN2QixJQUFJLGFBQWE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGFBQWEsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3pGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFDO0FBakJELHdFQWlCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FBQyxLQUEwQyxFQUFFLE9BQWdDO0lBQ3pILElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENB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