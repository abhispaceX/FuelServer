"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyDocument = exports.updateOneDocument = exports.readManyDocument = exports.readOneDocument = exports.deleteManyDocument = exports.deleteOneDocument = exports.createManyDocument = exports.createOneDocument = void 0;
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneDocument} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneDocument(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let document = await client["document"].create(data.document);
    return document;
}
exports.createOneDocument = createOneDocument;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyDocument} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyDocument(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let promises = [];
    for (let createDocument of data) {
        promises.push(createOneDocument(createDocument, postgresTx, mongoTx));
    }
    let documents = await Promise.all(promises);
    return documents;
}
exports.createManyDocument = createManyDocument;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneDocument} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneDocument(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.document.select = data.document.select || {
        "id": true,
        "name": true,
        "type": true,
        "url": true,
        "projectId": true,
        "Project": true,
        "ServiceReport": true,
        "MaintenanceReport": true,
        "_count": true
    };
    let document = await client["document"].delete(data.document);
    return document;
}
exports.deleteOneDocument = deleteOneDocument;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyDocument} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyDocument(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let promises = [];
    for (let deleteDocument of data) {
        promises.push(deleteOneDocument(deleteDocument, postgresTx, mongoTx));
    }
    let documents = await Promise.all(promises);
    return documents;
}
exports.deleteManyDocument = deleteManyDocument;
/**
 * Finds and retrieves a document from a database based on specified criteria.
 *
 * @param {ReadOneDocument} data - An object containing search criteria and options for document retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneDocument(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.document) {
        throw new Error("document is mandatory and must be provided.");
    }
    else {
        if (!data.document.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let document = await client["document"].findUnique(data.document);
            return document;
        }
    }
}
exports.readOneDocument = readOneDocument;
/**
 * Finds and retrieves documents from a database based on specified criteria.
 *
 * @param {ReadManyDocument} data - An object containing search criteria and options for document retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyDocument(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.document) {
        throw new Error("document is mandatory and must be provided.");
    }
    else {
        let document = await client["document"].findMany(data.document);
        return document;
    }
}
exports.readManyDocument = readManyDocument;
/**
 * Updates a document in a database based on the provided data.
 *
 * @param {UpdateOneDocument} data - An object containing information for updating the document.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated document if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneDocument(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.document) {
        throw new Error("document is mandatory and must be provided.");
    }
    else {
        if (!data.document.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let document = await client["document"].update(data.document);
            return document;
        }
    }
}
exports.updateOneDocument = updateOneDocument;
/**
 * Updates documents in a database based on the provided data.
 *
 * @param {UpdateManyDocument} data - An object containing information for updating the document.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated document if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyDocument(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.document) {
        throw new Error("document is mandatory and must be provided.");
    }
    else {
        let document = await client["document"].updateMany(data.document);
        return document;
    }
}
exports.updateManyDocument = updateManyDocument;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kb2N1bWVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtZG9jdW1lbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsdUVBRzRDO0FBRTVDLE1BQU0sZUFBZSxHQUFHLElBQUksNkJBQWMsRUFBRSxDQUFDO0FBMEM3Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FDdEMsSUFBdUIsRUFDdkIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUN2RCxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxVQUFVLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQzlELE9BQU8sUUFBUSxDQUFDO0FBQ2pCLENBQUM7QUFSRCw4Q0FRQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUN2QyxJQUF5QixFQUN6QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUEsQ0FBQyxDQUFDLFVBQVUsQ0FBQSxDQUFDLENBQUMsZUFBZSxDQUFDO0lBQ3JELElBQUksUUFBUSxHQUFtQixFQUFFLENBQUM7SUFDbEMsS0FBSyxJQUFJLGNBQWMsSUFBSSxJQUFJLEVBQUU7UUFDaEMsUUFBUSxDQUFDLElBQUksQ0FBQyxpQkFBaUIsQ0FBQyxjQUFjLEVBQUUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUM7S0FDdEU7SUFFRCxJQUFJLFNBQVMsR0FBRyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7SUFFNUMsT0FBTyxTQUFTLENBQUM7QUFDbEIsQ0FBQztBQWRELGdEQWNDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFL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