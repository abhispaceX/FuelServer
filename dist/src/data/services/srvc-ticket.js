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