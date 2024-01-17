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
        include: include,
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
        include: include,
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
        include: include,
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
        include: include,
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let ticket = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!ticket[0]) {
            ticket = await client.ticket.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (ticket) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: ticket }]);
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
                let ticket = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!ticket[0]) {
                    ticket = await client.ticket.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (ticket) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: ticket }]);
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
        include: include,
    });
    for (let ticket of tickets) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: ticket.id, data: ticket }]);
    }
    return tickets;
}
exports.srvcTicketUpdateMany = srvcTicketUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10aWNrZXQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXRpY2tldC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBR3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsT0FBTyxFQUFFLElBQUk7SUFDYixjQUFjLEVBQUUsSUFBSTtJQUNwQixJQUFJLEVBQUUsSUFBSTtDQUNWLENBQUM7QUFFRjs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZ0JBQWdCLENBQUMsS0FBc0MsRUFBRSxVQUFzQztJQUNwSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE1BQU0sR0FBRyxNQUFNLE1BQU0sQ0FBQyxNQUFNLENBQUMsTUFBTSxDQUFDO1FBQ3ZDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsTUFBTSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQzdELE9BQU8sTUFBTSxDQUFDO0FBQ2YsQ0FBQztBQVJELDRDQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUFDLEtBQTBDLEVBQUUsVUFBc0M7SUFDNUgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsTUFBTSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN0QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFDO0lBQzVCLElBQUksT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLE1BQU0sQ0FBQyxRQUFRLENBQUM7UUFDMUMsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFLLElBQUksTUFBTSxJQUFJLE9BQU8sRUFBRSxDQUFDO1FBQzVCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDOUQsQ0FBQztJQUNELE9BQU8sT0FBTyxDQUFDO0FBQ2hCLENBQUM7QUFaRCxvREFZQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxnQkFBZ0IsQ0FBQyxLQUFzQyxFQUFFLFVBQXNDO0lBQ3BILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksTUFBTSxHQUFHLE1BQU0sTUFBTSxDQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUM7UUFDdkMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ2hELE9BQU8sTUFBTSxDQUFDO0FBQ2YsQ0FBQztBQVJELDRDQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUFDLEtBQTBDLEVBQUUsVUFBc0M7SUFDNUgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsTUFBTSxDQUFDLFFBQVEsQ0FBQztRQUMxQyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsTUFBTSxNQUFNLENBQUMsTUFBTSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN0QyxLQUFLLElBQUksTUFBTSxJQUFJLE9BQU8sRUFBRSxDQUFDO1FBQzVCLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ2pELENBQUM7SUFDRCxPQUFPLE9BQU8sQ0FBQztBQUNoQixDQUFDO0FBWEQsb0RBV0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsY0FBYyxDQUFDLEtBQTBDLEVBQUUsVUFBc0M7SUFDdEgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxNQUFNLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzlDLENBQUM7QUFIRCx3Q0FHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxrQkFBa0IsQ0FBQyxFQUFVLEVBQUUsVUFBc0M7SUFDMUYsSUFBSSxFQUFFLEVBQUUsQ0FBQztRQUNSLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO1FBQ2hELElBQUksTUFBTSxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUUvRCxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDaEIsTUFBTSxHQUFHLE1BQU0sTUFBTSxDQUFDLE1BQU0sQ0FBQyxVQUFVLENBQUM7Z0JBQ3ZDLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsRUFBRTtpQkFDTjtnQkFDRCxPQUFPLEVBQUUsT0FBTzthQUNoQixDQUFDLENBQUM7WUFDSCxJQUFJLE1BQU0sRUFBRSxDQUFDO2dCQUNaLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxDQUFDLENBQUMsQ0FBQztZQUN2RCxDQUFDO1lBQ0QsT0FBTyxNQUFNLENBQUM7UUFDZixDQUFDO2FBQU0sQ0FBQztZQUNQLE9BQU8sTUFBTSxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ2xCLENBQUM7SUFDRixDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU8sSUFBSSxDQUFDO0lBQ2IsQ0FBQztBQUNGLENBQUM7QUF0QkQsZ0RBc0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHNCQUFzQixDQUFDLEdBQWEsRUFBRSxVQUFzQztJQUNqRyxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1FBQzNCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO1FBQ2hELElBQUksT0FBTyxHQUFRLEVBQUUsQ0FBQztRQUN0QixNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQ2hCLEdBQUcsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO1lBQ3BCLElBQUksRUFBRSxFQUFFLENBQUM7Z0JBQ1IsSUFBSSxNQUFNLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUMvRCxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7b0JBQ2hCLE1BQU0sR0FBRyxNQUFNLE1BQU0sQ0FBQyxNQUFNLENBQUMsVUFBVSxDQUFDO3dCQUN2QyxLQUFLLEVBQUU7NEJBQ04sRUFBRSxFQUFFLEVBQUU7eUJBQ047d0JBQ0QsT0FBTyxFQUFFLE9BQU87cUJBQ2hCLENBQUMsQ0FBQztvQkFDSCxJQUFJLE1BQU0sRUFBRSxDQUFDO3dCQUNaLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxDQUFDLENBQUMsQ0FBQztvQkFDdkQsQ0FBQztvQkFDRCxPQUFPLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxDQUFDO2dCQUN0QixDQUFDO3FCQUFNLENBQUM7b0JBQ1AsT0FBTyxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDekIsQ0FBQztZQUNGLENBQUM7aUJBQU0sQ0FBQztnQkFDUCxPQUFPLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3BCLENBQUM7UUFDRixDQUFDLENBQUMsQ0FDRixDQUFDO1FBQ0YsT0FBTyxPQUFPLENBQUM7SUFDaEIsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDZixDQUFDO0FBQ0YsQ0FBQztBQS9CRCx3REErQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQUMsS0FBeUMsRUFBRSxVQUFzQztJQUMxSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLE1BQU0sQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDN0MsQ0FBQztBQUhELGtEQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDBCQUEwQixDQUFDLEtBQWdELEVBQUUsVUFBc0M7SUFDeEksSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxNQUFNLENBQUMsZ0JBQWdCLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDcEQsQ0FBQztBQUhELGdFQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUFDLEtBQXdDLEVBQUUsVUFBc0M7SUFDeEgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxNQUFNLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzVDLENBQUM7QUFIRCxnREFHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxnQkFBZ0IsQ0FBQyxLQUFzQyxFQUFFLFVBQXNDO0lBQ3BILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksTUFBTSxHQUFHLE1BQU0sTUFBTSxDQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUM7UUFDdkMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsTUFBTSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQzdELE9BQU8sTUFBTSxDQUFDO0FBQ2YsQ0FBQztBQVRELDRDQVNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUFDLEtBQTBDLEVBQUUsVUFBc0M7SUFDNUgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsTUFBTSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN0QyxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxNQUFNLENBQUMsUUFBUSxDQUFDO1FBQzFDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFLLElBQUksTUFBTSxJQUFJLE9BQU8sRUFBRSxDQUFDO1FBQzVCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDOUQsQ0FBQztJQUNELE9BQU8sT0FBTyxDQUFDO0FBQ2hCLENBQUM7QUFYRCxvREFXQyJ9