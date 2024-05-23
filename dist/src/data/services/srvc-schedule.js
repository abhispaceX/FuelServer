"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcScheduleUpdateMany = exports.srvcScheduleUpdate = exports.srvcScheduleReadMany = exports.srvcScheduleReadFirstorThrow = exports.srvcScheduleReadFirst = exports.srvcScheduleReadManyById = exports.srvcScheduleReadById = exports.srvcScheduleRead = exports.srvcScheduleDeleteMany = exports.srvcScheduleDelete = exports.srvcScheduleCreateMany = exports.srvcScheduleCreate = exports.srvcScheduleCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ActionSequences: {
        select: {
            id: true,
            ActionId: true,
        },
    },
    Cycle: true,
    Routines: true,
};
function srvcScheduleCacheByObject(schedules) {
    if (schedules) {
        schedules.map((e) => {
            if (e?.id) {
                prisma_1.postgres.schedule
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((schedule) => {
                    if (schedule)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "schedule_" + schedule.id, data: schedule }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "schedule_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcScheduleCacheByObject = srvcScheduleCacheByObject;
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "schedule_" + schedule.id, data: schedule }]);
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
        include: include,
    });
    for (let schedule of schedules) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "schedule_" + schedule.id, data: schedule }]);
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "schedule_" + schedule.id }]);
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
        include: include,
    });
    await client.schedule.deleteMany(query);
    for (let schedule of schedules) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "schedule_" + schedule.id }]);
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let schedule = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "schedule_" + id }]);
        if (!schedule[0]) {
            schedule = await client.schedule.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (schedule) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "schedule_" + id, data: schedule }]);
            }
            return schedule;
        }
        else {
            return schedule[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let schedules = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let schedule = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "schedule_" + id }]);
                if (!schedule[0]) {
                    schedule = await client.schedule.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (schedule) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "schedule_" + id, data: schedule }]);
                    }
                    schedules.push(schedule);
                }
                else {
                    schedules.push(schedule[0]);
                }
            }
            else {
                schedules.push(null);
            }
        }));
        return schedules;
    }
    else {
        return [null];
    }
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "schedule_" + schedule.id, data: schedule }]);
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
        include: include,
    });
    for (let schedule of schedules) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "schedule_" + schedule.id, data: schedule }]);
    }
    return schedules;
}
exports.srvcScheduleUpdateMany = srvcScheduleUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zY2hlZHVsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc2NoZWR1bGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQWdCckMsSUFBSSxPQUFPLEdBQUc7SUFDYixlQUFlLEVBQUU7UUFDaEIsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0Q7SUFDRCxLQUFLLEVBQUUsSUFBSTtJQUNYLFFBQVEsRUFBRSxJQUFJO0NBQ2QsQ0FBQztBQUVGLFNBQWdCLHlCQUF5QixDQUFDLFNBQWdCO0lBQ3pELElBQUksU0FBUyxFQUFFLENBQUM7UUFDZixTQUFTLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDeEIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxRQUFRO3FCQUNmLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFFBQVEsRUFBRSxFQUFFO29CQUNsQixJQUFJLFFBQVE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFdBQVcsR0FBRyxRQUFRLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUN4RixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQy9ELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFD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