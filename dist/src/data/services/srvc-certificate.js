"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyCertificate = exports.updateOneCertificate = exports.readManyCertificate = exports.readOneCertificate = exports.deleteManyCertificate = exports.deleteOneCertificate = exports.createManyCertificate = exports.createOneCertificate = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneCertificate} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneCertificate(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let certificate = await client["certificate"].create(data.certificate);
    return certificate;
}
exports.createOneCertificate = createOneCertificate;
async function createManyCertificate(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createCertificate of data) {
        promises.push(createOneCertificate(createCertificate, postgresTx, mongoTx));
    }
    let certificates = await Promise.all(promises);
    return certificates;
}
exports.createManyCertificate = createManyCertificate;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneCertificate} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneCertificate(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.certificate.select = data.certificate.select || {
        "id": true,
        "certificateId": true,
        "certificateARN": true,
        "certificatePEM": true,
        "privateKey": true,
        "publicKey": true,
        "ConnectionPolicy": true,
    };
    let certificate = await client["certificate"].delete(data.certificate);
    return certificate;
}
exports.deleteOneCertificate = deleteOneCertificate;
async function deleteManyCertificate(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteCertificate of data) {
        promises.push(deleteOneCertificate(deleteCertificate, postgresTx, mongoTx));
    }
    let certificates = await Promise.all(promises);
    return certificates;
}
exports.deleteManyCertificate = deleteManyCertificate;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadOneCertificate} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneCertificate(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.certificate) {
        throw new Error("certificate is mandatory and must be provided.");
    }
    else {
        if (!data.certificate.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let certificate = await client["certificate"].findUnique(data.certificate);
            return certificate;
        }
    }
}
exports.readOneCertificate = readOneCertificate;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadManyCertificate} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyCertificate(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.certificate) {
        throw new Error("certificate is mandatory and must be provided.");
    }
    else {
        let certificate = await client["certificate"].findMany(data.certificate);
        return certificate;
    }
}
exports.readManyCertificate = readManyCertificate;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateOneCertificate} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneCertificate(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.certificate) {
        throw new Error("certificate is mandatory and must be provided.");
    }
    else {
        if (!data.certificate.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let certificate = await client["certificate"].update(data.certificate);
            return certificate;
        }
    }
}
exports.updateOneCertificate = updateOneCertificate;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateManyCertificate} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyCertificate(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.certificate) {
        throw new Error("certificate is mandatory and must be provided.");
    }
    else {
        let certificate = await client["certificate"].updateMany(data.certificate);
        return certificate;
    }
}
exports.updateManyCertificate = updateManyCertificate;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jZXJ0aWZpY2F0ZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtY2VydGlmaWNhdGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsaUVBR3lDO0FBR3pDLE1BQU0sWUFBWSxHQUFHLElBQUksMEJBQVcsRUFBRSxDQUFDO0FBZ0N2Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxvQkFBb0IsQ0FDekMsSUFBMEIsRUFDMUIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxhQUFhLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDO0lBQ3ZFLE9BQU8sV0FBVyxDQUFDO0FBQ3BCLENBQUM7QUFSRCxvREFRQztBQUVNLEtBQUssVUFBVSxxQkFBcUIsQ0FDMUMsSUFBNEIsRUFDNUIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLFFBQVEsR0FBbUIsRUFBRSxDQUFDO0lBQ2xDLEtBQUssSUFBSSxpQkFBaUIsSUFBSSxJQUFJLEVBQUU7UUFDbkMsUUFBUSxDQUFDLElBQUksQ0FBQyxvQkFBb0IsQ0FBQyxpQkFBaUIsRUFBRSxVQUFVLEVBQUUsT0FBTyxDQUFDLENBQUMsQ0FBQztLQUM1RTtJQUVELElBQUksWUFBWSxHQUFHLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQztJQUUvQyxPQUFPLFlBQVksQ0FBQztBQUNyQixDQUFDO0FBZEQsc0RBY0M7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxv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