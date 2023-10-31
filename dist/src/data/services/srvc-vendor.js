"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyVendor = exports.updateOneVendor = exports.readManyVendor = exports.readOneVendor = exports.deleteManyVendor = exports.deleteOneVendor = exports.createManyVendors = exports.createOneVendor = void 0;
const postgresClient_1 = require("../prisma/generated/postgresClient");
//CreateOneVendor, UpdateVendor, DeleteOneVendor, get
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneVendor} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneVendor(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let vendor = await client["vendor"].create(data.vendor);
    return vendor;
}
exports.createOneVendor = createOneVendor;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyVendor} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyVendors(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let promises = [];
    for (let createVendor of data) {
        promises.push(createOneVendor(createVendor, postgresTx, mongoTx));
    }
    let vendors = await Promise.all(promises);
    return vendors;
}
exports.createManyVendors = createManyVendors;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneVendor} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneVendor(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.vendor.select = data.vendor.select || {
        "id": true,
        "organizationId": true,
        "name": true,
        "vendorTypeId": true,
        "industry": true,
        "Organization": true,
        "VendorType": true
    };
    let vendor = await client["vendor"].delete(data.vendor);
    return vendor;
}
exports.deleteOneVendor = deleteOneVendor;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyVendors} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyVendor(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let promises = [];
    for (let deleteVendor of data) {
        promises.push(deleteOneVendor(deleteVendor, postgresTx, mongoTx));
    }
    let vendors = await Promise.all(promises);
    return vendors;
}
exports.deleteManyVendor = deleteManyVendor;
/**
 * Finds and retrieves a vendor from a database based on specified criteria.
 *
 * @param {ReadOneVendor} data - An object containing search criteria and options for vendor retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneVendor(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.vendor) {
        throw new Error("vendor is mandatory and must be provided.");
    }
    else {
        if (!data.vendor.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let vendor = await client["vendor"].findUnique(data.vendor);
            return vendor;
        }
    }
}
exports.readOneVendor = readOneVendor;
/**
 * Finds and retrieves vendors from a database based on specified criteria.
 *
 * @param {ReadManyVendor} data - An object containing search criteria and options for vendor retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyVendor(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.vendor) {
        throw new Error("vendor is mandatory and must be provided.");
    }
    else {
        let vendor = await client["vendor"].findMany(data.vendor);
        return vendor;
    }
}
exports.readManyVendor = readManyVendor;
/**
 * Updates a vendor in a database based on the provided data.
 *
 * @param {UpdateOneVendor} data - An object containing information for updating the vendor.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated vendor if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneVendor(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.vendor) {
        throw new Error("vendor is mandatory and must be provided.");
    }
    else {
        if (!data.vendor.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let vendor = await client["vendor"].update(data.vendor);
            return vendor;
        }
    }
}
exports.updateOneVendor = updateOneVendor;
/**
 * Updates vendors in a database based on the provided data.
 *
 * @param {UpdateManyVendor} data - An object containing information for updating the vendor.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated vendor if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyVendor(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.vendor) {
        throw new Error("vendor is mandatory and must be provided.");
    }
    else {
        let vendor = await client["vendor"].updateMany(data.vendor);
        return vendor;
    }
}
exports.updateManyVendor = updateManyVendor;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy12ZW5kb3IuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXZlbmRvci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSx1RUFJNEM7QUFHNUMscURBQXFEO0FBRXJELE1BQU0sZUFBZSxHQUFHLElBQUksNkJBQWMsRUFBRSxDQUFDO0FBcUM3Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxlQUFlLENBQUMsSUFBcUIsRUFBRSxVQUEyQixFQUFFLE9BQXFCO0lBQzlHLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFFdkQsSUFBSSxNQUFNLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUN4RCxPQUFPLE1BQU0sQ0FBQztBQUNmLENBQUM7QUFMRCwwQ0FLQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUFDLElBQXVCLEVBQUUsVUFBMkIsRUFBRSxPQUFxQjtJQUNsSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksUUFBUSxHQUFtQixFQUFFLENBQUM7SUFDbEMsS0FBSyxJQUFJLFlBQVksSUFBSSxJQUFJLEVBQUU7UUFDOUIsUUFBUSxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUMsWUFBWSxFQUFFLFVBQVUsRUFBRSxPQUFPLENBQUMsQ0FBQyxDQUFDO0tBQ2xFO0lBRUQsSUFBSSxPQUFPLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBRTFDLE9BQU8sT0FBTyxDQUFDO0FBQ2hCLENBQUM7QUFYRCw4Q0FXQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxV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