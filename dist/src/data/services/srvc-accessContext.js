"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAccessContext = exports.readAccessContext = exports.deleteAccessContext = exports.createAccessContext = void 0;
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
        data: data.accessContext || {},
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
async function readAccessContext(data, postgresTx, mongoTx) {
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
exports.readAccessContext = readAccessContext;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2Nlc3NDb250ZXh0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hY2Nlc3NDb250ZXh0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHVFQUk0QztBQUs1Qyw2QkFBNkI7QUFFN0IsTUFBTSxlQUFlLEdBQUcsSUFBSSw2QkFBYyxFQUFFLENBQUM7QUF5QjdDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxJQUF5QixFQUN6QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUcsQ0FBQyxJQUFJLENBQUMsYUFBYSxFQUFDO1FBQ3RCLE1BQU0sSUFBSSxLQUFLLENBQUMsa0RBQWtELENBQUMsQ0FBQztLQUNwRTtJQUVELElBQUksYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGVBQWUsQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUN4RCxJQUFJLEVBQUUsSUFBSSxDQUFDLGFBQWEsSUFBSSxFQUFFO0tBQzlCLENBQUMsQ0FBQztJQUNILE9BQU8sYUFBYSxDQUFDO0FBQ3RCLENBQUM7QUFmRCxrREFlQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxJQUF5QixFQUN6QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksQ0FBQyxhQUFhLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxhQUFhLENBQUMsTUFBTSxJQUFJO1FBQ3hELEVBQUUsRUFBRSxJQUFJO1FBQ1IsTUFBTSxFQUFFLElBQUk7UUFDWixPQUFPLEVBQUUsSUFBSTtRQUNiLE9BQU8sRUFBRSxJQUFJO1FBQ2IsTUFBTSxFQUFFLElBQUk7UUFDWixLQUFLLEVBQUUsSUFBSTtRQUNYLGNBQWMsRUFBRSxJQUFJO1FBQ3BCLElBQUksRUFBRSxJQUFJO1FBQ1YsMkJBQTJCLEVBQUUsSUFBSTtRQUNqQywyQkFBMkIsRUFBRSxJQUFJO1FBQ2pDLDJCQUEyQixFQUFFLElBQUk7UUFDakMsMkJBQTJCLEVBQUUsSUFBSTtLQUNqQyxDQUFBO0lBRUQsSUFBSSxhQUFhLEdBQUcsTUFBTSxNQUFNLENBQUMsZUFBZSxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUMsQ0FBQztJQUM3RSxPQUFPLGFBQWEsQ0FBQztBQUN0QixDQUFDO0FBeEJELGtEQXdCQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUN0QyxJQUF1QixFQUN2QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksQ0FBQyxJQUFJLENBQUMsYUFBYSxFQUFFO1FBQ2xCLE1BQU0sSUFBSSxLQUFLLENBQUMsa0RBQWtELENBQUMsQ0FBQztLQUN2RTtTQUFNO1FBQ1QsSUFBSSxDQUFDLGFBQWEsQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLGFBQWEsQ0FBQyxNQUFNLElBQUk7WUFDeEQsRUFBRSxFQUFFLElBQUk7WUFDUixNQUFNLEVBQUUsSUFBSTtZQUNaLE9BQU8sRUFBRSxJQUFJO1lBQ2IsT0FBTyxFQUFFLElBQUk7WUFDYixNQUFNLEVBQUUsSUFBSTtZQUNaLEtBQUssRUFBRSxJQUFJO1lBQ1gsY0FBYyxFQUFFLElBQUk7WUFDcEIsSUFBSSxFQUFFLElBQUk7WUFDViwyQkFBMkIsRUFBRSxJQUFJO1lBQ2pDLDJCQUEyQixFQUFFLElBQUk7WUFDakMsMkJBQTJCLEVBQUUsSUFBSTtZQUNqQywyQkFBMkIsRUFBRSxJQUFJO1NBQ2pDLENBQUE7UUFDSyxJQUFJLGFBQWEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxlQUFlLENBQUMsQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxDQUFBO1FBQzlFLE9BQU8sYUFBYSxDQUFBO0tBQ3ZCO0FBQ0wsQ0FBQztBQTNCRCw4Q0EyQkM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FDeEMsSUFBeUIsRUFDekIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUN2RCxJQUFJLGFBQWEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxlQUFlLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxDQUFDO0lBRTdFLE9BQU8sYUFBYSxDQUFDO0FBQ3RCLENBQUM7QUFURCxrREFTQyJ9