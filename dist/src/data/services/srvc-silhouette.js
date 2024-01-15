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
        data: query.data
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
        where: where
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
        where: query.where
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
        where: query.where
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
    return silhouette[0];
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let silhouettes = [];
    await Promise.all(ids.map(async (id) => {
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
    }));
    return silhouettes;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zaWxob3VldHRlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zaWxob3VldHRlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFLbEM7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUFFLEtBQXVDLEVBQUUsT0FBZ0M7SUFDcEgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFVBQVUsR0FBRyxNQUFNLE1BQU0sQ0FBQyxVQUFVLENBQUMsTUFBTSxDQUFDO1FBQy9DLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsVUFBVSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsVUFBVSxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQ2xFLE9BQU8sVUFBVSxDQUFBO0FBQ2xCLENBQUM7QUFQRCxvREFPQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx3QkFBd0IsQ0FBRSxLQUEyQyxFQUFFLE9BQWdDO0lBQzVILElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsTUFBTSxNQUFNLENBQUMsVUFBVSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUMxQyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFBO0lBQzNCLElBQUksV0FBVyxHQUFHLE1BQU0sTUFBTSxDQUFDLFVBQVUsQ0FBQyxRQUFRLENBQUM7UUFDbEQsS0FBSyxFQUFFLEtBQUs7S0FDWixDQUFDLENBQUM7SUFDSCxLQUFJLElBQUksVUFBVSxJQUFJLFdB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