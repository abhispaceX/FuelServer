"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcEventUpdateMany = exports.srvcEventUpdate = exports.srvcEventReadMany = exports.srvcEventReadFirstorThrow = exports.srvcEventReadFirst = exports.srvcEventReadManyById = exports.srvcEventReadById = exports.srvcEventRead = exports.srvcEventDeleteMany = exports.srvcEventDelete = exports.srvcEventCreateMany = exports.srvcEventCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ActionSequence: true,
    Condition: true,
    EventType: true,
    Triggers: true,
};
/**
 * Creates an event and an associated account in a database.
 *
 * @param {postgresPrisma.EventCreateArgs} query - An object containing event and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created event.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcEventCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let event = await client.event.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: event.id, data: event }]);
    return event;
}
exports.srvcEventCreate = srvcEventCreate;
/**
 * Creates an event and an associated account in a database.
 *
 * @param {postgresPrisma.EventCreateManyArgs} query - An object containing event and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created event.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcEventCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.event.createMany(query);
    let where = query.data;
    let events = await client.event.findMany({
        where: where,
        include: include,
    });
    for (let event of events) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: event.id, data: event }]);
    }
    return events;
}
exports.srvcEventCreateMany = srvcEventCreateMany;
/**
 * Deletes an event, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.EventDeleteArgs} query - An object containing information related to the event to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted event if successful.
 * @throws {Error} - If the event or associated entities are not found or the operation is not valid.
 */
async function srvcEventDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let event = await client.event.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: event.id }]);
    return event;
}
exports.srvcEventDelete = srvcEventDelete;
/**
 * Deletes an event, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.EventDeleteManyArgs} query - An object containing information related to the event to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted event if successful.
 * @throws {Error} - If the event or associated entities are not found or the operation is not valid.
 */
async function srvcEventDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let events = await client.event.findMany({
        where: query.where,
        include: include,
    });
    await client.event.deleteMany(query);
    for (let event of events) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: event.id }]);
    }
    return events;
}
exports.srvcEventDeleteMany = srvcEventDeleteMany;
/**
 * Finds and retrieves an event from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventFindUniqueArgs} query - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.event.findUnique(query);
}
exports.srvcEventRead = srvcEventRead;
/**
 * Finds and retrieves an event from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let event = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!event[0]) {
            event = await client.event.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (event) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: event }]);
            }
            return event;
        }
        else {
            return event[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcEventReadById = srvcEventReadById;
/**
 * Finds and retrieves events from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let events = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let event = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!event[0]) {
                    event = await client.event.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (event) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: event }]);
                    }
                    events.push(event);
                }
                else {
                    events.push(event[0]);
                }
            }
            else {
                events.push(null);
            }
        }));
        return events;
    }
    else {
        return [null];
    }
}
exports.srvcEventReadManyById = srvcEventReadManyById;
/**
 * Finds and retrieves first event from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventFindFirstArgs} query - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.event.findFirst(query);
}
exports.srvcEventReadFirst = srvcEventReadFirst;
/**
 * Finds and retrieves first event from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.EventFindFirstOrThrowArgs} query - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.event.findFirstOrThrow(query);
}
exports.srvcEventReadFirstorThrow = srvcEventReadFirstorThrow;
/**
 * Finds and retrieves events from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventFindManyArgs} query - An object containing search criteria and options for event retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of events that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.event.findMany(query);
}
exports.srvcEventReadMany = srvcEventReadMany;
/**
 * Updates a event in a database based on the provided data.
 *
 * @param {postgresPrisma.EventUpdateArgs} query - An object containing information for updating the event.
 * @returns {Promise<Object>} - A Promise that resolves to the updated event if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcEventUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let event = await client.event.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: event.id, data: event }]);
    return event;
}
exports.srvcEventUpdate = srvcEventUpdate;
/**
 * Updates events in a database based on the provided data.
 *
 * @param {postgresPrisma.EventUpdateManyArgs} query - An object containing information for updating the event.
 * @returns {Promise<Object>} - A Promise that resolves to the updated event if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcEventUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.event.updateMany(query);
    let events = await client.event.findMany({
        where: query.where,
        include: include,
    });
    for (let event of events) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: event.id, data: event }]);
    }
    return events;
}
exports.srvcEventUpdateMany = srvcEventUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1ldmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtZXZlbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQUdyQyxJQUFJLE9BQU8sR0FBRztJQUNiLGNBQWMsRUFBRSxJQUFJO0lBQ3BCLFNBQVMsRUFBRSxJQUFJO0lBQ2YsU0FBUyxFQUFFLElBQUk7SUFDZixRQUFRLEVBQUUsSUFBSTtDQUNkLENBQUM7QUFFRjs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUFDLEtBQXFDLEVBQUUsVUFBc0M7SUFDbEgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxLQUFLLEdBQUcsTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQztRQUNyQyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLEtBQUssQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxDQUFDLENBQUMsQ0FBQztJQUMzRCxPQUFPLEtBQUssQ0FBQztBQUNkLENBQUM7QUFSRCwwQ0FRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FBQyxLQUF5QyxFQUFFLFVBQXNDO0lBQzFILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDckMsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFDLElBQUksQ0FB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