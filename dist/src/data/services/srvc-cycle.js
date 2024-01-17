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
        include: include,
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
        include: include,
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
        include: include,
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
        include: include,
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let cycle = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!cycle[0]) {
            cycle = await client.cycle.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (cycle) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: cycle }]);
            }
            return cycle;
        }
        else {
            return cycle[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let cycles = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let cycle = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!cycle[0]) {
                    cycle = await client.cycle.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (cycle) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: cycle }]);
                    }
                    cycles.push(cycle);
                }
                else {
                    cycles.push(cycle[0]);
                }
            }
            else {
                cycles.push(null);
            }
        }));
        return cycles;
    }
    else {
        return [null];
    }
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
        include: include,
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
        include: include,
    });
    for (let cycle of cycles) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: cycle.id, data: cycle }]);
    }
    return cycles;
}
exports.srvcCycleUpdateMany = srvcCycleUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jeWNsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtY3ljbGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQUdyQyxJQUFJLE9BQU8sR0FBRztJQUNiLFNBQVMsRUFBRSxJQUFJO0NBQ2YsQ0FBQztBQUVGOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxlQUFlLENBQUMsS0FBcUMsRUFBRSxVQUFzQztJQUNsSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLEtBQUssR0FBRyxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDO1FBQ3JDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsS0FBSyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQzNELE9BQU8sS0FBSyxDQUFDO0FBQ2QsQ0FBQztBQVJELDBDQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFDLEtBQXlDLEVBQUUsVUFBc0M7SUFDMUgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUNyQyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFDO0lBQzVCLElBQUksTUFBTSxHQUFHLE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxRQUFRLENBQUM7UUFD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