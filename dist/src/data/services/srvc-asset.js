"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAsset = exports.readAsset = exports.deleteAsset = exports.createAsset = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
//CreateAsset, UpdateAsset, DeleteAsset, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateAsset} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let asset = await client["asset"].create({
        data: data.asset,
    });
    return asset;
}
exports.createAsset = createAsset;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteAsset} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.asset.select = data.asset.select || {
        "id": true,
        "serialNumber": true,
        "location": true,
        "activeAction": true,
        "actionHistory": true,
        "assetState": true,
        "configuration": true,
        "communicationPolicyId": true,
        "isDeleted": true,
        "Item": true,
        "Device": true
    };
    let asset = await client["asset"].delete(data.asset);
    return asset;
}
exports.deleteAsset = deleteAsset;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadAsset} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.asset) {
        throw new Error("asset is mandatory and must be provided.");
    }
    else {
        data.asset.select = data.asset.select || {
            "id": true,
            "serialNumber": true,
            "location": true,
            "activeAction": true,
            "actionHistory": true,
            "assetState": true,
            "configuration": true,
            "communicationPolicyId": true,
            "isDeleted": true,
            "Item": true,
            "Device": true
        };
        let asset = await client["asset"].findMany(data.asset);
        return asset;
    }
}
exports.readAsset = readAsset;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateAsset} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let asset = await client["asset"].update(data.asset);
    return asset;
}
exports.updateAsset = updateAsset;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hc3NldC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYXNzZXQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBR0EsaUVBR3lDO0FBR3pDLDRDQUE0QztBQUU1QyxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQXlCdkM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsV0FBVyxDQUFDLElBQWlCLEVBQUUsVUFBMkIsRUFBRSxPQUFxQjtJQUN0RyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBRTlDLElBQUksS0FBSyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUN4QyxJQUFJLEVBQUUsSUFBSSxDQUFDLEtBQUs7S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxLQUFLLENBQUM7QUFDZCxDQUFDO0FBUEQsa0NBT0M7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxXQUFXLENBQ2hDLElBQWlCLEVBQ2pCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFFM0MsSUFBSSxDQUFDLEtBQUssQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxNQUFNLElBQUk7UUFDckMsSUFBSSxFQUFFLElBQUk7UUFDVixjQUFjLEVBQUUsSUFBSTtRQUNwQixVQUFVLEVBQUUsSUFBSTtRQUNoQixjQUFjLEVBQUUsSUFBSTtRQUNwQixlQUFlLEVBQUUsSUFBSTtRQUNyQixZQUFZLEVBQUUsSUFBSTtRQUNsQixlQUFlLEVBQUUsSUFBSTtRQUNyQix1QkFBdUIsRUFBRSxJQUFJO1FBQzdCLFdBQVcsRUFBRSxJQUFJO1FBQ2pCLE1BQU0sRUFBRSxJQUFJO1FBQ1osUUFBUSxFQUFFLElBQUk7S0FDakIsQ0FBQTtJQUVKLElBQUksS0FBSyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLENBQUM7SUFFckQsT0FBTyxLQUFLLENBQUM7QUFDZCxDQUFDO0FBeEJELGtDQXdCQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLFNBQVMsQ0FDOUIsSUFBZSxFQUNmLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFFOUMsSUFBSSxDQUFDLElBQUksQ0FBQyxLQUFLLEVBQUU7UUFDaEIsTUFBTSxJQUFJLEtBQUssQ0FBQywwQ0FBMEMsQ0FBQyxDQUFDO0tBQzVEO1NBQU07UUFDTixJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU0sSUFBSTtZQUN4QyxJQUFJLEVBQUUsSUFBSTtZQUNWLGNBQWMsRUFBRSxJQUFJO1lBQ3BCLFVBQVUsRUFBRSxJQUFJO1lBQ2hCLGNBQWMsRUFBRSxJQUFJO1lBQ3BCLGVBQWUsRUFBRSxJQUFJO1lBQ3JCLFlBQVksRUFBRSxJQUFJO1lBQ2xCLGVBQWUsRUFBRSxJQUFJO1lBQ3JCLHVCQUF1QixFQUFFLElBQUk7WUFDN0IsV0FBVyxFQUFFLElBQUk7WUFDakIsTUFBTSxFQUFFLElBQUk7WUFDWixRQUFRLEVBQUUsSUFBSTtTQUNkLENBQUE7UUFFRCxJQUFJLEtBQUssR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBRXZELE9BQU8sS0FBSyxDQUFDO0tBQ2I7QUFDRixDQUFDO0FBNUJELDhCQTRCQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLFdBQVcsQ0FDaEMsSUFBaUIsRUFDakIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLEtBQUssR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBRXJELE9BQU8sS0FBSyxDQUFDO0FBQ2QsQ0FBQztBQVRELGtDQVNDIn0=