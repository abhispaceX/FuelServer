"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcRoutineUpdateMany = exports.srvcRoutineUpdate = exports.srvcRoutineReadMany = exports.srvcRoutineReadFirstorThrow = exports.srvcRoutineReadFirst = exports.srvcRoutineReadManyById = exports.srvcRoutineReadById = exports.srvcRoutineRead = exports.srvcRoutineDeleteMany = exports.srvcRoutineDelete = exports.srvcRoutineCreateMany = exports.srvcRoutineCreate = exports.srvcRoutineCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    AutomationLogs: true,
    Scene: true,
    Schedule: true,
    Segment: {
        select: {
            id: true,
            name: true,
            spaceId: true,
            projectId: true,
        },
    },
};
function srvcRoutineCacheByObject(routines) {
    if (routines) {
        routines.map((e) => {
            if (e?.id) {
                prisma_1.postgres.routine
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((routine) => {
                    if (routine)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "routine_" + routine.id, data: routine }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "routine_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcRoutineCacheByObject = srvcRoutineCacheByObject;
/**
 * Creates an routine and an associated account in a database.
 *
 * @param {postgresPrisma.RoutineCreateArgs} query - An object containing routine and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created routine.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcRoutineCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let routine = await client.routine.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "routine_" + routine.id, data: routine }]);
    return routine;
}
exports.srvcRoutineCreate = srvcRoutineCreate;
/**
 * Creates an routine and an associated account in a database.
 *
 * @param {postgresPrisma.RoutineCreateManyArgs} query - An object containing routine and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created routine.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcRoutineCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.routine.createMany(query);
    let where = query.data;
    let routines = await client.routine.findMany({
        where: where,
        include: include,
    });
    for (let routine of routines) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "routine_" + routine.id, data: routine }]);
    }
    return routines;
}
exports.srvcRoutineCreateMany = srvcRoutineCreateMany;
/**
 * Deletes an routine, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.RoutineDeleteArgs} query - An object containing information related to the routine to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted routine if successful.
 * @throws {Error} - If the routine or associated entities are not found or the operation is not valid.
 */
async function srvcRoutineDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let routine = await client.routine.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "routine_" + routine.id }]);
    return routine;
}
exports.srvcRoutineDelete = srvcRoutineDelete;
/**
 * Deletes an routine, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.RoutineDeleteManyArgs} query - An object containing information related to the routine to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted routine if successful.
 * @throws {Error} - If the routine or associated entities are not found or the operation is not valid.
 */
async function srvcRoutineDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let routines = await client.routine.findMany({
        where: query.where,
        include: include,
    });
    await client.routine.deleteMany(query);
    for (let routine of routines) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "routine_" + routine.id }]);
    }
    return routines;
}
exports.srvcRoutineDeleteMany = srvcRoutineDeleteMany;
/**
 * Finds and retrieves an routine from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoutineFindUniqueArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoutineRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.routine.findUnique(query);
}
exports.srvcRoutineRead = srvcRoutineRead;
/**
 * Finds and retrieves an routine from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoutineReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let routine = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "routine_" + id }]);
        if (!routine[0]) {
            routine = await client.routine.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (routine) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "routine_" + id, data: routine }]);
            }
            return routine;
        }
        else {
            return routine[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcRoutineReadById = srvcRoutineReadById;
/**
 * Finds and retrieves routines from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoutineReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let routines = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let routine = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "routine_" + id }]);
                if (!routine[0]) {
                    routine = await client.routine.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (routine) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "routine_" + id, data: routine }]);
                    }
                    routines.push(routine);
                }
                else {
                    routines.push(routine[0]);
                }
            }
            else {
                routines.push(null);
            }
        }));
        return routines;
    }
    else {
        return [null];
    }
}
exports.srvcRoutineReadManyById = srvcRoutineReadManyById;
/**
 * Finds and retrieves first routine from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoutineFindFirstArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoutineReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.routine.findFirst(query);
}
exports.srvcRoutineReadFirst = srvcRoutineReadFirst;
/**
 * Finds and retrieves first routine from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.RoutineFindFirstOrThrowArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoutineReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.routine.findFirstOrThrow(query);
}
exports.srvcRoutineReadFirstorThrow = srvcRoutineReadFirstorThrow;
/**
 * Finds and retrieves routines from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoutineFindManyArgs} query - An object containing search criteria and options for routine retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of routines that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoutineReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.routine.findMany(query);
}
exports.srvcRoutineReadMany = srvcRoutineReadMany;
/**
 * Updates a routine in a database based on the provided data.
 *
 * @param {postgresPrisma.RoutineUpdateArgs} query - An object containing information for updating the routine.
 * @returns {Promise<Object>} - A Promise that resolves to the updated routine if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcRoutineUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let routine = await client.routine.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "routine_" + routine.id, data: routine }]);
    return routine;
}
exports.srvcRoutineUpdate = srvcRoutineUpdate;
/**
 * Updates routines in a database based on the provided data.
 *
 * @param {postgresPrisma.RoutineUpdateManyArgs} query - An object containing information for updating the routine.
 * @returns {Promise<Object>} - A Promise that resolves to the updated routine if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcRoutineUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.routine.updateMany(query);
    let routines = await client.routine.findMany({
        where: query.where,
        include: include,
    });
    for (let routine of routines) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "routine_" + routine.id, data: routine }]);
    }
    return routines;
}
exports.srvcRoutineUpdateMany = srvcRoutineUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1yb3V0aW5lLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1yb3V0aW5lLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFrQ3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsY0FBYyxFQUFFLElBQUk7SUFDcEIsS0FBSyxFQUFFLElBQUk7SUFDWCxRQUFRLEVBQUUsSUFBSTtJQUNkLE9BQU8sRUFBRTtRQUNSLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixPQUFPLEVBQUUsSUFBSTtZQUNiLFNBQVMsRUFBRSxJQUFJO1NBQ2Y7S0FDRDtDQUNELENBQUM7QUFFRixTQUFnQix3QkFBd0IsQ0FBQyxRQUFlO0lBQ3ZELElBQUksUUFBUSxFQUFFLENBQUM7UUFDZCxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDdkIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxPQUFPO3FCQUNkLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLE9BQU8sRUFBRSxFQUFFO29CQUNqQixJQUFJLE9BQU87d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNwRixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsVUFBVSxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFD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