"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcCycleUpdateMany = exports.srvcCycleUpdate = exports.srvcCycleReadMany = exports.srvcCycleReadFirstorThrow = exports.srvcCycleReadFirst = exports.srvcCycleReadManyById = exports.srvcCycleReadById = exports.srvcCycleRead = exports.srvcCycleDeleteMany = exports.srvcCycleDelete = exports.srvcCycleCreateMany = exports.srvcCycleCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Schedules: true,
};
/**
 * Creates an cycle and an associated account in a database.
 *
 * @param {postgresPrisma.CycleCreateArgs} query - An object containing cycle and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created cycle.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcCycleCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let cycle = await client.cycle.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: cycle.id, data: cycle }]);
    return cycle;
}
exports.srvcCycleCreate = srvcCycleCreate;
/**
 * Creates an cycle and an associated account in a database.
 *
 * @param {postgresPrisma.CycleCreateManyArgs} query - An object containing cycle and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created cycle.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcCycleCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.cycle.createMany(query);
    let where = query.data;
    let cycles = await client.cycle.findMany({
        where: where,
        include: include
    });
    for (let cycle of cycles) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: cycle.id, data: cycle }]);
    }
    return cycles;
}
exports.srvcCycleCreateMany = srvcCycleCreateMany;
/**
 * Deletes an cycle, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.CycleDeleteArgs} query - An object containing information related to the cycle to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted cycle if successful.
 * @throws {Error} - If the cycle or associated entities are not found or the operation is not valid.
 */
async function srvcCycleDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let cycle = await client.cycle.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: cycle.id }]);
    return cycle;
}
exports.srvcCycleDelete = srvcCycleDelete;
/**
 * Deletes an cycle, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.CycleDeleteManyArgs} query - An object containing information related to the cycle to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted cycle if successful.
 * @throws {Error} - If the cycle or associated entities are not found or the operation is not valid.
 */
async function srvcCycleDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let cycles = await client.cycle.findMany({
        where: query.where,
        include: include
    });
    await client.cycle.deleteMany(query);
    for (let cycle of cycles) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: cycle.id }]);
    }
    return cycles;
}
exports.srvcCycleDeleteMany = srvcCycleDeleteMany;
/**
 * Finds and retrieves an cycle from a database based on specified criteria.
 *
 * @param {postgresPrisma.CycleFindUniqueArgs} query - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCycleRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.cycle.findUnique(query);
}
exports.srvcCycleRead = srvcCycleRead;
/**
 * Finds and retrieves an cycle from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCycleReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let cycle = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!cycle[0]) {
        cycle = await client.cycle.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (cycle) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: cycle }]);
        }
        return cycle;
    }
    return cycle[0];
}
exports.srvcCycleReadById = srvcCycleReadById;
/**
 * Finds and retrieves cycles from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCycleReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let cycles = [];
    await Promise.all(ids.map(async (id) => {
        let cycle = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!cycle[0]) {
            cycle = await client.cycle.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (cycle) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: cycle }]);
            }
            cycles.push(cycle);
        }
        else {
            cycles.push(cycle[0]);
        }
    }));
    return cycles;
}
exports.srvcCycleReadManyById = srvcCycleReadManyById;
/**
 * Finds and retrieves first cycle from a database based on specified criteria.
 *
 * @param {postgresPrisma.CycleFindFirstArgs} query - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCycleReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.cycle.findFirst(query);
}
exports.srvcCycleReadFirst = srvcCycleReadFirst;
/**
 * Finds and retrieves first cycle from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.CycleFindFirstOrThrowArgs} query - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCycleReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.cycle.findFirstOrThrow(query);
}
exports.srvcCycleReadFirstorThrow = srvcCycleReadFirstorThrow;
/**
 * Finds and retrieves cycles from a database based on specified criteria.
 *
 * @param {postgresPrisma.CycleFindManyArgs} query - An object containing search criteria and options for cycle retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of cycles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCycleReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.cycle.findMany(query);
}
exports.srvcCycleReadMany = srvcCycleReadMany;
/**
 * Updates a cycle in a database based on the provided data.
 *
 * @param {postgresPrisma.CycleUpdateArgs} query - An object containing information for updating the cycle.
 * @returns {Promise<Object>} - A Promise that resolves to the updated cycle if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcCycleUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let cycle = await client.cycle.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: cycle.id, data: cycle }]);
    return cycle;
}
exports.srvcCycleUpdate = srvcCycleUpdate;
/**
 * Updates cycles in a database based on the provided data.
 *
 * @param {postgresPrisma.CycleUpdateManyArgs} query - An object containing information for updating the cycle.
 * @returns {Promise<Object>} - A Promise that resolves to the updated cycle if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcCycleUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.cycle.updateMany(query);
    let cycles = await client.cycle.findMany({
        where: query.where,
        include: include
    });
    for (let cycle of cycles) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: cycle.id, data: cycle }]);
    }
    return cycles;
}
exports.srvcCycleUpdateMany = srvcCycleUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jeWNsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtY3ljbGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQUtyQyxJQUFJLE9BQU8sR0FBRztJQUNWLFNBQVMsRUFBRSxJQUFJO0NBQ2xCLENBQUE7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUFFLEtBQXFDLEVBQUUsVUFBc0M7SUFDbkgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxLQUFLLEdBQUcsTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQztRQUNyQyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLEtBQUssQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBQyxDQUFDLENBQUMsQ0FBQTtJQUN4RCxPQUFPLEtBQUssQ0FBQTtBQUNiLENBQUM7QUFSRCwwQ0FRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FBRSxLQUF5QyxFQUFFLFVBQXNDO0lBQzNILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDckMsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFDLElBQUksQ0FBQTtJQUMzQixJQUFJLE1BQU0sR0FBRyxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDO1FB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