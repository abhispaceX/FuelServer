"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcScheduleUpdateMany = exports.srvcScheduleUpdate = exports.srvcScheduleReadMany = exports.srvcScheduleReadFirstorThrow = exports.srvcScheduleReadFirst = exports.srvcScheduleReadManyById = exports.srvcScheduleReadById = exports.srvcScheduleRead = exports.srvcScheduleDeleteMany = exports.srvcScheduleDelete = exports.srvcScheduleCreateMany = exports.srvcScheduleCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ActionSequences: true,
    Cycle: true,
    Routines: true,
};
/**
 * Creates an schedule and an associated account in a database.
 *
 * @param {postgresPrisma.ScheduleCreateArgs} query - An object containing schedule and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created schedule.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcScheduleCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let schedule = await client.schedule.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: schedule.id, data: schedule }]);
    return schedule;
}
exports.srvcScheduleCreate = srvcScheduleCreate;
/**
 * Creates an schedule and an associated account in a database.
 *
 * @param {postgresPrisma.ScheduleCreateManyArgs} query - An object containing schedule and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created schedule.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcScheduleCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.schedule.createMany(query);
    let where = query.data;
    let schedules = await client.schedule.findMany({
        where: where,
        include: include
    });
    for (let schedule of schedules) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: schedule.id, data: schedule }]);
    }
    return schedules;
}
exports.srvcScheduleCreateMany = srvcScheduleCreateMany;
/**
 * Deletes an schedule, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ScheduleDeleteArgs} query - An object containing information related to the schedule to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted schedule if successful.
 * @throws {Error} - If the schedule or associated entities are not found or the operation is not valid.
 */
async function srvcScheduleDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let schedule = await client.schedule.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: schedule.id }]);
    return schedule;
}
exports.srvcScheduleDelete = srvcScheduleDelete;
/**
 * Deletes an schedule, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ScheduleDeleteManyArgs} query - An object containing information related to the schedule to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted schedule if successful.
 * @throws {Error} - If the schedule or associated entities are not found or the operation is not valid.
 */
async function srvcScheduleDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let schedules = await client.schedule.findMany({
        where: query.where,
        include: include
    });
    await client.schedule.deleteMany(query);
    for (let schedule of schedules) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: schedule.id }]);
    }
    return schedules;
}
exports.srvcScheduleDeleteMany = srvcScheduleDeleteMany;
/**
 * Finds and retrieves an schedule from a database based on specified criteria.
 *
 * @param {postgresPrisma.ScheduleFindUniqueArgs} query - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcScheduleRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.schedule.findUnique(query);
}
exports.srvcScheduleRead = srvcScheduleRead;
/**
 * Finds and retrieves an schedule from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcScheduleReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let schedule = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!schedule[0]) {
        schedule = await client.schedule.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (schedule) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: schedule }]);
        }
        return schedule;
    }
    return schedule[0];
}
exports.srvcScheduleReadById = srvcScheduleReadById;
/**
 * Finds and retrieves schedules from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcScheduleReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let schedules = [];
    await Promise.all(ids.map(async (id) => {
        let schedule = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!schedule[0]) {
            schedule = await client.schedule.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (schedule) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: schedule }]);
            }
            schedules.push(schedule);
        }
        else {
            schedules.push(schedule[0]);
        }
    }));
    return schedules;
}
exports.srvcScheduleReadManyById = srvcScheduleReadManyById;
/**
 * Finds and retrieves first schedule from a database based on specified criteria.
 *
 * @param {postgresPrisma.ScheduleFindFirstArgs} query - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcScheduleReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.schedule.findFirst(query);
}
exports.srvcScheduleReadFirst = srvcScheduleReadFirst;
/**
 * Finds and retrieves first schedule from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ScheduleFindFirstOrThrowArgs} query - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcScheduleReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.schedule.findFirstOrThrow(query);
}
exports.srvcScheduleReadFirstorThrow = srvcScheduleReadFirstorThrow;
/**
 * Finds and retrieves schedules from a database based on specified criteria.
 *
 * @param {postgresPrisma.ScheduleFindManyArgs} query - An object containing search criteria and options for schedule retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of schedules that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcScheduleReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.schedule.findMany(query);
}
exports.srvcScheduleReadMany = srvcScheduleReadMany;
/**
 * Updates a schedule in a database based on the provided data.
 *
 * @param {postgresPrisma.ScheduleUpdateArgs} query - An object containing information for updating the schedule.
 * @returns {Promise<Object>} - A Promise that resolves to the updated schedule if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcScheduleUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let schedule = await client.schedule.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: schedule.id, data: schedule }]);
    return schedule;
}
exports.srvcScheduleUpdate = srvcScheduleUpdate;
/**
 * Updates schedules in a database based on the provided data.
 *
 * @param {postgresPrisma.ScheduleUpdateManyArgs} query - An object containing information for updating the schedule.
 * @returns {Promise<Object>} - A Promise that resolves to the updated schedule if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcScheduleUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.schedule.updateMany(query);
    let schedules = await client.schedule.findMany({
        where: query.where,
        include: include
    });
    for (let schedule of schedules) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: schedule.id, data: schedule }]);
    }
    return schedules;
}
exports.srvcScheduleUpdateMany = srvcScheduleUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zY2hlZHVsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc2NoZWR1bGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQUtyQyxJQUFJLE9BQU8sR0FBRztJQUNWLGVBQWUsRUFBRSxJQUFJO0lBQ3JCLEtBQUssRUFBRSxJQUFJO0lBQ1gsUUFBUSxFQUFFLElBQUk7Q0FDakIsQ0FBQTtBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxrQkFBa0IsQ0FBRSxLQUF3QyxFQUFFLFVBQXNDO0lBQ3pILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLFFBQVEsQ0FBQyxNQUFNLENBQUM7UUFDM0MsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxRQUFRLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDOUQsT0FBTyxRQUFRLENBQUE7QUFDaEIsQ0FBQztBQVJELGdEQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHNCQUFzQixDQUFFLEtBQTRDLEVBQUUsVUFBc0M7SUFDakksSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN4QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFBO0lBQzNCLElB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