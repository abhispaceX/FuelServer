"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcRoutineUpdateMany = exports.srvcRoutineUpdate = exports.srvcRoutineReadMany = exports.srvcRoutineReadFirstorThrow = exports.srvcRoutineReadFirst = exports.srvcRoutineReadManyById = exports.srvcRoutineReadById = exports.srvcRoutineRead = exports.srvcRoutineDeleteMany = exports.srvcRoutineDelete = exports.srvcRoutineCreateMany = exports.srvcRoutineCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    AutomationLogs: true,
    Scene: true,
    Schedule: true,
    Segment: true,
};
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: routine.id, data: routine }]);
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
        include: include
    });
    for (let routine of routines) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: routine.id, data: routine }]);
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: routine.id }]);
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
        include: include
    });
    await client.routine.deleteMany(query);
    for (let routine of routines) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: routine.id }]);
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let routine = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!routine[0]) {
        routine = await client.routine.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (routine) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: routine }]);
        }
        return routine;
    }
    return routine[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let routines = [];
    await Promise.all(ids.map(async (id) => {
        let routine = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!routine[0]) {
            routine = await client.routine.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (routine) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: routine }]);
            }
            routines.push(routine);
        }
        else {
            routines.push(routine[0]);
        }
    }));
    return routines;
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: routine.id, data: routine }]);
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
        include: include
    });
    for (let routine of routines) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: routine.id, data: routine }]);
    }
    return routines;
}
exports.srvcRoutineUpdateMany = srvcRoutineUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1yb3V0aW5lLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1yb3V0aW5lLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFLckMsSUFBSSxPQUFPLEdBQUc7SUFDVixjQUFjLEVBQUUsSUFBSTtJQUNwQixLQUFLLEVBQUUsSUFBSTtJQUNYLFFBQVEsRUFBRSxJQUFJO0lBQ2QsT0FBTyxFQUFFLElBQUk7Q0FDaEIsQ0FBQTtBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FBRSxLQUF1QyxFQUFFLFVBQXNDO0lBQ3ZILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUM7UUFDekMsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDNUQsT0FBTyxPQUFPLENBQUE7QUFDZixDQUFDO0FBUkQsOENBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUUsS0FBMkMsRUFBRSxVQUFzQztJQUMvSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3ZDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJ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