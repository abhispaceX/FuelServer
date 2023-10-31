"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateTicket = exports.readAllTicket = exports.deleteTicket = exports.createTicket = void 0;
const srvc_serviceReport_1 = require("./srvc-serviceReport");
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateTicket} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createTicket(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let ticket = await client["ticket"].create({
        data: data.ticket,
    });
    return ticket;
}
exports.createTicket = createTicket;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteTicket} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteTicket(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.ticket.select = data.ticket.select || {
        "id": true,
        "userId": true,
        "issueType": true,
        "issueRaised": true,
        "ticketDescription": true,
        "deviceId": true,
        "projectId": true,
        "ServiceReport": true,
        "Project": true,
        "User": true,
        "_count": true
    };
    let ticket = await client["ticket"].delete({
        where: data.ticket.where,
        select: {
            ...data.ticket.select,
            ServiceReport: true,
        },
    });
    for (let serviceReport of ticket.ServiceReport) {
        data.serviceReport = {
            where: {
                id: serviceReport.id
            },
        };
        (0, srvc_serviceReport_1.deleteServiceReport)(data, postgresTx, mongoTx);
    }
    return ticket;
}
exports.deleteTicket = deleteTicket;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadTicket} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllTicket(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.ticket) {
        throw new Error("ticket is mandatory and must be provided.");
    }
    else {
        data.ticket.select = data.ticket.select || {
            "id": true,
            "userId": true,
            "issueType": true,
            "issueRaised": true,
            "ticketDescription": true,
            "deviceId": true,
            "projectId": true,
            "ServiceReport": true,
            "Project": true,
            "User": true,
            "_count": true
        };
        let ticket = await client["ticket"].findMany(data.ticket);
        return ticket;
    }
}
exports.readAllTicket = readAllTicket;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateTicket} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateTicket(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let ticket = await client["ticket"].update(data.ticket);
    return ticket;
}
exports.updateTicket = updateTicket;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10aWNrZXQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXRpY2tldC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSw2REFBeUg7QUFDekgsdUVBRzRDO0FBRzVDLE1BQU0sZUFBZSxHQUFHLElBQUksNkJBQWMsRUFBRSxDQUFDO0FBMEI3Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxZQUFZLENBQUMsSUFBa0IsRUFBRSxVQUEyQixFQUFFLE9BQXFCO0lBQ3hHLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFDdkQsSUFBSSxNQUFNLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLENBQUMsTUFBTSxDQUFDO1FBQzFDLElBQUksRUFBRSxJQUFJLENBQUMsTUFBTTtLQUNqQixDQUFDLENBQUM7SUFDSCxPQUFPLE1BQU0sQ0FBQztBQUNmLENBQUM7QUFORCxvQ0FNQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLFlBQVksQ0FDakMsSUFBa0IsRUFDbEIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUV2RCxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sSUFBSTtRQUMxQyxJQUFJLEVBQUUsSUFBSTtRQUNWLFFBQVEsRUFBRSxJQUFJO1FBQ2QsV0FBVyxFQUFFLElBQUk7UUFDakIsYUFBYSxFQUFFLElBQUk7UUFDbkIsbUJBQW1CLEVBQUUsSUFBSTtRQUN6QixVQUFVLEVBQUUsSUFBSTtRQUNoQixXQUFXLEVBQUUsSUFBSTtRQUNqQixlQUFlLEVBQUUsSUFBSTtRQUNyQixTQUFTLEVBQUUsSUFBSTtRQUNmLE1BQU0sRUFBRSxJQUFJO1FBQ1osUUFBUSxFQUFFLElBQUk7S0FDZCxDQUFBO0lBRUQsSUFBSSxNQUFNLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLENBQUMsTUFBTSxDQUFDO1FBQzFDLEtBQUssRUFBRSxJQUFJLENBQUMsTUFBTSxDQUFDLEtBQUs7UUFDeEIsTUFBTSxFQUFFO1lBQ1AsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU07WUFDckIsYUFBYSxFQUFFLElBQUk7U0FDbkI7S0FDRCxDQUFDLENBQUM7SUFFSCxLQUFLLElBQUksYUFBYSxJQUFJLE1BQU0sQ0FBQyxhQUFhLEVBQUU7UUFDL0MsSUFBSSxDQUFDLGFBQWEsR0FBRztZQUNwQixLQUFLLEVBQUU7Z0JBQ04sRUFBRSxFQUFFLGFBQWEsQ0FBQyxFQUFFO2FBQ3BCO1NBQ0QsQ0FBQztRQUNGLElBQUEsd0NBQW1CLEVBQUMsSUFBMkIsRUFBRSxVQUFVLEVBQUUsT0FBTyxDQUFDLENBQUM7S0FDdEU7SUFFRCxPQUFPLE1BQU0sQ0FBQztBQUNmLENBQUM7QUF2Q0Qsb0NBdUNDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsYUFBYSxDQUNsQyxJQUFnQixFQUNoQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksQ0FBQyxJQUFJLENBQUMsTUFBTSxFQUFFO1FBQ2pCLE1BQU0sSUFBSSxLQUFLLENBQUMsMkNBQTJDLENBQUMsQ0FBQztLQUM3RDtTQUFNO1FBQ04sSUFBSSxDQUFDLE1BQU0sQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxNQUFNLElBQUk7WUFDMUMsSUFBSSxFQUFFLElBQUk7WUFDVixRQUFRLEVBQUUsSUFBSTtZQUNkLFdBQVcsRUFBRSxJQUFJO1lBQ2pCLGFBQWEsRUFBRSxJQUFJO1lBQ25CLG1CQUFtQixFQUFFLElBQUk7WUFDekIsVUFBVSxFQUFFLElBQUk7WUFDaEIsV0FBVyxFQUFFLElBQUk7WUFDakIsZUFBZSxFQUFFLElBQUk7WUFDckIsU0FBUyxFQUFFLElBQUk7WUFDZixNQUFNLEVBQUUsSUFBSTtZQUNaLFFBQVEsRUFBRSxJQUFJO1NBQ2QsQ0FBQTtRQUNELElBQUksTUFBTSxHQUFHLE1BQU0sTUFBTSxDQUFDLFFBQVEsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUM7UUFFMUQsT0FBTyxNQUFNLENBQUM7S0FDZDtBQUNGLENBQUM7QUEzQkQsc0NBMkJDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsWUFBWSxDQUNqQyxJQUFrQixFQUNsQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBQ3ZELElBQUksTUFBTSxHQUFHLE1BQU0sTUFBTSxDQUFDLFFBQVEsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUM7SUFFeEQsT0FBTyxNQUFNLENBQUM7QUFDZixDQUFDO0FBVEQsb0NBU0MifQ==