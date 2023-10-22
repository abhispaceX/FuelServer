"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCondition = exports.readCondition = exports.deleteCondition = exports.createCondition = void 0;
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateCondition} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createCondition(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let condition = await client["condition"].create({
        data: data.condition,
    });
    return condition;
}
exports.createCondition = createCondition;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteCondition} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteCondition(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.condition.select = data.condition.select || {
        "id": true,
        "parameter": true,
        "rangeMin": true,
        "rangeMax": true,
        "isMet": true,
        "Event": true,
        "_count": true
    };
    let condition = await client["condition"].delete(data.condition);
    return condition;
}
exports.deleteCondition = deleteCondition;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadCondition} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readCondition(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.condition) {
        throw new Error("condition is mandatory and must be provided.");
    }
    else {
        data.condition.select = data.condition.select || {
            "id": true,
            "parameter": true,
            "rangeMin": true,
            "rangeMax": true,
            "isMet": true,
            "Event": true,
            "_count": true
        };
        let condition = await client["condition"].findMany(data.condition);
        return condition;
    }
}
exports.readCondition = readCondition;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateCondition} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateCondition(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let condition = await client["condition"].update(data.condition);
    return condition;
}
exports.updateCondition = updateCondition;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25kaXRpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWNvbmRpdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx1RUFJNEM7QUFLNUMsTUFBTSxlQUFlLEdBQUcsSUFBSSw2QkFBYyxFQUFFLENBQUM7QUF5QjdDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGVBQWUsQ0FDcEMsSUFBcUIsRUFDckIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUV2RCxJQUFJLFNBQVMsR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsQ0FBQyxNQUFNLENBQUM7UUFDaEQsSUFBSSxFQUFFLElBQUksQ0FBQyxTQUFTO0tBQ3BCLENBQUMsQ0FBQztJQUNILE9BQU8sU0FBUyxDQUFDO0FBQ2xCLENBQUM7QUFYRCwwQ0FXQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGVBQWUsQ0FBQyxJQUFxQixFQUFFLFVBQTJCLEVBQUUsT0FBcUI7SUFDM0csSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFBLENBQUMsQ0FBQyxVQUFVLENBQUEsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUVyRCxJQUFJLENBQUMsU0FBUyxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLE1BQU0sSUFBSTtRQUM3QyxJQUFJLEVBQUUsSUFBSTtRQUNWLFdBQVcsRUFBRSxJQUFJO1FBQ2pCLFVBQVUsRUFBRSxJQUFJO1FBQ2hCLFVBQVUsRUFBRSxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxJQUFJO1FBQ2IsT0FBTyxFQUFFLElBQUk7UUFDYixRQUFRLEVBQUUsSUFBSTtLQUNqQixDQUFBO0lBRUosSUFBSSxTQUFTLEdBQUcsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztJQUM5RCxPQUFPLFNBQVMsQ0FBQztBQUNyQixDQUFDO0FBZkQsMENBZUM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxhQUFhLENBQy9CLElBQW1CLEVBQ25CLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUE7SUFFdEQsSUFBSSxDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUU7UUFDakIsTUFBTSxJQUFJLEtBQUssQ0FBQyw4Q0FBOEMsQ0FBQyxDQUFDO0tBQ25FO1NBQU07UUFDSCxJQUFJLENBQUMsU0FBUyxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLE1BQU0sSUFBSTtZQUM3QyxJQUFJLEVBQUUsSUFBSTtZQUNWLFdBQVcsRUFBRSxJQUFJO1lBQ2pCLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLE9BQU8sRUFBRSxJQUFJO1lBQ2IsT0FBTyxFQUFFLElBQUk7WUFDYixRQUFRLEVBQUUsSUFBSTtTQUNqQixDQUFBO1FBRUQsSUFBSSxTQUFTLEdBQUcsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQztRQUNuRSxPQUFPLFNBQVMsQ0FBQztLQUNwQjtBQUNMLENBQUM7QUF2QkQsc0NBdUJDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUNqQyxJQUFxQixFQUNyQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFBO0lBQ3RELElBQUksU0FBUyxHQUFHLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUE7SUFFaEUsT0FBTyxTQUFTLENBQUE7QUFDcEIsQ0FBQztBQVRELDBDQVNDIn0=