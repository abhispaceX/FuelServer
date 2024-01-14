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
        include: include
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
        include: include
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
        include: include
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
        include: include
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let event = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!event[0]) {
        event = await client.event.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (event) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: event }]);
        }
        return event;
    }
    return event[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let events = [];
    await Promise.all(ids.map(async (id) => {
        let event = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!event[0]) {
            event = await client.event.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (event) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: event }]);
            }
            events.push(event);
        }
        else {
            events.push(event[0]);
        }
    }));
    return events;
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
        include: include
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
        include: include
    });
    for (let event of events) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: event.id, data: event }]);
    }
    return events;
}
exports.srvcEventUpdateMany = srvcEventUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1ldmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtZXZlbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQUtyQyxJQUFJLE9BQU8sR0FBRztJQUNWLGNBQWMsRUFBRSxJQUFJO0lBQ3BCLFNBQVMsRUFBRSxJQUFJO0lBQ2YsU0FBUyxFQUFFLElBQUk7SUFDZixRQUFRLEVBQUUsSUFBSTtDQUNqQixDQUFBO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGVBQWUsQ0FBRSxLQUFxQyxFQUFFLFVBQXNDO0lBQ25ILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksS0FBSyxHQUFHLE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUM7UUFDckMsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxLQUFLLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDeEQsT0FBTyxLQUFLLENBQUE7QUFDYixDQUFDO0FBUkQsMENBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQUUsS0FBeUMsRUFBRSxVQUFzQztJQUMzSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3JDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENBQUE7SUFDM0IsSUFBSSxNQUFNLEdBQUcsTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLFFBQVEsQ0FBQztRQUN4QyxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILEtBQUksSUFBSSxLQUFLLElBQUksTUFBTSxFQUFFO1FBQ3hCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxLQUFLLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUMsQ0FBQyxDQUFDLENBQUE7S0FDeEQ7SUFDRCxPQUFPLE1BQU0sQ0FBQTtBQUNkLENBQUM7QUFaRCxrREFZQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxlQUFlLENBQUUsS0FBcUMsRUFBRSxVQUFzQztJQUNuSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLEtBQUssR0FBRyxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDO1FBQ3JDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsS0FBSyxDQUFDLEVBQUUsRUFBQyxDQUFDLENBQUMsQ0FBQztJQUM3QyxPQUFPLEtBQUssQ0FBQTtBQUNiLENBQUM7QUFSRCwwQ0FRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FBRSxLQUF5QyxFQUFFLFVBQXNDO0lBQzNILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksTUFBTSxHQUFHLE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxRQUFRLENBQUM7UUFDeEMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDckMsS0FBSSxJQUFJLEtBQUssSUFBSSxNQUFNLEVBQUU7UUFDeEIsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLEtBQUssQ0FBQyxFQUFFLEVBQUMsQ0FBQyxDQUFDLENBQUE7S0FDNUM7SUFDRCxPQUFPLE1BQU0sQ0FBQTtBQUNkLENBQUM7QUFYRCxrREFXQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxhQUFhLENBQUUsS0FBeUMsRUFBRSxVQUFzQztJQUNySCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDN0MsQ0FBQztBQUhELHNDQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUFFLEVBQVUsRUFBRSxVQUFzQztJQUMxRixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLEtBQUssR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxFQUFFLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDM0QsSUFBRyxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsRUFBQztRQUNaLEtBQUssR0FBRyxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDO1lBQ3JDLEtBQUssRUFBRTtnQkFDTixFQUFFLEVBQUUsRUFBRTthQUNOO1lBQ0QsT0FBTyxFQUFFLE9BQU87U0FDaEIsQ0FBQyxDQUFDO1FBQ0gsSUFBRyxLQUFLLEVBQUM7WUFDUixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUMsQ0FBQyxDQUFDLENBQUE7U0FDbEQ7UUFDRCxPQUFPLEtBQUssQ0FBQTtLQUNaO0lBQ0QsT0FBTyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUE7QUFDaEIsQ0FBQztBQWhCRCw4Q0FnQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUUsR0FBYSxFQUFFLFVBQXNDO0lBQ2pHLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksTUFBTSxHQUFRLEVBQUUsQ0FBQTtJQUNwQixNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUU7UUFDdEMsSUFBSSxLQUFLLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsRUFBRSxFQUFDLENBQUMsQ0FBQyxDQUFBO1FBQzNELElBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDLEVBQUM7WUFDWixLQUFLLEdBQUcsTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQztnQkFDckMsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxFQUFFO2lCQUNOO2dCQUNELE9BQU8sRUFBRSxPQUFPO2FBQ2hCLENBQUMsQ0FBQztZQUNILElBQUcsS0FBSyxFQUFDO2dCQUNSLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBQyxDQUFDLENBQUMsQ0FBQTthQUNsRDtZQUNELE1BQU0sQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLENBQUE7U0FDbEI7YUFDSTtZQUNKLE1BQU0sQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUE7U0FDckI7SUFDRixDQUFDLENBQUMsQ0FBQyxDQUFDO0lBQ0osT0FBTyxNQUFNLENBQUE7QUFDZCxDQUFDO0FBdEJELHNEQXNCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxrQkFBa0IsQ0FBRSxLQUF3QyxFQUFFLFVBQXNDO0lBQ3pILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUM1QyxDQUFDO0FBSEQsZ0RBR0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUseUJBQXlCLENBQUUsS0FBK0MsRUFBRSxVQUFzQztJQUN2SSxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxnQkFBZ0IsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNuRCxDQUFDO0FBSEQsOERBR0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUUsS0FBdUMsRUFBRSxVQUFzQztJQUN2SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDM0MsQ0FBQztBQUhELDhDQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGVBQWUsQ0FBRSxLQUFxQyxFQUFFLFVBQXNDO0lBQ25ILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksS0FBSyxHQUFHLE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUM7UUFDckMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsS0FBSyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQ3hELE9BQU8sS0FBSyxDQUFBO0FBQ2IsQ0FBQztBQVRELDBDQVNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFFLEtBQXlDLEVBQUUsVUFBc0M7SUFDM0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUNyQyxJQUFJLE1BQU0sR0FBRyxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDO1FBQ3hDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFJLElBQUksS0FBSyxJQUFJLE1BQU0sRUFBRTtRQUN4QixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsS0FBSyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFDLENBQUMsQ0FBQyxDQUFBO0tBQ3hEO0lBQ0QsT0FBTyxNQUFNLENBQUE7QUFDZCxDQUFDO0FBWEQsa0RBV0MifQ==