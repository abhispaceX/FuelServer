"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcRecieptUpdateMany = exports.srvcRecieptUpdate = exports.srvcRecieptReadMany = exports.srvcRecieptReadFirstorThrow = exports.srvcRecieptReadFirst = exports.srvcRecieptReadManyById = exports.srvcRecieptReadById = exports.srvcRecieptRead = exports.srvcRecieptDeleteMany = exports.srvcRecieptDelete = exports.srvcRecieptCreateMany = exports.srvcRecieptCreate = exports.srvcRecieptCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Notification: {
        select: {
            id: true,
            message: true,
            receipientId: true,
        },
    },
};
function srvcRecieptCacheByObject(reciepts) {
    if (reciepts) {
        reciepts.map((e) => {
            if (e?.id) {
                prisma_1.mongo.reciept
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((reciept) => {
                    if (reciept)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "reciept_" + reciept.id, data: reciept }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "reciept_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcRecieptCacheByObject = srvcRecieptCacheByObject;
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "reciept_" + reciept.id, data: reciept }]);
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
        include: include,
    });
    for (let reciept of reciepts) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "reciept_" + reciept.id, data: reciept }]);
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "reciept_" + reciept.id }]);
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
        include: include,
    });
    await client.reciept.deleteMany(query);
    for (let reciept of reciepts) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "reciept_" + reciept.id }]);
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
        let reciept = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "reciept_" + id }]);
        if (!reciept[0]) {
            reciept = await client.reciept.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (reciept) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "reciept_" + id, data: reciept }]);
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
                let reciept = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "reciept_" + id }]);
                if (!reciept[0]) {
                    reciept = await client.reciept.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (reciept) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "reciept_" + id, data: reciept }]);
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
        return [null];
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "reciept_" + reciept.id, data: reciept }]);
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
        include: include,
    });
    for (let reciept of reciepts) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "reciept_" + reciept.id, data: reciept }]);
    }
    return reciepts;
}
exports.srvcRecieptUpdateMany = srvcRecieptUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1yZWNpZXB0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1yZWNpZXB0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFnQmxDLElBQUksT0FBTyxHQUFHO0lBQ2IsWUFBWSxFQUFFO1FBQ2IsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixPQUFPLEVBQUUsSUFBSTtZQUNiLFlBQVksRUFBRSxJQUFJO1NBQ2xCO0tBQ0Q7Q0FDRCxDQUFDO0FBRUYsU0FBZ0Isd0JBQXdCLENBQUMsUUFBZTtJQUN2RCxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQ2QsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ3ZCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxPQUFPO3FCQUNYLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLE9BQU8sRUFBRSxFQUFFO29CQUNqQixJQUFJLE9BQU87d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNwRixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsVUFBVSxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQzlELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFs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