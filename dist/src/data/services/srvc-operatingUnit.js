"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOperatingUnit = exports.readAllOperatingUnit = exports.deleteOperatingUnit = exports.createOperatingUnit = void 0;
const srvc_segment_1 = require("./srvc-segment");
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOperatingUnit} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOperatingUnit(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let project = await client["operatingUnit"].create({
        data: data.operatingUnit,
    });
    return project;
}
exports.createOperatingUnit = createOperatingUnit;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOperatingUnit} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOperatingUnit(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.operatingUnit.select = data.operatingUnit.select || {
        "operatingUnitId": true,
        "projectId": true,
        "name": true,
        "operatingUnitTypeId": true,
        "assets": true,
        "addressId": true,
        "isDeleted": true,
        "createdAt": true,
        "updatedAt": true,
        "Project": true,
        "Address": true,
        "OperatingUnitType": true,
        "Segment": true,
        "Trigger": true,
        "SegmentType": true,
        "_count": true
    };
    let operatingUnit = await client["operatingUnit"].delete({
        where: data.operatingUnit.where,
        select: {
            ...data.operatingUnit.select,
            Segment: true,
        },
    });
    for (let segment of operatingUnit.Segment) {
        if (segment.segmentId) {
            data.segment = {
                where: {
                    ...data.segment?.where,
                    segmentId: segment.segmentId,
                }
            };
            await (0, srvc_segment_1.deleteSegment)(data, postgresTx, mongoTx);
        }
    }
    return operatingUnit;
}
exports.deleteOperatingUnit = deleteOperatingUnit;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadOperatingUnit} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllOperatingUnit(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.operatingUnit) {
        throw new Error("operatingUnit is mandatory and must be provided.");
    }
    else {
        data.operatingUnit.select = data.operatingUnit.select || {
            "operatingUnitId": true,
            "projectId": true,
            "name": true,
            "operatingUnitTypeId": true,
            "assets": true,
            "addressId": true,
            "isDeleted": true,
            "createdAt": true,
            "updatedAt": true,
            "Project": true,
            "Address": true,
            "OperatingUnitType": true,
            "Segment": true,
            "Trigger": true,
            "SegmentType": true,
            "_count": true
        };
        let operatingUnit = await client["operatingUnit"].findMany(data.operatingUnit);
        return operatingUnit;
    }
}
exports.readAllOperatingUnit = readAllOperatingUnit;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateOperatingUnit} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOperatingUnit(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let operatingUnit = await client["operatingUnit"].update(data.operatingUnit);
    return operatingUnit;
}
exports.updateOperatingUnit = updateOperatingUnit;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcGVyYXRpbmdVbml0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1vcGVyYXRpbmdVbml0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLGlEQUE4RDtBQUU5RCx1RUFHNEM7QUFFNUMsTUFBTSxlQUFlLEdBQUcsSUFBSSw2QkFBYyxFQUFFLENBQUM7QUEwQjdDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxJQUF5QixFQUN6QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLGVBQWUsQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUNsRCxJQUFJLEVBQUUsSUFBSSxDQUFDLGFBQWE7S0FDeEIsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxPQUFPLENBQUM7QUFDaEIsQ0FBQztBQVhELGtEQVdDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3hDLElBQXlCLEVBQ3pCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFFcEQsSUFBSSxDQUFDLGFBQWEsQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLGFBQWEsQ0FBQyxNQUFNLElBQUk7UUFDM0QsaUJBQWlCLEVBQUUsSUFBSTtRQUN2QixXQUFXLEVBQUUsSUFBSTtRQUNqQixNQUFNLEVBQUUsSUFBSTtRQUNaLHFCQUFxQixFQUFFLElBQUk7UUFDM0IsUUFBUSxFQUFFLElBQUk7UUFDZCxXQUFXLEVBQUUsSUFBSTtRQUNqQixXQUFXLEVBQUUsSUFBSTtRQUNqQixXQUFXLEVBQUUsSUFBSTtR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