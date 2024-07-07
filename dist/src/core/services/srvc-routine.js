"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcRoutineUpdateMany = exports.srvcRoutineUpdate = exports.srvcRoutineReadMany = exports.srvcRoutineReadFirstorThrow = exports.srvcRoutineReadFirst = exports.srvcRoutineReadManyById = exports.srvcRoutineReadById = exports.srvcRoutineRead = exports.srvcRoutineDeleteMany = exports.srvcRoutineDelete = exports.srvcRoutineCreateMany = exports.srvcRoutineCreate = exports.srvcRoutineCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    AutomationLogs: true,
    Scene: true,
    Schedule: true,
    Segment: index_1.segmentInclude,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1yb3V0aW5lLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvcmUvc2VydmljZXMvc3J2Yy1yb3V0aW5lLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUFxRjtBQUNyRixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBa0NyQyxJQUFJLE9BQU8sR0FBRztJQUNiLGNBQWMsRUFBRSxJQUFJO0lBQ3BCLEtBQUssRUFBRSxJQUFJO0lBQ1gsUUFBUSxFQUFFLElBQUk7SUFDZCxPQUFPLEVBQUUsc0JBQWM7Q0FDdkIsQ0FBQztBQUVGLFNBQWdCLHdCQUF3QixDQUFDLFFBQWU7SUFDdkQsSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUNkLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN2QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLE9BQU87cUJBQ2QsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7b0JBQ2pCLElBQUksT0FBTzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsVUFBVSxHQUFHLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3BGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxVQUFVLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDOUQsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCw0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