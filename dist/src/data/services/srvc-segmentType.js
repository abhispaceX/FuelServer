"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSegmentType = exports.readSegmentType = exports.deleteSegmentType = exports.createSegmentType = void 0;
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateSegmentType} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createSegmentType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let segmentType = await client["segmentType"].create({
        data: data.segmentType,
    });
    return segmentType;
}
exports.createSegmentType = createSegmentType;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteSegmentType} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteSegmentType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.segmentType.select = data.segmentType.select || {
        "id": true,
        "name": true,
        "Segment": true,
        "_count": true
    };
    let segmentType = await client["segmentType"].delete(data.segmentType);
    return segmentType;
}
exports.deleteSegmentType = deleteSegmentType;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadSegmentType} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readSegmentType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.segmentType) {
        throw new Error("segmentType is mandatory and must be provided.");
    }
    else {
        data.segmentType.select = data.segmentType.select || {
            "id": true,
            "name": true,
            "Segment": true,
            "_count": true
        };
        let segmentType = await client["segmentType"].findMany(data.segmentType);
        return segmentType;
    }
}
exports.readSegmentType = readSegmentType;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateSegmentType} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateSegmentType(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let segmentType = await client["segmentType"].update(data.segmentType);
    return segmentType;
}
exports.updateSegmentType = updateSegmentType;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZWdtZW50VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc2VnbWVudFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsdUVBSTRDO0FBRzVDLE1BQU0sZUFBZSxHQUFHLElBQUksNkJBQWMsRUFBRSxDQUFDO0FBeUI3Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FDdEMsSUFBdUIsRUFDdkIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUV2RCxJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsQ0FBQyxNQUFNLENBQUM7UUFDcEQsSUFBSSxFQUFFLElBQUksQ0FBQyxXQUFXO0tBQ3RCLENBQUMsQ0FBQztJQUNILE9BQU8sV0FBVyxDQUFDO0FBQ3BCLENBQUM7QUFYRCw4Q0FXQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUN0QyxJQUF1QixFQUN2QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXBELElBQUksQ0FBQyxXQUFXLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxXQUFXLENBQUMsTUFBTSxJQUFJO1FBQ2pELElBQUksRUFBRSxJQUFJO1FBQ1YsTUFBTSxFQUFFLElBQUk7UUFDWixTQUFTLEVBQUUsSUFBSTtRQUNmLFFBQVEsRUFBRSxJQUFJO0tBQ2pCLENBQUE7SUFFSixJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDO0lBQ3ZFLE9BQU8sV0FBVyxDQUFDO0FBQ3BCLENBQUM7QUFoQkQsOENBZ0JDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUNwQyxJQUFxQixFQUNyQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksQ0FBQyxJQUFJLENBQUMsV0FBVyxFQUFFO1FBQ3RCLE1BQU0sSUFBSSxLQUFLLENBQUMsZ0RBQWdELENBQUMsQ0FBQztLQUNsRTtTQUFNO1FBQ04sSUFBSSxDQUFDLFdBQVcsQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLFdBQVcsQ0FBQyxNQUFNLElBQUk7WUFDcEQsSUFBSSxFQUFFLElBQUk7WUFDVixNQUFNLEVBQUUsSUFBSTtZQUNaLFNBQVMsRUFBRSxJQUFJO1lBQ2YsUUFBUSxFQUFFLElBQUk7U0FDZCxDQUFBO1FBRUQsSUFBSSxXQUFXLEdBQUcsTUFBTSxNQUFNLENBQUMsYUFBYSxDQUFDLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQztRQUN6RSxPQUFPLFdBQVcsQ0FBQztLQUNuQjtBQUNGLENBQUM7QUFwQkQsMENBb0JDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQ3RDLElBQXVCLEVBQ3ZCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFDdkQsSUFBSSxXQUFXLEdBQUcsTUFBTSxNQUFNLENBQUMsYUFBYSxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQztJQUV2RSxPQUFPLFdBQVcsQ0FBQztBQUNwQixDQUFDO0FBVEQsOENBU0MifQ==