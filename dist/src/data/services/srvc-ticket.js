"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcTicketUpdateMany = exports.srvcTicketUpdate = exports.srvcTicketReadMany = exports.srvcTicketReadFirstorThrow = exports.srvcTicketReadFirst = exports.srvcTicketReadManyById = exports.srvcTicketReadById = exports.srvcTicketRead = exports.srvcTicketDeleteMany = exports.srvcTicketDelete = exports.srvcTicketCreateMany = exports.srvcTicketCreate = exports.srvcTicketCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Project: {
        select: {
            id: true,
            name: true,
            pricingPolicyId: true,
            organizationId: true,
        },
    },
    ServiceReports: {
        select: {
            id: true,
            projectId: true,
        },
    },
    User: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
        },
    },
};
function srvcTicketCacheByObject(tickets) {
    if (tickets) {
        tickets.map((e) => {
            if (e?.id) {
                prisma_1.postgres.ticket
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((ticket) => {
                    if (ticket)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "ticket_" + ticket.id, data: ticket }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "ticket_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcTicketCacheByObject = srvcTicketCacheByObject;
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "ticket_" + ticket.id, data: ticket }]);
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
        include: include,
    });
    for (let ticket of tickets) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "ticket_" + ticket.id, data: ticket }]);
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "ticket_" + ticket.id }]);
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
        include: include,
    });
    await client.ticket.deleteMany(query);
    for (let ticket of tickets) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "ticket_" + ticket.id }]);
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let ticket = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "ticket_" + id }]);
        if (!ticket[0]) {
            ticket = await client.ticket.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (ticket) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "ticket_" + id, data: ticket }]);
            }
            return ticket;
        }
        else {
            return ticket[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let tickets = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let ticket = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "ticket_" + id }]);
                if (!ticket[0]) {
                    ticket = await client.ticket.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (ticket) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "ticket_" + id, data: ticket }]);
                    }
                    tickets.push(ticket);
                }
                else {
                    tickets.push(ticket[0]);
                }
            }
            else {
                tickets.push(null);
            }
        }));
        return tickets;
    }
    else {
        return [null];
    }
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
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "ticket_" + ticket.id, data: ticket }]);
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
        include: include,
    });
    for (let ticket of tickets) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "ticket_" + ticket.id, data: ticket }]);
    }
    return tickets;
}
exports.srvcTicketUpdateMany = srvcTicketUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10aWNrZXQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXRpY2tldC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBOEJyQyxJQUFJLE9BQU8sR0FBRztJQUNiLE9BQU8sRUFBRTtRQUNSLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixlQUFlLEVBQUUsSUFBSTtZQUNyQixjQUFjLEVBQUUsSUFBSTtTQUNwQjtLQUNEO0lBQ0QsY0FBYyxFQUFFO1FBQ2YsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0Q7SUFDRCxJQUFJLEVBQUU7UUFDTCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFNBQVMsRUFBRSxJQUFJO1lBQ2YsUUFBUSxFQUFFLElBQUk7U0FDZDtLQUNEO0NBQ0QsQ0FBQztBQUVGLFNBQWdCLHVCQUF1QixDQUFDLE9BQWM7SUFDckQsSUFBSSxPQUFPLEVBQUUsQ0FBQztRQUNiLE9BQU8sQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN0QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLE1BQU07cUJBQ2IsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsTUFBTSxFQUFFLEVBQUU7b0JBQ2hCLElBQUksTUFBTTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsU0FBUyxHQUFHLE1BQU0sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFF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