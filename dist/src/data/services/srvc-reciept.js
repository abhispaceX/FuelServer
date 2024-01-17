"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcRecieptUpdateMany = exports.srvcRecieptUpdate = exports.srvcRecieptReadMany = exports.srvcRecieptReadFirstorThrow = exports.srvcRecieptReadFirst = exports.srvcRecieptReadManyById = exports.srvcRecieptReadById = exports.srvcRecieptRead = exports.srvcRecieptDeleteMany = exports.srvcRecieptDelete = exports.srvcRecieptCreateMany = exports.srvcRecieptCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Notification: true,
};
/**
 * Creates an reciept and an associated account in a database.
 *
 * @param {mongoPrisma.RecieptCreateArgs} query - An object containing reciept and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created reciept.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcRecieptCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let reciept = await client.reciept.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: reciept.id, data: reciept }]);
    return reciept;
}
exports.srvcRecieptCreate = srvcRecieptCreate;
/**
 * Creates an reciept and an associated account in a database.
 *
 * @param {mongoPrisma.RecieptCreateManyArgs} query - An object containing reciept and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created reciept.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcRecieptCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.reciept.createMany(query);
    let where = query.data;
    let reciepts = await client.reciept.findMany({
        where: where,
        include: include
    });
    for (let reciept of reciepts) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: reciept.id, data: reciept }]);
    }
    return reciepts;
}
exports.srvcRecieptCreateMany = srvcRecieptCreateMany;
/**
 * Deletes an reciept, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.RecieptDeleteArgs} query - An object containing information related to the reciept to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted reciept if successful.
 * @throws {Error} - If the reciept or associated entities are not found or the operation is not valid.
 */
async function srvcRecieptDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let reciept = await client.reciept.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: reciept.id }]);
    return reciept;
}
exports.srvcRecieptDelete = srvcRecieptDelete;
/**
 * Deletes an reciept, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.RecieptDeleteManyArgs} query - An object containing information related to the reciept to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted reciept if successful.
 * @throws {Error} - If the reciept or associated entities are not found or the operation is not valid.
 */
async function srvcRecieptDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let reciepts = await client.reciept.findMany({
        where: query.where,
        include: include
    });
    await client.reciept.deleteMany(query);
    for (let reciept of reciepts) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: reciept.id }]);
    }
    return reciepts;
}
exports.srvcRecieptDeleteMany = srvcRecieptDeleteMany;
/**
 * Finds and retrieves an reciept from a database based on specified criteria.
 *
 * @param {mongoPrisma.RecieptFindUniqueArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRecieptRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.reciept.findUnique(query);
}
exports.srvcRecieptRead = srvcRecieptRead;
/**
 * Finds and retrieves an reciept from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRecieptReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let reciept = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!reciept[0]) {
            reciept = await client.reciept.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (reciept) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: reciept }]);
            }
            return reciept;
        }
        else {
            return reciept[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcRecieptReadById = srvcRecieptReadById;
/**
 * Finds and retrieves reciepts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRecieptReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let reciepts = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let reciept = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!reciept[0]) {
                    reciept = await client.reciept.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (reciept) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: reciept }]);
                    }
                    reciepts.push(reciept);
                }
                else {
                    reciepts.push(reciept[0]);
                }
            }
            else {
                reciepts.push(null);
            }
        }));
        return reciepts;
    }
    else {
        return null;
    }
}
exports.srvcRecieptReadManyById = srvcRecieptReadManyById;
/**
 * Finds and retrieves first reciept from a database based on specified criteria.
 *
 * @param {mongoPrisma.RecieptFindFirstArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRecieptReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.reciept.findFirst(query);
}
exports.srvcRecieptReadFirst = srvcRecieptReadFirst;
/**
 * Finds and retrieves first reciept from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.RecieptFindFirstOrThrowArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRecieptReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.reciept.findFirstOrThrow(query);
}
exports.srvcRecieptReadFirstorThrow = srvcRecieptReadFirstorThrow;
/**
 * Finds and retrieves reciepts from a database based on specified criteria.
 *
 * @param {mongoPrisma.RecieptFindManyArgs} query - An object containing search criteria and options for reciept retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of reciepts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRecieptReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.reciept.findMany(query);
}
exports.srvcRecieptReadMany = srvcRecieptReadMany;
/**
 * Updates a reciept in a database based on the provided data.
 *
 * @param {mongoPrisma.RecieptUpdateArgs} query - An object containing information for updating the reciept.
 * @returns {Promise<Object>} - A Promise that resolves to the updated reciept if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcRecieptUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let reciept = await client.reciept.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: reciept.id, data: reciept }]);
    return reciept;
}
exports.srvcRecieptUpdate = srvcRecieptUpdate;
/**
 * Updates reciepts in a database based on the provided data.
 *
 * @param {mongoPrisma.RecieptUpdateManyArgs} query - An object containing information for updating the reciept.
 * @returns {Promise<Object>} - A Promise that resolves to the updated reciept if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcRecieptUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.reciept.updateMany(query);
    let reciepts = await client.reciept.findMany({
        where: query.where,
        include: include
    });
    for (let reciept of reciepts) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: reciept.id, data: reciept }]);
    }
    return reciepts;
}
exports.srvcRecieptUpdateMany = srvcRecieptUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1yZWNpZXB0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1yZWNpZXB0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFLbEMsSUFBSSxPQUFPLEdBQUc7SUFDVixZQUFZLEVBQUUsSUFBSTtDQUNyQixDQUFBO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUFFLEtBQW9DLEVBQUUsT0FBZ0M7SUFDOUcsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzVELE9BQU8sT0FBTyxDQUFBO0FBQ2YsQ0FBQztBQVJELDhDQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFFLEtBQXdDLEVBQUUsT0FBZ0M7SUFDdEgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3ZDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENBQUE7SUFDM0IsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FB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