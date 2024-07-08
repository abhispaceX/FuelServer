"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSilhouetteUpdateMany = exports.srvcSilhouetteUpdate = exports.srvcSilhouetteReadMany = exports.srvcSilhouetteReadFirstorThrow = exports.srvcSilhouetteReadFirst = exports.srvcSilhouetteReadManyById = exports.srvcSilhouetteReadById = exports.srvcSilhouetteRead = exports.srvcSilhouetteDeleteMany = exports.srvcSilhouetteDelete = exports.srvcSilhouetteCreateMany = exports.srvcSilhouetteCreate = exports.srvcSilhouetteCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
function srvcSilhouetteCacheByObject(silhouettes) {
    if (silhouettes) {
        silhouettes.map((e) => {
            if (e?.id) {
                prisma_1.mongo.silhouette
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                })
                    .then((silhouette) => {
                    if (silhouette)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "silhouette_" + silhouette.id, data: silhouette }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "silhouette_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcSilhouetteCacheByObject = srvcSilhouetteCacheByObject;
/**
 * Creates an silhouette and an associated account in a database.
 *
 * @param {mongoPrisma.SilhouetteCreateArgs} query - An object containing silhouette and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created silhouette.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSilhouetteCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let silhouette = await client.silhouette.create({
        data: query.data,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "silhouette_" + silhouette.id, data: silhouette }]);
    return silhouette;
}
exports.srvcSilhouetteCreate = srvcSilhouetteCreate;
/**
 * Creates an silhouette and an associated account in a database.
 *
 * @param {mongoPrisma.SilhouetteCreateManyArgs} query - An object containing silhouette and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created silhouette.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSilhouetteCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.silhouette.createMany(query);
    let where = query.data;
    let silhouettes = await client.silhouette.findMany({
        where: where,
    });
    for (let silhouette of silhouettes) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "silhouette_" + silhouette.id, data: silhouette }]);
    }
    return silhouettes;
}
exports.srvcSilhouetteCreateMany = srvcSilhouetteCreateMany;
/**
 * Deletes an silhouette, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SilhouetteDeleteArgs} query - An object containing information related to the silhouette to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted silhouette if successful.
 * @throws {Error} - If the silhouette or associated entities are not found or the operation is not valid.
 */
async function srvcSilhouetteDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let silhouette = await client.silhouette.delete({
        where: query.where,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "silhouette_" + silhouette.id }]);
    return silhouette;
}
exports.srvcSilhouetteDelete = srvcSilhouetteDelete;
/**
 * Deletes an silhouette, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.SilhouetteDeleteManyArgs} query - An object containing information related to the silhouette to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted silhouette if successful.
 * @throws {Error} - If the silhouette or associated entities are not found or the operation is not valid.
 */
async function srvcSilhouetteDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let silhouettes = await client.silhouette.findMany({
        where: query.where,
    });
    await client.silhouette.deleteMany(query);
    for (let silhouette of silhouettes) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "silhouette_" + silhouette.id }]);
    }
    return silhouettes;
}
exports.srvcSilhouetteDeleteMany = srvcSilhouetteDeleteMany;
/**
 * Finds and retrieves an silhouette from a database based on specified criteria.
 *
 * @param {mongoPrisma.SilhouetteFindUniqueArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSilhouetteRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.silhouette.findUnique(query);
}
exports.srvcSilhouetteRead = srvcSilhouetteRead;
/**
 * Finds and retrieves an silhouette from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSilhouetteReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let silhouette = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "silhouette_" + id }]);
        if (!silhouette[0]) {
            silhouette = await client.silhouette.findUnique({
                where: {
                    id: id,
                },
            });
            if (silhouette) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "silhouette_" + id, data: silhouette }]);
            }
            return silhouette;
        }
        else {
            return silhouette[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcSilhouetteReadById = srvcSilhouetteReadById;
/**
 * Finds and retrieves silhouettes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSilhouetteReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let silhouettes = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let silhouette = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "silhouette_" + id }]);
                if (!silhouette[0]) {
                    silhouette = await client.silhouette.findUnique({
                        where: {
                            id: id,
                        },
                    });
                    if (silhouette) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "silhouette_" + id, data: silhouette }]);
                    }
                    silhouettes.push(silhouette);
                }
                else {
                    silhouettes.push(silhouette[0]);
                }
            }
            else {
                silhouettes.push(null);
            }
        }));
        return silhouettes;
    }
    else {
        return [null];
    }
}
exports.srvcSilhouetteReadManyById = srvcSilhouetteReadManyById;
/**
 * Finds and retrieves first silhouette from a database based on specified criteria.
 *
 * @param {mongoPrisma.SilhouetteFindFirstArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSilhouetteReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.silhouette.findFirst(query);
}
exports.srvcSilhouetteReadFirst = srvcSilhouetteReadFirst;
/**
 * Finds and retrieves first silhouette from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.SilhouetteFindFirstOrThrowArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSilhouetteReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.silhouette.findFirstOrThrow(query);
}
exports.srvcSilhouetteReadFirstorThrow = srvcSilhouetteReadFirstorThrow;
/**
 * Finds and retrieves silhouettes from a database based on specified criteria.
 *
 * @param {mongoPrisma.SilhouetteFindManyArgs} query - An object containing search criteria and options for silhouette retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of silhouettes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSilhouetteReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.silhouette.findMany(query);
}
exports.srvcSilhouetteReadMany = srvcSilhouetteReadMany;
/**
 * Updates a silhouette in a database based on the provided data.
 *
 * @param {mongoPrisma.SilhouetteUpdateArgs} query - An object containing information for updating the silhouette.
 * @returns {Promise<Object>} - A Promise that resolves to the updated silhouette if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSilhouetteUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let silhouette = await client.silhouette.update({
        where: query.where,
        data: query.data,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "silhouette_" + silhouette.id, data: silhouette }]);
    return silhouette;
}
exports.srvcSilhouetteUpdate = srvcSilhouetteUpdate;
/**
 * Updates silhouettes in a database based on the provided data.
 *
 * @param {mongoPrisma.SilhouetteUpdateManyArgs} query - An object containing information for updating the silhouette.
 * @returns {Promise<Object>} - A Promise that resolves to the updated silhouette if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSilhouetteUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.silhouette.updateMany(query);
    let silhouettes = await client.silhouette.findMany({
        where: query.where,
    });
    for (let silhouette of silhouettes) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "silhouette_" + silhouette.id, data: silhouette }]);
    }
    return silhouettes;
}
exports.srvcSilhouetteUpdateMany = srvcSilhouetteUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zaWxob3VldHRlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvcmUvc2VydmljZXMvc3J2Yy1zaWxob3VldHRlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUE4QmxDLFNBQWdCLDJCQUEyQixDQUFDLFdBQWtCO0lBQzdELElBQUksV0FBVyxFQUFFLENBQUM7UUFDakIsV0FBVyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzFCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxVQUFVO3FCQUNkLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO2lCQUNELENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsVUFBVSxFQUFFLEVBQUU7b0JBQ3BCLElBQUksVUFBVTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsYUFBYSxHQUFHLFVBQVUsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFVBQVUsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ2hHLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxhQUFhLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDakUsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWpCRCxrRUFpQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsb0JBQW9CLENBQ3pDLEtBQXVDLEVBQ3ZDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFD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