"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcTicketUpdateMany = exports.srvcTicketUpdate = exports.srvcTicketReadMany = exports.srvcTicketReadFirstorThrow = exports.srvcTicketReadFirst = exports.srvcTicketReadManyById = exports.srvcTicketReadById = exports.srvcTicketRead = exports.srvcTicketDeleteMany = exports.srvcTicketDelete = exports.srvcTicketCreateMany = exports.srvcTicketCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Project: true,
    ServiceReports: true,
    User: true,
};
/**
 * Creates an ticket and an associated account in a database.
 *
 * @param {postgresPrisma.TicketCreateArgs} query - An object containing ticket and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created ticket.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcTicketCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let ticket = await client.ticket.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: ticket.id, data: ticket }]);
    return ticket;
}
exports.srvcTicketCreate = srvcTicketCreate;
/**
 * Creates an ticket and an associated account in a database.
 *
 * @param {postgresPrisma.TicketCreateManyArgs} query - An object containing ticket and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created ticket.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcTicketCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.ticket.createMany(query);
    let where = query.data;
    let tickets = await client.ticket.findMany({
        where: where,
        include: include
    });
    for (let ticket of tickets) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: ticket.id, data: ticket }]);
    }
    return tickets;
}
exports.srvcTicketCreateMany = srvcTicketCreateMany;
/**
 * Deletes an ticket, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.TicketDeleteArgs} query - An object containing information related to the ticket to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted ticket if successful.
 * @throws {Error} - If the ticket or associated entities are not found or the operation is not valid.
 */
async function srvcTicketDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let ticket = await client.ticket.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: ticket.id }]);
    return ticket;
}
exports.srvcTicketDelete = srvcTicketDelete;
/**
 * Deletes an ticket, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.TicketDeleteManyArgs} query - An object containing information related to the ticket to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted ticket if successful.
 * @throws {Error} - If the ticket or associated entities are not found or the operation is not valid.
 */
async function srvcTicketDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let tickets = await client.ticket.findMany({
        where: query.where,
        include: include
    });
    await client.ticket.deleteMany(query);
    for (let ticket of tickets) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: ticket.id }]);
    }
    return tickets;
}
exports.srvcTicketDeleteMany = srvcTicketDeleteMany;
/**
 * Finds and retrieves an ticket from a database based on specified criteria.
 *
 * @param {postgresPrisma.TicketFindUniqueArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTicketRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.ticket.findUnique(query);
}
exports.srvcTicketRead = srvcTicketRead;
/**
 * Finds and retrieves an ticket from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTicketReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let ticket = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!ticket[0]) {
        ticket = await client.ticket.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (ticket) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: ticket }]);
        }
        return ticket;
    }
    return ticket[0];
}
exports.srvcTicketReadById = srvcTicketReadById;
/**
 * Finds and retrieves tickets from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTicketReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let tickets = [];
    await Promise.all(ids.map(async (id) => {
        let ticket = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!ticket[0]) {
            ticket = await client.ticket.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (ticket) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: ticket }]);
            }
            tickets.push(ticket);
        }
        else {
            tickets.push(ticket[0]);
        }
    }));
    return tickets;
}
exports.srvcTicketReadManyById = srvcTicketReadManyById;
/**
 * Finds and retrieves first ticket from a database based on specified criteria.
 *
 * @param {postgresPrisma.TicketFindFirstArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTicketReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.ticket.findFirst(query);
}
exports.srvcTicketReadFirst = srvcTicketReadFirst;
/**
 * Finds and retrieves first ticket from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.TicketFindFirstOrThrowArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTicketReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.ticket.findFirstOrThrow(query);
}
exports.srvcTicketReadFirstorThrow = srvcTicketReadFirstorThrow;
/**
 * Finds and retrieves tickets from a database based on specified criteria.
 *
 * @param {postgresPrisma.TicketFindManyArgs} query - An object containing search criteria and options for ticket retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of tickets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTicketReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.ticket.findMany(query);
}
exports.srvcTicketReadMany = srvcTicketReadMany;
/**
 * Updates a ticket in a database based on the provided data.
 *
 * @param {postgresPrisma.TicketUpdateArgs} query - An object containing information for updating the ticket.
 * @returns {Promise<Object>} - A Promise that resolves to the updated ticket if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcTicketUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let ticket = await client.ticket.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: ticket.id, data: ticket }]);
    return ticket;
}
exports.srvcTicketUpdate = srvcTicketUpdate;
/**
 * Updates tickets in a database based on the provided data.
 *
 * @param {postgresPrisma.TicketUpdateManyArgs} query - An object containing information for updating the ticket.
 * @returns {Promise<Object>} - A Promise that resolves to the updated ticket if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcTicketUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.ticket.updateMany(query);
    let tickets = await client.ticket.findMany({
        where: query.where,
        include: include
    });
    for (let ticket of tickets) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: ticket.id, data: ticket }]);
    }
    return tickets;
}
exports.srvcTicketUpdateMany = srvcTicketUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10aWNrZXQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXRpY2tldC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBS3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsT0FBTyxFQUFFLElBQUk7SUFDYixjQUFjLEVBQUUsSUFBSTtJQUNwQixJQUFJLEVBQUUsSUFBSTtDQUNWLENBQUE7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZ0JBQWdCLENBQUUsS0FBc0MsRUFBRSxVQUFzQztJQUNySCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE1BQU0sR0FBRyxNQUFNLE1BQU0sQ0FBQyxNQUFNLENBQUMsTUFBTSxDQUFDO1FBQ3ZDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsTUFBTSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzFELE9BQU8sTUFBTSxDQUFBO0FBQ2QsQ0FBQztBQVJELDRDQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUFFLEtBQTBDLEVBQUUsVUFBc0M7SUFDN0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsTUFBTSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN0QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFBO0lBQzNCLElBQUksT0FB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