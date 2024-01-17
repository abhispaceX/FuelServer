"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSilhouetteUpdateMany = exports.srvcSilhouetteUpdate = exports.srvcSilhouetteReadMany = exports.srvcSilhouetteReadFirstorThrow = exports.srvcSilhouetteReadFirst = exports.srvcSilhouetteReadManyById = exports.srvcSilhouetteReadById = exports.srvcSilhouetteRead = exports.srvcSilhouetteDeleteMany = exports.srvcSilhouetteDelete = exports.srvcSilhouetteCreateMany = exports.srvcSilhouetteCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: silhouette.id, data: silhouette }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: silhouette.id, data: silhouette }]);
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
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: silhouette.id }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: silhouette.id }]);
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
        let silhouette = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!silhouette[0]) {
            silhouette = await client.silhouette.findUnique({
                where: {
                    id: id,
                },
            });
            if (silhouette) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: silhouette }]);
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
                let silhouette = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!silhouette[0]) {
                    silhouette = await client.silhouette.findUnique({
                        where: {
                            id: id,
                        },
                    });
                    if (silhouette) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: silhouette }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: silhouette.id, data: silhouette }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: silhouette.id, data: silhouette }]);
    }
    return silhouettes;
}
exports.srvcSilhouetteUpdateMany = srvcSilhouetteUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zaWxob3VldHRlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zaWxob3VldHRlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFHbEM7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUFDLEtBQXVDLEVBQUUsT0FBZ0M7SUFDbkgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFVBQVUsR0FBRyxNQUFNLE1BQU0sQ0FBQyxVQUFVLENBQUMsTUFBTSxDQUFDO1FBQy9DLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsVUFBVSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsVUFBVSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ3JFLE9BQU8sVUFBVSxDQUFDO0FBQ25CLENBQUM7QUFQRCxvREFPQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx3QkFBd0IsQ0FBQyxLQUEyQyxFQUFFLE9BQWdDO0lBQzNILElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsTUFBTSxNQUFNLENBQUMsVUFBVSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUMxQyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFDO0lBQzVCLElBQUksV0FBVyxHQUFHLE1BQU0sTUFBTSxDQUFDLFVBQVUsQ0FBQyxRQUFRLENBQUM7UUFDbEQsS0FBSyxFQUFFLEtBQUs7S0FDWixDQUFDLENBQUM7SUFDSCxLQUFLLElBQUksVUFBVSxJQUFJLFdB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