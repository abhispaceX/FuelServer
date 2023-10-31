"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOperatingUnitType = exports.readAllOperatingUnitType = exports.deleteOperatingUnitType = exports.createOperatingUnitType = void 0;
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOperatingUnitType} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOperatingUnitType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let operatingUnitType = await client["operatingUnitType"].create({
        data: data.operatingUnitType,
    });
    return operatingUnitType;
}
exports.createOperatingUnitType = createOperatingUnitType;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOperatingUnitType} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOperatingUnitType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.operatingUnitType.select = data.operatingUnitType.select || {
        "id": true,
        "name": true,
        "OperatingUnit": true,
        "_count": true
    };
    let operatingUnitType = await client["operatingUnitType"].delete(data.operatingUnitType);
    return operatingUnitType;
}
exports.deleteOperatingUnitType = deleteOperatingUnitType;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadOperatingUnitType} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllOperatingUnitType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.operatingUnitType) {
        throw new Error("operatingUnitType is mandatory and must be provided.");
    }
    else {
        data.operatingUnitType.select = data.operatingUnitType.select || {
            "id": true,
            "name": true,
            "OperatingUnit": true,
            "_count": true
        };
        let operatingUnitType = await client["operatingUnitType"].findMany(data.operatingUnitType);
        return operatingUnitType;
    }
}
exports.readAllOperatingUnitType = readAllOperatingUnitType;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateOperatingUnitType} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOperatingUnitType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let operatingUnitType = await client["operatingUnitType"].update(data.operatingUnitType);
    return operatingUnitType;
}
exports.updateOperatingUnitType = updateOperatingUnitType;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcGVyYXRpbmdVbml0VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtb3BlcmF0aW5nVW5pdFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsdUVBRzRDO0FBRzVDLE1BQU0sZUFBZSxHQUFHLElBQUksNkJBQWMsRUFBRSxDQUFDO0FBeUI3Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FDNUMsSUFBNkIsRUFDN0IsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUV2RCxJQUFJLGlCQUFpQixHQUFHLE1BQU0sTUFBTSxDQUFDLG1CQUFtQixDQUFDLENBQUMsTUFBTSxDQUFDO1FBQ2hFLElBQUksRUFBRSxJQUFJLENBQUMsaUJBQWlCO0tBQzVCLENBQUMsQ0FBQztJQUNILE9BQU8saUJBQWlCLENBQUM7QUFDMUIsQ0FBQztBQVhELDBEQVdDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQUMsSUFBNkIsRUFBRSxVQUEyQixFQUFFLE9BQXFCO0lBQzNILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQSxDQUFDLENBQUMsVUFBVSxDQUFBLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFFckQsSUFBSSxDQUFDLGlCQUFpQixDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsaUJBQWlCLENBQUMsTUFBTSxJQUFJO1FBQzdELElBQUksRUFBRSxJQUFJO1FBQ1YsTUFBTSxFQUFFLElBQUk7UUFDWixlQUFlLEVBQUUsSUFBSTtRQUNyQixRQUFRLEVBQUUsSUFBSTtLQUNqQixDQUFBO0lBRUosSUFBSSxpQkFBaUIsR0FBRyxNQUFNLE1BQU0sQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsQ0FBQztJQUN0RixPQUFPLGlCQUFpQixDQUFDO0FBQzdCLENBQUM7QUFaRCwwREFZQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHdCQUF3QixDQUMxQyxJQUEyQixFQUMzQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFBO0lBRXRELElBQUksQ0FBQyxJQUFJLENBQUMsaUJBQWlCLEVBQUU7UUFDekIsTUFBTSxJQUFJLEtBQUssQ0FBQyxzREFBc0QsQ0FBQyxDQUFDO0tBQzNFO1NBQU07UUFDSCxJQUFJLENBQUMsaUJBQWlCLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxNQUFNLElBQUk7WUFDN0QsSUFBSSxFQUFFLElBQUk7WUFDVixNQUFNLEVBQUUsSUFBSTtZQUNaLGVBQWUsRUFBRSxJQUFJO1lBQ3JCLFFBQVEsRUFBRSxJQUFJO1NBQ2pCLENBQUE7UUFFRCxJQUFJLGlCQUFpQixHQUFHLE1BQU0sTUFBTSxDQUFDLG1CQUFtQixDQUFDLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxDQUFDO1FBQzNGLE9BQU8saUJBQWlCLENBQUM7S0FDNUI7QUFDTCxDQUFDO0FBcEJELDREQW9CQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUN6QyxJQUE2QixFQUM3QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFBO0lBQ3RELElBQUksaUJBQWlCLEdBQUcsTUFBTSxNQUFNLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLENBQUE7SUFFeEYsT0FBTyxpQkFBaUIsQ0FBQTtBQUM1QixDQUFDO0FBVEQsMERBU0MifQ==