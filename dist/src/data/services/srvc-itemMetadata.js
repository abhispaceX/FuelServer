"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateItemMetadata = exports.readItemMetadata = exports.deleteItemMetadata = exports.createItemMetadata = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
//CreateItemMetadata, UpdateItemMetadata, DeleteItemMetadata, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateItemMetadata} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createItemMetadata(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let itemMetaDataType = await client["itemMetadata"].create({
        data: data,
    });
    return itemMetaDataType;
}
exports.createItemMetadata = createItemMetadata;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteItemMetadata} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteItemMetadata(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.itemMetadata.select = data.itemMetadata.select || {
        "id": true,
        "field": true,
        "isDeleted": true,
        "Item": true
    };
    let itemMetadata = await client["itemMetadata"].delete(data.itemMetadata);
    return itemMetadata;
}
exports.deleteItemMetadata = deleteItemMetadata;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadItemMetadata} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readItemMetadata(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.itemMetadata) {
        throw new Error("itemMetadata is mandatory and must be provided.");
    }
    else {
        data.itemMetadata.select = data.itemMetadata.select || {
            "id": true,
            "field": true,
            "isDeleted": true,
            "Item": true
        };
        let itemMetadata = await client["itemMetadata"].findMany(data.itemMetadata);
        return itemMetadata;
    }
}
exports.readItemMetadata = readItemMetadata;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateItemMetadata} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateItemMetadata(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let itemMetadata = await client["itemMetadata"].update(data.itemMetadata);
    return itemMetadata;
}
exports.updateItemMetadata = updateItemMetadata;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtTWV0YWRhdGEuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWl0ZW1NZXRhZGF0YS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxpRUFBa0g7QUFJbEgsaUVBQWlFO0FBRWpFLE1BQU0sWUFBWSxHQUFHLElBQUksMEJBQVcsRUFBRSxDQUFBO0FBeUJ0Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxrQkFBa0IsQ0FDcEMsSUFBd0IsRUFDeEIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQTtJQUM3QyxJQUFJLGdCQUFnQixHQUFHLE1BQU0sTUFBTSxDQUFDLGNBQWMsQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUN2RCxJQUFJLEVBQUUsSUFBVztLQUNwQixDQUFDLENBQUE7SUFDRixPQUFPLGdCQUFnQixDQUFBO0FBQzNCLENBQUM7QUFWRCxnREFVQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUNwQyxJQUF3QixFQUN4QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFBO0lBRTdDLElBQUksQ0FBQyxZQUFZLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxZQUFZLENBQUMsTUFBTSxJQUFJO1FBQ25ELElBQUksRUFBRSxJQUFJO1FBQ1YsT0FBTyxFQUFFLElBQUk7UUFDYixXQUFXLEVBQUUsSUFBSTtRQUNqQixNQUFNLEVBQUUsSUFBSTtLQUNmLENBQUE7SUFFRCxJQUFJLFlBQVksR0FBRyxNQUFNLE1BQU0sQ0FBQyxjQUFjLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFBO0lBRXpFLE9BQU8sWUFBWSxDQUFBO0FBQ3ZCLENBQUM7QUFqQkQsZ0RBaUJDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsZ0JBQWdCLENBQ2xDLElBQXNCLEVBQ3RCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUE7SUFFN0MsSUFBSSxDQUFDLElBQUksQ0FBQyxZQUFZLEVBQUU7UUFDcEIsTUFBTSxJQUFJLEtBQUssQ0FBQyxpREFBaUQsQ0FBQyxDQUFDO0tBQ3RFO1NBQU07UUFDSCxJQUFJLENBQUMsWUFBWSxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsWUFBWSxDQUFDLE1BQU0sSUFBSTtZQUNuRCxJQUFJLEVBQUUsSUFBSTtZQUNWLE9BQU8sRUFBRSxJQUFJO1lBQ2IsV0FBVyxFQUFFLElBQUk7WUFDakIsTUFBTSxFQUFFLElBQUk7U0FDZixDQUFBO1FBRUQsSUFBSSxZQUFZLEdBQUcsTUFBTSxNQUFNLENBQUMsY0FBYyxDQUFDLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsQ0FBQTtRQUUzRSxPQUFPLFlBQVksQ0FBQTtLQUN0QjtBQUNMLENBQUM7QUFyQkQsNENBcUJDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsa0JBQWtCLENBQ3BDLElBQXdCLEVBQ3hCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUE7SUFDN0MsSUFBSSxZQUFZLEdBQUcsTUFBTSxNQUFNLENBQUMsY0FBYyxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsQ0FBQTtJQUV6RSxPQUFPLFlBQVksQ0FBQTtBQUN2QixDQUFDO0FBVEQsZ0RBU0MifQ==