"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcCycleUpdateMany = exports.srvcCycleUpdate = exports.srvcCycleReadMany = exports.srvcCycleReadFirstorThrow = exports.srvcCycleReadFirst = exports.srvcCycleReadManyById = exports.srvcCycleReadById = exports.srvcCycleRead = exports.srvcCycleDeleteMany = exports.srvcCycleDelete = exports.srvcCycleCreateMany = exports.srvcCycleCreate = exports.srvcCycleCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Schedules: true,
};
function srvcCycleCacheByObject(cycles) {
    if (cycles) {
        cycles.map((e) => {
            if (e?.id) {
                prisma_1.postgres.cycle
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((cycle) => {
                    if (cycle)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "cycle_" + cycle.id, data: cycle }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "cycle_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcCycleCacheByObject = srvcCycleCacheByObject;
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "cycle_" + cycle.id, data: cycle }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "cycle_" + cycle.id, data: cycle }]);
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
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "cycle_" + cycle.id }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "cycle_" + cycle.id }]);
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
        let cycle = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "cycle_" + id }]);
        if (!cycle[0]) {
            cycle = await client.cycle.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (cycle) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "cycle_" + id, data: cycle }]);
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
                let cycle = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "cycle_" + id }]);
                if (!cycle[0]) {
                    cycle = await client.cycle.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (cycle) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "cycle_" + id, data: cycle }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "cycle_" + cycle.id, data: cycle }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "cycle_" + cycle.id, data: cycle }]);
    }
    return cycles;
}
exports.srvcCycleUpdateMany = srvcCycleUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jeWNsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL3NlcnZpY2VzL3NydmMtY3ljbGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQWdCckMsSUFBSSxPQUFPLEdBQUc7SUFDYixTQUFTLEVBQUUsSUFBSTtDQUNmLENBQUM7QUFFRixTQUFnQixzQkFBc0IsQ0FBQyxNQUFhO0lBQ25ELElBQUksTUFBTSxFQUFFLENBQUM7UUFDWixNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDckIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxLQUFLO3FCQUNaLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLEtBQUssRUFBRSxFQUFFO29CQUNmLElBQUksS0FBSzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsUUFBUSxHQUFHLEtBQUssQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzVFLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxRQUFRLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDNUQsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCx3REFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUFDLEtBQXFDLEVBQUUsVUFBc0M7SUFDbEgsSUFBSSxNQUFNLEdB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