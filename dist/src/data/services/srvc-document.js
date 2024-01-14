"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcDocumentUpdateMany = exports.srvcDocumentUpdate = exports.srvcDocumentReadMany = exports.srvcDocumentReadFirstorThrow = exports.srvcDocumentReadFirst = exports.srvcDocumentReadManyById = exports.srvcDocumentReadById = exports.srvcDocumentRead = exports.srvcDocumentDeleteMany = exports.srvcDocumentDelete = exports.srvcDocumentCreateMany = exports.srvcDocumentCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    MaintenanceReports: true,
    Project: true,
    ServiceReports: true,
};
/**
 * Creates an document and an associated account in a database.
 *
 * @param {postgresPrisma.DocumentCreateArgs} query - An object containing document and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created document.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcDocumentCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let document = await client.document.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: document.id, data: document }]);
    return document;
}
exports.srvcDocumentCreate = srvcDocumentCreate;
/**
 * Creates an document and an associated account in a database.
 *
 * @param {postgresPrisma.DocumentCreateManyArgs} query - An object containing document and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created document.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcDocumentCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.document.createMany(query);
    let where = query.data;
    let documents = await client.document.findMany({
        where: where,
        include: include
    });
    for (let document of documents) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: document.id, data: document }]);
    }
    return documents;
}
exports.srvcDocumentCreateMany = srvcDocumentCreateMany;
/**
 * Deletes an document, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.DocumentDeleteArgs} query - An object containing information related to the document to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted document if successful.
 * @throws {Error} - If the document or associated entities are not found or the operation is not valid.
 */
async function srvcDocumentDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let document = await client.document.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: document.id }]);
    return document;
}
exports.srvcDocumentDelete = srvcDocumentDelete;
/**
 * Deletes an document, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.DocumentDeleteManyArgs} query - An object containing information related to the document to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted document if successful.
 * @throws {Error} - If the document or associated entities are not found or the operation is not valid.
 */
async function srvcDocumentDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let documents = await client.document.findMany({
        where: query.where,
        include: include
    });
    await client.document.deleteMany(query);
    for (let document of documents) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: document.id }]);
    }
    return documents;
}
exports.srvcDocumentDeleteMany = srvcDocumentDeleteMany;
/**
 * Finds and retrieves an document from a database based on specified criteria.
 *
 * @param {postgresPrisma.DocumentFindUniqueArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDocumentRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.document.findUnique(query);
}
exports.srvcDocumentRead = srvcDocumentRead;
/**
 * Finds and retrieves an document from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDocumentReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let document = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!document[0]) {
        document = await client.document.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (document) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: document }]);
        }
        return document;
    }
    return document[0];
}
exports.srvcDocumentReadById = srvcDocumentReadById;
/**
 * Finds and retrieves documents from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDocumentReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let documents = [];
    await Promise.all(ids.map(async (id) => {
        let document = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!document[0]) {
            document = await client.document.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (document) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: document }]);
            }
            documents.push(document);
        }
        else {
            documents.push(document[0]);
        }
    }));
    return documents;
}
exports.srvcDocumentReadManyById = srvcDocumentReadManyById;
/**
 * Finds and retrieves first document from a database based on specified criteria.
 *
 * @param {postgresPrisma.DocumentFindFirstArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDocumentReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.document.findFirst(query);
}
exports.srvcDocumentReadFirst = srvcDocumentReadFirst;
/**
 * Finds and retrieves first document from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.DocumentFindFirstOrThrowArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDocumentReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.document.findFirstOrThrow(query);
}
exports.srvcDocumentReadFirstorThrow = srvcDocumentReadFirstorThrow;
/**
 * Finds and retrieves documents from a database based on specified criteria.
 *
 * @param {postgresPrisma.DocumentFindManyArgs} query - An object containing search criteria and options for document retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of documents that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDocumentReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.document.findMany(query);
}
exports.srvcDocumentReadMany = srvcDocumentReadMany;
/**
 * Updates a document in a database based on the provided data.
 *
 * @param {postgresPrisma.DocumentUpdateArgs} query - An object containing information for updating the document.
 * @returns {Promise<Object>} - A Promise that resolves to the updated document if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcDocumentUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let document = await client.document.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: document.id, data: document }]);
    return document;
}
exports.srvcDocumentUpdate = srvcDocumentUpdate;
/**
 * Updates documents in a database based on the provided data.
 *
 * @param {postgresPrisma.DocumentUpdateManyArgs} query - An object containing information for updating the document.
 * @returns {Promise<Object>} - A Promise that resolves to the updated document if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcDocumentUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.document.updateMany(query);
    let documents = await client.document.findMany({
        where: query.where,
        include: include
    });
    for (let document of documents) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: document.id, data: document }]);
    }
    return documents;
}
exports.srvcDocumentUpdateMany = srvcDocumentUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kb2N1bWVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtZG9jdW1lbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQUtyQyxJQUFJLE9BQU8sR0FBRztJQUNiLGtCQUFrQixFQUFFLElBQUk7SUFDeEIsT0FBTyxFQUFFLElBQUk7SUFDYixjQUFjLEVBQUUsSUFBSTtDQUNwQixDQUFBO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUFFLEtBQXdDLEVBQUUsVUFBc0M7SUFDekgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLE1BQU0sQ0FBQztRQUMzQyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLFFBQVEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBQyxDQUFDLENBQUMsQ0FBQTtJQUM5RCxPQUFPLFFBQVEsQ0FBQTtBQUNoQixDQUFDO0FBUkQsZ0RBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsc0JBQXNCLENBQUUsS0FBNEMsRUFBRSxVQUFzQztJQUNqSSxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxNQUFNLE1BQU0sQ0FBQyxRQUFRLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3hDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENBQUE7SUFDM0Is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