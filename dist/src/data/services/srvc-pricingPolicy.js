"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readAllPricingPolicy = exports.updatePricingPolicy = exports.deletePricingPolicy = exports.createPricingPolicy = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreatePricingPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createPricingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let pricingPolicy = await client["pricingPolicy"].create({
        data: data.pricingPolicy,
    });
    return pricingPolicy;
}
exports.createPricingPolicy = createPricingPolicy;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeletePricingPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deletePricingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.pricingPolicy.select = data.pricingPolicy.select || {
        "id": true,
        "amount": true,
        "currency": true,
        "Device": true,
        "_count": true
    };
    let pricingPolicy = await client["pricingPolicy"].delete(data.pricingPolicy);
    return pricingPolicy;
}
exports.deletePricingPolicy = deletePricingPolicy;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdatePricingPolicy} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updatePricingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let pricingPolicy = await client["pricingPolicy"].update(data.pricingPolicy);
    return pricingPolicy;
}
exports.updatePricingPolicy = updatePricingPolicy;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadPricingPolicy} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllPricingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.pricingPolicy) {
        throw new Error("pricingPolicy is mandatory and must be provided.");
    }
    else {
        data.pricingPolicy.select = data.pricingPolicy.select || {
            "id": true,
            "amount": true,
            "currency": true,
            "Device": true,
            "_count": true
        };
        let pricingPolicy = await client["pricingPolicy"].findMany(data.pricingPolicy);
        return pricingPolicy;
    }
}
exports.readAllPricingPolicy = readAllPricingPolicy;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcmljaW5nUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1wcmljaW5nUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLGlFQUFxRztBQUdyRyxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQXlCdkM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3hDLElBQXlCLEVBQ3pCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFFOUMsSUFBSSxhQUFhLEdBQUcsTUFBTSxNQUFNLENBQUMsZUFBZSxDQUFDLENBQUMsTUFBTSxDQUFDO1FBQ3hELElBQUksRUFBRSxJQUFJLENBQUMsYUFBYTtLQUN4QixDQUFDLENBQUM7SUFDSCxPQUFPLGFBQWEsQ0FBQztBQUN0QixDQUFDO0FBWEQsa0RBV0M7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FBQyxJQUF5QixFQUFFLFVBQTJCLEVBQUUsT0FBcUI7SUFDbkgsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFBLENBQUMsQ0FBQyxPQUFPLENBQUEsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUU1QyxJQUFJLENBQUMsYUFBYSxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsYUFBYSxDQUFDLE1BQU0sSUFBSTtRQUNyRCxJQUFJLEVBQUUsSUFBSTtRQUNWLFFBQVEsRUFBRSxJQUFJO1FBQ2QsVUFBVSxFQUFFLElBQUk7UUFDaEIsUUFBUSxFQUFFLElBQUk7UUFDZCxRQUFRLEVBQUUsSUFBSTtLQUNqQixDQUFBO0lBRUosSUFBSSxhQUFhLEdBQUcsTUFBTSxNQUFNLENBQUMsZUFBZSxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUMsQ0FBQztJQUMxRSxPQUFPLGFBQWEsQ0FBQztBQUN6QixDQUFDO0FBYkQsa0RBYUM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FDckMsSUFBeUIsRUFDekIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQTtJQUM3QyxJQUFJLGFBQWEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxlQUFlLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxDQUFBO0lBRTVFLE9BQU8sYUFBYSxDQUFBO0FBQ3hCLENBQUM7QUFURCxrREFTQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUN0QyxJQUF1QixFQUN2QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFBO0lBRTdDLElBQUksQ0FBQyxJQUFJLENBQUMsYUFBYSxFQUFFO1FBQ3JCLE1BQU0sSUFBSSxLQUFLLENBQUMsa0RBQWtELENBQUMsQ0FBQztLQUN2RTtTQUFNO1FBQ0gsSUFBSSxDQUFDLGFBQWEsQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLGFBQWEsQ0FBQyxNQUFNLElBQUk7WUFDckQsSUFBSSxFQUFFLElBQUk7WUFDVixRQUFRLEVBQUUsSUFBSTtZQUNkLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsUUFBUSxFQUFFLElBQUk7U0FDakIsQ0FBQTtRQUVELElBQUksYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGVBQWUsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLENBQUM7UUFDL0UsT0FBTyxhQUFhLENBQUM7S0FDeEI7QUFDTCxDQUFDO0FBckJELG9EQXFCQyJ9