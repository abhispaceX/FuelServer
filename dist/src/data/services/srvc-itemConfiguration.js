"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateItemConfiguration = exports.readItemConfiguration = exports.deleteItemConfiguration = exports.createItemConfiguration = void 0;
const srvc_parameter_1 = require("./srvc-parameter");
const mongoClient_1 = require("../prisma/generated/mongoClient");
//CreateItemConfiguration, UpdateItemConfiguration, DeleteItemConfiguration, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateItemConfiguration} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createItemConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let itemConfiguration = await client["itemConfiguration"].create({
        data: data.itemConfiguration,
    });
    return itemConfiguration;
}
exports.createItemConfiguration = createItemConfiguration;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteItemConfiguration} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteItemConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.itemConfiguration.select = data.itemConfiguration.select || {
        id: true,
        field: true,
        parameterId: true,
        Item: true,
        Parameter: true,
    };
    let itemConfiguration = await client["itemConfiguration"].delete(data.itemConfiguration);
    if (itemConfiguration.parameterId) {
        data.parameter = {
            where: {
                id: itemConfiguration.parameterId,
            },
        };
        (0, srvc_parameter_1.deleteParameter)(data, postgresTx, mongoTx);
    }
    return itemConfiguration;
}
exports.deleteItemConfiguration = deleteItemConfiguration;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadItemConfiguration} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readItemConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.itemConfiguration) {
        throw new Error("itemConfiguration is mandatory and must be provided.");
    }
    else {
        data.itemConfiguration.select = data.itemConfiguration.select || {
            id: true,
            field: true,
            parameterId: true,
            Item: true,
            Parameter: true,
        };
        let itemConfiguration = await client["itemConfiguration"].findMany(data.itemConfiguration);
        return itemConfiguration;
    }
}
exports.readItemConfiguration = readItemConfiguration;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateItemConfiguration} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateItemConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let itemConfiguration = await client["itemConfiguration"].update(data.itemConfiguration);
    return itemConfiguration;
}
exports.updateItemConfiguration = updateItemConfiguration;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtQ29uZmlndXJhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaXRlbUNvbmZpZ3VyYXRpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEscURBSzBCO0FBRTFCLGlFQUd5QztBQU16QyxnRkFBZ0Y7QUFFaEYsTUFBTSxZQUFZLEdBQUcsSUFBSSwwQkFBVyxFQUFFLENBQUM7QUEwQnZDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUM1QyxJQUE2QixFQUM3QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzlDLElBQUksaUJBQWlCLEdBQUcsTUFBTSxNQUFNLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxNQUFNLENBQUM7UUFDaEUsSUFBSSxFQUFFLElBQUksQ0FBQyxpQkFBaUI7S0FDNUIsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxpQkFBaUIsQ0FBQztBQUMxQixDQUFDO0FBVkQsMERBVUM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FDNUMsSUFBNkIsRUFDN0IsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUU5QyxJQUFJLENBQUMsaUJBQWlCLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxNQUFNLElBQUk7UUFDaEUsRUFBRSxFQUFFLElBQUk7UUFDUixLQUFLLEVBQUUsSUFBSTtRQUNYLFdBQVcsRUFBRSxJQUFJO1FBQ2pCLElBQUksRUFBRSxJQUFJO1FBQ1YsU0FBUyxFQUFFLElBQUk7S0FDZixDQUFDO0lBRUYsSUFBSSxpQkFBaUIsR0FBRyxNQUFNLE1BQU0sQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLE1BQU0sQ0FDL0QsSUFBSSxDQUFDLGlCQUFpQixDQUN0QixDQUFDO0lBQ0YsSUFBSSxpQkFBaUIsQ0FBQyxXQUFXLEVBQUU7UUFDbEMsSUFBSSxDQUFDLFNBQVMsR0FBRztZQUNoQixLQUFLLEVBQUU7Z0JBQ04sRUFBRSxFQUFFLGlCQUFpQixDQUFDLFdBQVc7YUFDakM7U0FDRCxDQUFDO1FBQ0YsSUFBQSxnQ0FBZSxFQUFDLElBQXVCLEVBQUUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxDQUFDO0tBQzlEO0lBRUQsT0FBTyxpQkFBaUIsQ0FBQztBQUMxQixDQUFDO0FBNUJELDBEQTRCQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUMxQyxJQUEyQixFQUMzQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBRTlDLElBQUksQ0FBQyxJQUFJLENBQUMsaUJBQWlCLEVBQUU7UUFDNUIsTUFBTSxJQUFJLEtBQUssQ0FBQyxzREFBc0QsQ0FBQyxDQUFDO0tBQ3hFO1NBQU07UUFDTixJQUFJLENBQUMsaUJBQWlCLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxNQUFNLElBQUk7WUFDaEUsRUFBRSxFQUFFLElBQUk7WUFDUixLQUFLLEVBQUUsSUFBSTtZQUNYLFdBQVcsRUFBRSxJQUFJO1lBQ2pCLElBQUksRUFBRSxJQUFJO1lBQ1YsU0FBUyxFQUFFLElBQUk7U0FDZixDQUFDO1FBRUYsSUFBSSxpQkFBaUIsR0FBRyxNQUFNLE1BQU0sQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLFFBQVEsQ0FDakUsSUFBSSxDQUFDLGlCQUFpQixDQUN0QixDQUFDO1FBQ0YsT0FBTyxpQkFBaUIsQ0FBQztLQUN6QjtBQUNGLENBQUM7QUF2QkQsc0RBdUJDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQzVDLElBQTZCLEVBQzdCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFDOUMsSUFBSSxpQkFBaUIsR0FBRyxNQUFNLE1BQU0sQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLE1BQU0sQ0FDL0QsSUFBSSxDQUFDLGlCQUFpQixDQUN0QixDQUFDO0lBRUYsT0FBTyxpQkFBaUIsQ0FBQztBQUMxQixDQUFDO0FBWEQsMERBV0MifQ==