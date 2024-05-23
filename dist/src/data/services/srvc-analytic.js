"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAnalyticUpdateMany = exports.srvcAnalyticUpdate = exports.srvcAnalyticReadMany = exports.srvcAnalyticReadFirstorThrow = exports.srvcAnalyticReadFirst = exports.srvcAnalyticReadManyById = exports.srvcAnalyticReadById = exports.srvcAnalyticRead = exports.srvcAnalyticDeleteMany = exports.srvcAnalyticDelete = exports.srvcAnalyticCreateMany = exports.srvcAnalyticCreate = exports.srvcAnalyticCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Dashboard: true,
    Queries: {
        select: {
            id: true,
        },
    },
};
function srvcAnalyticCacheByObject(analytics) {
    if (analytics) {
        analytics.map((e) => {
            if (e?.id) {
                prisma_1.mongo.analytic
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((analytic) => {
                    if (analytic)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "analytic_" + e.id, data: analytic }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "analytic_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcAnalyticCacheByObject = srvcAnalyticCacheByObject;
/**
 * Creates an analytic and an associated account in a database.
 *
 * @param {mongoPrisma.AnalyticCreateArgs} query - An object containing analytic and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created analytic.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAnalyticCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let analytic = await client.analytic.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "analytic_" + analytic.id, data: analytic }]);
    return analytic;
}
exports.srvcAnalyticCreate = srvcAnalyticCreate;
/**
 * Creates an analytic and an associated account in a database.
 *
 * @param {mongoPrisma.AnalyticCreateManyArgs} query - An object containing analytic and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created analytic.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAnalyticCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.analytic.createMany(query);
    let where = query.data;
    let analytics = await client.analytic.findMany({
        where: where,
        include: include,
    });
    for (let analytic of analytics) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "analytic_" + analytic.id, data: analytic }]);
    }
    return analytics;
}
exports.srvcAnalyticCreateMany = srvcAnalyticCreateMany;
/**
 * Deletes an analytic, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AnalyticDeleteArgs} query - An object containing information related to the analytic to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted analytic if successful.
 * @throws {Error} - If the analytic or associated entities are not found or the operation is not valid.
 */
async function srvcAnalyticDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let analytic = await client.analytic.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "analytic_" + analytic.id }]);
    return analytic;
}
exports.srvcAnalyticDelete = srvcAnalyticDelete;
/**
 * Deletes an analytic, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.AnalyticDeleteManyArgs} query - An object containing information related to the analytic to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted analytic if successful.
 * @throws {Error} - If the analytic or associated entities are not found or the operation is not valid.
 */
async function srvcAnalyticDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let analytics = await client.analytic.findMany({
        where: query.where,
        include: include,
    });
    await client.analytic.deleteMany(query);
    for (let analytic of analytics) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "analytic_" + analytic.id }]);
    }
    return analytics;
}
exports.srvcAnalyticDeleteMany = srvcAnalyticDeleteMany;
/**
 * Finds and retrieves an analytic from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindUniqueArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.analytic.findUnique(query);
}
exports.srvcAnalyticRead = srvcAnalyticRead;
/**
 * Finds and retrieves an analytic from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let analytic = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "analytic_" + id }]);
        if (!analytic[0]) {
            analytic = await client.analytic.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (analytic) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "analytic_" + id, data: analytic }]);
            }
            return analytic;
        }
        else {
            return analytic[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcAnalyticReadById = srvcAnalyticReadById;
/**
 * Finds and retrieves analytics from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let analytics = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let analytic = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "analytic_" + id }]);
                if (!analytic[0]) {
                    analytic = await client.analytic.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (analytic) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "analytic_" + id, data: analytic }]);
                    }
                    analytics.push(analytic);
                }
                else {
                    analytics.push(analytic[0]);
                }
            }
            else {
                analytics.push(null);
            }
        }));
        return analytics;
    }
    else {
        return [null];
    }
}
exports.srvcAnalyticReadManyById = srvcAnalyticReadManyById;
/**
 * Finds and retrieves first analytic from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindFirstArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.analytic.findFirst(query);
}
exports.srvcAnalyticReadFirst = srvcAnalyticReadFirst;
/**
 * Finds and retrieves first analytic from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.AnalyticFindFirstOrThrowArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.analytic.findFirstOrThrow(query);
}
exports.srvcAnalyticReadFirstorThrow = srvcAnalyticReadFirstorThrow;
/**
 * Finds and retrieves analytics from a database based on specified criteria.
 *
 * @param {mongoPrisma.AnalyticFindManyArgs} query - An object containing search criteria and options for analytic retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of analytics that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAnalyticReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.analytic.findMany(query);
}
exports.srvcAnalyticReadMany = srvcAnalyticReadMany;
/**
 * Updates a analytic in a database based on the provided data.
 *
 * @param {mongoPrisma.AnalyticUpdateArgs} query - An object containing information for updating the analytic.
 * @returns {Promise<Object>} - A Promise that resolves to the updated analytic if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAnalyticUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let analytic = await client.analytic.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "analytic_" + analytic.id, data: analytic }]);
    return analytic;
}
exports.srvcAnalyticUpdate = srvcAnalyticUpdate;
/**
 * Updates analytics in a database based on the provided data.
 *
 * @param {mongoPrisma.AnalyticUpdateManyArgs} query - An object containing information for updating the analytic.
 * @returns {Promise<Object>} - A Promise that resolves to the updated analytic if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAnalyticUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.analytic.updateMany(query);
    let analytics = await client.analytic.findMany({
        where: query.where,
        include: include,
    });
    for (let analytic of analytics) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "analytic_" + analytic.id, data: analytic }]);
    }
    return analytics;
}
exports.srvcAnalyticUpdateMany = srvcAnalyticUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hbmFseXRpYy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYW5hbHl0aWMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFrQztBQXFCbEMsSUFBSSxPQUFPLEdBQUc7SUFDYixTQUFTLEVBQUUsSUFBSTtJQUNmLE9BQU8sRUFBRTtRQUNSLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1NBQ1I7S0FDRDtDQUNELENBQUM7QUFFRixTQUFnQix5QkFBeUIsQ0FBQyxTQUFnQjtJQUN6RCxJQUFJLFNBQVMsRUFBRSxDQUFDO1FBQ2YsU0FBUyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ3hCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxRQUFRO3FCQUNaLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFFBQVEsRUFBRSxFQUFFO29CQUNsQixJQUFJLFFBQVE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFdBQVcsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNqRixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQy9ELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFsQkQsOERBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUFDLEtBQXFDLEVBQUUsT0FBZ0M7SUFDL0csSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxRQUFRLENBQUMsTUFBTSxDQUFDO1FBQzNDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxHQUFHLFFBQVEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUMvRSxPQUFPLFFBQVEsQ0FBQztBQUNqQixDQUFDO0FBUkQsZ0RBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsc0JBQXNCLENBQzNDLEtBQXlDLEVBQ3pDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN4QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFDO0lBQzVCLElBQUksU0FBUyxHQUFHLE1BQU0sTUFBTSxDQUFDLFFBQVEsQ0FBQyxRQUFRLENBQUM7UUFDOUMsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFLLElBQUksUUFBUSxJQUFJLFNBQVMsRUFBRSxDQUFDO1FBQ2hDLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxXQUFXLEdBQUcsUUFBUSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ2hGLENBQUM7SUFDRCxPQUFPLFNBQVMsQ0FBQztBQUNsQixDQUFDO0FBZkQsd0RBZUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsa0JBQWtCLENBQUMsS0FBcUMsRUFBRSxPQUFnQztJQUMvRyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLFFBQVEsQ0FBQyxNQUFNLENBQUM7UUFDM0MsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxXQUFXLEdBQUcsUUFBUSxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUNoRSxPQUFPLFFBQVEsQ0FBQztBQUNqQixDQUFDO0FBUkQsZ0RBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsc0JBQXNCLENBQzNDLEtBQXlDLEVBQ3pDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxTQUFTLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQztRQUM5QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN4QyxLQUFLLElBQUksUUFBUSxJQUFJLFNBQVMsRUFBRSxDQUFDO1FBQ2hDLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxXQUFXLEdBQUcsUUFBUSxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUNqRSxDQUFDO0lBQ0QsT0FBTyxTQUFTLENBQUM7QUFDbEIsQ0FBQztBQWRELHdEQWNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGdCQUFnQixDQUFDLEtBQXlDLEVBQUUsT0FBZ0M7SUFDakgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLFFBQVEsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDaEQsQ0FBQztBQUhELDRDQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUFDLEVBQVUsRUFBRSxPQUFnQztJQUN0RixJQUFJLEVBQUUsRUFBRSxDQUFDO1FBQ1IsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztRQUN2QyxJQUFJLFFBQVEsR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxXQUFXLEdBQUcsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQy9FLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUNsQixRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLFVBQVUsQ0FBQztnQkFDM0MsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxFQUFFO2lCQUNOO2dCQUNELE9BQU8sRUFBRSxPQUFPO2FBQ2hCLENBQUMsQ0FBQztZQUNILElBQUksUUFBUSxFQUFFLENBQUM7Z0JBQ2QsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFdBQVcsR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUN2RSxDQUFDO1lBQ0QsT0FBTyxRQUFRLENBQUM7UUFDakIsQ0FBQzthQUFNLENBQUM7WUFDUCxPQUFPLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNwQixDQUFDO0lBQ0YsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLElBQUksQ0FBQztJQUNiLENBQUM7QUFDRixDQUFDO0FBckJELG9EQXFCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx3QkFBd0IsQ0FBQyxHQUFhLEVBQUUsT0FBZ0M7SUFDN0YsSUFBSSxHQUFHLElBQUksR0FBRyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUMzQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO1FBQ3ZDLElBQUksU0FBUyxHQUFRLEVBQUUsQ0FBQztRQUN4QixNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQ2hCLEdBQUcsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO1lBQ3BCLElBQUksRUFBRSxFQUFFLENBQUM7Z0JBQ1IsSUFBSSxRQUFRLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDL0UsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUNsQixRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLFVBQVUsQ0FBQzt3QkFDM0MsS0FBSyxFQUFFOzRCQUNOLEVBQUUsRUFBRSxFQUFFO3lCQUNOO3dCQUNELE9BQU8sRUFBRSxPQUFPO3FCQUNoQixDQUFDLENBQUM7b0JBQ0gsSUFBSSxRQUFRLEVBQUUsQ0FBQzt3QkFDZCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxHQUFHLEVBQUUsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLENBQUMsQ0FBQyxDQUFDO29CQUN2RSxDQUFDO29CQUNELFNBQVMsQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUM7Z0JBQzFCLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxTQUFTLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUM3QixDQUFDO1lBQ0YsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDdEIsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUNGLENBQUM7UUFDRixPQUFPLFNBQVMsQ0FBQztJQUNsQixDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU8sQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUNmLENBQUM7QUFDRixDQUFDO0FBL0JELDREQStCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FDMUMsS0FBd0MsRUFDeEMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLFFBQVEsQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDL0MsQ0FBQztBQU5ELHNEQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDRCQUE0QixDQUNqRCxLQUErQyxFQUMvQyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE9BQU8sTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLGdCQUFnQixDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ3RELENBQUM7QUFORCxvRUFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxvQkFBb0IsQ0FDekMsS0FBdUMsRUFDdkMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLFFBQVEsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDOUMsQ0FBQztBQU5ELG9EQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUFDLEtBQXFDLEVBQUUsT0FBZ0M7SUFDL0csSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxRQUFRLENBQUMsTUFBTSxDQUFDO1FBQzNDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFdBQVcsR0FBRyxRQUFRLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDL0UsT0FBTyxRQUFRLENBQUM7QUFDakIsQ0FBQztBQVRELGdEQVNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHNCQUFzQixDQUMzQyxLQUF5QyxFQUN6QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE1BQU0sTUFBTSxDQUFDLFFBQVEsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDeEMsSUFBSSxTQUFTLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQztRQUM5QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLFFBQVEsSUFBSSxTQUFTLEVBQUUsQ0FBQztRQUNoQyxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxHQUFHLFFBQVEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUNoRixDQUFDO0lBQ0QsT0FBTyxTQUFTLENBQUM7QUFDbEIsQ0FBQztBQWRELHdEQWNDIn0=