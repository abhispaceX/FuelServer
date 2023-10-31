"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAccessContext = exports.readAllAccessContext = exports.deleteAccessContext = exports.createAccessContext = void 0;
const postgresClient_1 = require("../prisma/generated/postgresClient");
//Create, Update, Delete, get
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateAccessContext} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {AccessContext} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createAccessContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.accessContext) {
        throw new Error("accessContext is mandatory and must be provided.");
    }
    let accessContext = await client["accessContext"].create({
        data: data.accessContext,
    });
    return accessContext;
}
exports.createAccessContext = createAccessContext;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteAccessContext} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteAccessContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.accessContext.select = data.accessContext.select || {
        id: true,
        routes: true,
        methods: true,
        actions: true,
        params: true,
        query: true,
        expirationDate: true,
        Role: true,
        PSMApplicationAccessContext: true,
        LHTApplicationAccessContext: true,
        HLOApplicationAccessContext: true,
        FUSApplicationAccessContext: true,
    };
    let accessContext = await client["accessContext"].delete(data.accessContext);
    return accessContext;
}
exports.deleteAccessContext = deleteAccessContext;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadAccessContext} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllAccessContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.accessContext) {
        throw new Error("accessContext is mandatory and must be provided.");
    }
    else {
        data.accessContext.select = data.accessContext.select || {
            id: true,
            routes: true,
            methods: true,
            actions: true,
            params: true,
            query: true,
            expirationDate: true,
            Role: true,
            PSMApplicationAccessContext: true,
            LHTApplicationAccessContext: true,
            HLOApplicationAccessContext: true,
            FUSApplicationAccessContext: true,
        };
        let accessContext = await client["accessContext"].findMany(data.accessContext);
        return accessContext;
    }
}
exports.readAllAccessContext = readAllAccessContext;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateAccessContext} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateAccessContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let accessContext = await client["accessContext"].update(data.accessContext);
    return accessContext;
}
exports.updateAccessContext = updateAccessContext;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2Nlc3NDb250ZXh0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hY2Nlc3NDb250ZXh0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHVFQUc0QztBQUc1Qyw2QkFBNkI7QUFFN0IsTUFBTSxlQUFlLEdBQUcsSUFBSSw2QkFBYyxFQUFFLENBQUM7QUF5QjdDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxJQUF5QixFQUN6QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUcsQ0FBQyxJQUFJLENBQUMsYUFBYSxFQUFDO1FBQ3RCLE1BQU0sSUFBSSxLQUFLLENBQUMsa0RBQWtELENBQUMsQ0FBQztLQUNwRTtJQUVELElBQUksYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGVBQWUsQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUN4RCxJQUFJLEVBQUUsSUFBSSxDQUFDLGFBQWE7S0FDeEIsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxhQUFhLENBQUM7QUFDdEIsQ0FBQztBQWZELGtEQWVDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3hDLElBQXlCLEVBQ3pCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFFdkQsSUFBSSxDQUFDLGFBQWEsQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLGFBQWEsQ0FBQyxNQUFNLElBQUk7UUFDeEQsRUFBRSxFQUFFLElBQUk7UUFDUixNQUFNLEVBQUUsSUFBSTtRQUNaLE9BQU8sRUFBRSxJQUFJO1FBQ2IsT0FBTyxFQUFFLElBQUk7UUFDYixNQUFNLEVBQUUsSUFBSTtRQUNaLEtBQUssRUFBRSxJQUFJO1FBQ1gsY0FBYyxFQUFFLElBQUk7UUFDcEIsSUFBSSxFQUFFLElBQUk7UUFDViwyQkFBMkIsRUFBRSxJQUFJO1FBQ2pDLDJCQUEyQixFQUFFLElBQUk7UUFDakMsMkJBQTJCLEVBQUUsSUFBSTtRQUNqQywyQkFBMkIsRUFBRSxJQUFJO0tBQ2pDLENBQUE7SUFFRCxJQUFJLGFBQWEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxlQUFlLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxDQUFDO0lBQzdFLE9BQU8sYUFBYSxDQUFDO0FBQ3RCLENBQUM7QUF4QkQsa0RBd0JDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsb0JBQW9CLENBQ3pDLElBQXVCLEVBQ3ZCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFFdkQsSUFBSSxDQUFDLElBQUksQ0FBQyxhQUFhLEVBQUU7UUFDbEIsTUFBTSxJQUFJLEtBQUssQ0FBQyxrREFBa0QsQ0FBQyxDQUFDO0tBQ3ZFO1NBQU07UUFDVCxJQUFJLENBQUMsYUFBYSxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsYUFBYSxDQUFDLE1BQU0sSUFBSTtZQUN4RCxFQUFFLEVBQUUsSUFBSTtZQUNSLE1BQU0sRUFBRSxJQUFJO1lBQ1osT0FBTyxFQUFFLElBQUk7WUFDYixPQUFPLEVBQUUsSUFBSTtZQUNiLE1BQU0sRUFBRSxJQUFJO1lBQ1osS0FBSyxFQUFFLElBQUk7WUFDWCxjQUFjLEVBQUUsSUFBSTtZQUNwQixJQUFJLEVBQUUsSUFBSTtZQUNWLDJCQUEyQixFQUFFLElBQUk7WUFDakMsMkJBQTJCLEVBQUUsSUFBSTtZQUNqQywyQkFBMkIsRUFBRSxJQUFJO1lBQ2pDLDJCQUEyQixFQUFFLElBQUk7U0FDakMsQ0FBQTtRQUNLLElBQUksYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGVBQWUsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLENBQUE7UUFDOUUsT0FBTyxhQUFhLENBQUE7S0FDdkI7QUFDTCxDQUFDO0FBM0JELG9EQTJCQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxJQUF5QixFQUN6QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBQ3ZELElBQUksYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGVBQWUsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLENBQUM7SUFFN0UsT0FBTyxhQUFhLENBQUM7QUFDdEIsQ0FBQztBQVRELGtEQVNDIn0=