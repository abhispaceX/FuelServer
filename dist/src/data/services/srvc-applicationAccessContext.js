"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateApplicationAccessContext = exports.readAllApplicationAccessContext = exports.deleteApplicationAccessContext = exports.createApplicationAccessContext = void 0;
const postgresClient_1 = require("../prisma/generated/postgresClient");
const srvc_accessContext_1 = require("./srvc-accessContext");
//CreateApplicationAccessContext, UpdateApplicationAccessContext, DeleteApplicationAccessContext, get
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateApplicationAccessContext} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createApplicationAccessContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let applicationAccessContext = await client["applicationAccessContext"].create({
        data: data.applicationAccessContext || {},
    });
    return applicationAccessContext;
}
exports.createApplicationAccessContext = createApplicationAccessContext;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteApplicationAccessContext} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteApplicationAccessContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.applicationAccessContext.select = data.applicationAccessContext
        .select || {
        id: true,
        accessToken: true,
        psmAccessContextId: true,
        lhtAccessContextId: true,
        hloAccessContextId: true,
        fusAccessContextId: true,
        PSM: true,
        LHT: true,
        HLO: true,
        FUS: true,
        Account: true,
    };
    let applicationAccessContext = await client["applicationAccessContext"].delete(data.applicationAccessContext);
    if (applicationAccessContext.fusAccessContextId) {
        data.accessContext = {
            where: {
                id: applicationAccessContext.fusAccessContextId,
            },
        };
        await (0, srvc_accessContext_1.deleteAccessContext)(data, postgresTx, mongoTx);
    }
    if (applicationAccessContext.lhtAccessContextId) {
        data.accessContext = {
            where: {
                id: applicationAccessContext.lhtAccessContextId,
            },
        };
        await (0, srvc_accessContext_1.deleteAccessContext)(data, postgresTx, mongoTx);
    }
    if (applicationAccessContext.hloAccessContextId) {
        data.accessContext = {
            where: {
                id: applicationAccessContext.hloAccessContextId,
            },
        };
        await (0, srvc_accessContext_1.deleteAccessContext)(data, postgresTx, mongoTx);
    }
    if (applicationAccessContext.psmAccessContextId) {
        data.accessContext = {
            where: {
                id: applicationAccessContext.psmAccessContextId,
            },
        };
        await (0, srvc_accessContext_1.deleteAccessContext)(data, postgresTx, mongoTx);
    }
    return applicationAccessContext;
}
exports.deleteApplicationAccessContext = deleteApplicationAccessContext;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadApplicationAccessContext} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllApplicationAccessContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.applicationAccessContext) {
        throw new Error("applicationAccessContext is mandatory and must be provided.");
    }
    else {
        data.applicationAccessContext.select = data.applicationAccessContext
            .select || {
            id: true,
            accessToken: true,
            psmAccessContextId: true,
            lhtAccessContextId: true,
            hloAccessContextId: true,
            fusAccessContextId: true,
            PSM: true,
            LHT: true,
            HLO: true,
            FUS: true,
            Account: true,
        };
        let applicationAccessContext = await client["applicationAccessContext"].findMany(data.applicationAccessContext);
        return applicationAccessContext;
    }
}
exports.readAllApplicationAccessContext = readAllApplicationAccessContext;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateApplicationAccessContext} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateApplicationAccessContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let applicationAccessContext = await client["applicationAccessContext"].update(data.applicationAccessContext);
    return applicationAccessContext;
}
exports.updateApplicationAccessContext = updateApplicationAccessContext;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvbkFjY2Vzc0NvbnRleHQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFwcGxpY2F0aW9uQWNjZXNzQ29udGV4dC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx1RUFHMkM7QUFDM0MsNkRBRzZCO0FBTzdCLHFHQUFxRztBQUVyRyxNQUFNLGVBQWUsR0FBRyxJQUFJLDZCQUFjLEVBQUUsQ0FBQTtBQTBCNUM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsOEJBQThCLENBQ2hELElBQW9DLEVBQ3BDLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUE7SUFDdEQsSUFBSSx3QkFBd0IsR0FBRyxNQUFNLE1BQU0sQ0FDdkMsMEJBQTBCLENBQzdCLENBQUMsTUFBTSxDQUFDO1FBQ0wsSUFBSSxFQUFFLElBQUksQ0FBQyx3QkFBd0IsSUFBSSxFQUFFO0tBQzVDLENBQUMsQ0FBQTtJQUNGLE9BQU8sd0JBQXdCLENBQUE7QUFDbkMsQ0FBQztBQVpELHdFQVlDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsOEJBQThCLENBQ2hELElBQW9DLEVBQ3BDLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUE7SUFFdEQsSUFBSSxDQUFDLHdCQUF3QixDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsd0JBQXdCO1NBQy9ELE1BQU0sSUFBSTtRQUNYLEVBQUUsRUFBRSxJQUFJO1FBQ1IsV0FBVyxFQUFFLElBQUk7UUFDakIsa0JBQWtCLEVBQUUsSUFBSTtRQUN4QixrQkFBa0IsRUFBRSxJQUFJO1FBQ3hCLGtCQUFrQixFQUFFLElBQUk7UUFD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