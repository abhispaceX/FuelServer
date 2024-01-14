"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActionSequenceUpdateMany = exports.srvcActionSequenceUpdate = exports.srvcActionSequenceReadMany = exports.srvcActionSequenceReadFirstorThrow = exports.srvcActionSequenceReadFirst = exports.srvcActionSequenceReadManyById = exports.srvcActionSequenceReadById = exports.srvcActionSequenceRead = exports.srvcActionSequenceDeleteMany = exports.srvcActionSequenceDelete = exports.srvcActionSequenceCreateMany = exports.srvcActionSequenceCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    AutomationLog: true,
    Events: true,
    Scene: true,
    Schedule: true,
    Trigger: true,
};
/**
 * Creates an actionSequence and an associated account in a database.
 *
 * @param {postgresPrisma.ActionSequenceCreateArgs} query - An object containing actionSequence and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created actionSequence.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActionSequenceCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let actionSequence = await client.actionSequence.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: actionSequence.id, data: actionSequence }]);
    return actionSequence;
}
exports.srvcActionSequenceCreate = srvcActionSequenceCreate;
/**
 * Creates an actionSequence and an associated account in a database.
 *
 * @param {postgresPrisma.ActionSequenceCreateManyArgs} query - An object containing actionSequence and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created actionSequence.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActionSequenceCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.actionSequence.createMany(query);
    let where = query.data;
    let actionSequences = await client.actionSequence.findMany({
        where: where,
        include: include
    });
    for (let actionSequence of actionSequences) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: actionSequence.id, data: actionSequence }]);
    }
    return actionSequences;
}
exports.srvcActionSequenceCreateMany = srvcActionSequenceCreateMany;
/**
 * Deletes an actionSequence, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ActionSequenceDeleteArgs} query - An object containing information related to the actionSequence to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted actionSequence if successful.
 * @throws {Error} - If the actionSequence or associated entities are not found or the operation is not valid.
 */
async function srvcActionSequenceDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let actionSequence = await client.actionSequence.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: actionSequence.id }]);
    return actionSequence;
}
exports.srvcActionSequenceDelete = srvcActionSequenceDelete;
/**
 * Deletes an actionSequence, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ActionSequenceDeleteManyArgs} query - An object containing information related to the actionSequence to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted actionSequence if successful.
 * @throws {Error} - If the actionSequence or associated entities are not found or the operation is not valid.
 */
async function srvcActionSequenceDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let actionSequences = await client.actionSequence.findMany({
        where: query.where,
        include: include
    });
    await client.actionSequence.deleteMany(query);
    for (let actionSequence of actionSequences) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: actionSequence.id }]);
    }
    return actionSequences;
}
exports.srvcActionSequenceDeleteMany = srvcActionSequenceDeleteMany;
/**
 * Finds and retrieves an actionSequence from a database based on specified criteria.
 *
 * @param {postgresPrisma.ActionSequenceFindUniqueArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.actionSequence.findUnique(query);
}
exports.srvcActionSequenceRead = srvcActionSequenceRead;
/**
 * Finds and retrieves an actionSequence from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let actionSequence = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!actionSequence[0]) {
        actionSequence = await client.actionSequence.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (actionSequence) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: actionSequence }]);
        }
        return actionSequence;
    }
    return actionSequence[0];
}
exports.srvcActionSequenceReadById = srvcActionSequenceReadById;
/**
 * Finds and retrieves actionSequences from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let actionSequences = [];
    await Promise.all(ids.map(async (id) => {
        let actionSequence = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!actionSequence[0]) {
            actionSequence = await client.actionSequence.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (actionSequence) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: actionSequence }]);
            }
            actionSequences.push(actionSequence);
        }
        else {
            actionSequences.push(actionSequence[0]);
        }
    }));
    return actionSequences;
}
exports.srvcActionSequenceReadManyById = srvcActionSequenceReadManyById;
/**
 * Finds and retrieves first actionSequence from a database based on specified criteria.
 *
 * @param {postgresPrisma.ActionSequenceFindFirstArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.actionSequence.findFirst(query);
}
exports.srvcActionSequenceReadFirst = srvcActionSequenceReadFirst;
/**
 * Finds and retrieves first actionSequence from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ActionSequenceFindFirstOrThrowArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.actionSequence.findFirstOrThrow(query);
}
exports.srvcActionSequenceReadFirstorThrow = srvcActionSequenceReadFirstorThrow;
/**
 * Finds and retrieves actionSequences from a database based on specified criteria.
 *
 * @param {postgresPrisma.ActionSequenceFindManyArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.actionSequence.findMany(query);
}
exports.srvcActionSequenceReadMany = srvcActionSequenceReadMany;
/**
 * Updates a actionSequence in a database based on the provided data.
 *
 * @param {postgresPrisma.ActionSequenceUpdateArgs} query - An object containing information for updating the actionSequence.
 * @returns {Promise<Object>} - A Promise that resolves to the updated actionSequence if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActionSequenceUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let actionSequence = await client.actionSequence.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: actionSequence.id, data: actionSequence }]);
    return actionSequence;
}
exports.srvcActionSequenceUpdate = srvcActionSequenceUpdate;
/**
 * Updates actionSequences in a database based on the provided data.
 *
 * @param {postgresPrisma.ActionSequenceUpdateManyArgs} query - An object containing information for updating the actionSequence.
 * @returns {Promise<Object>} - A Promise that resolves to the updated actionSequence if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActionSequenceUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.actionSequence.updateMany(query);
    let actionSequences = await client.actionSequence.findMany({
        where: query.where,
        include: include
    });
    for (let actionSequence of actionSequences) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: actionSequence.id, data: actionSequence }]);
    }
    return actionSequences;
}
exports.srvcActionSequenceUpdateMany = srvcActionSequenceUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpb25TZXF1ZW5jZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWN0aW9uU2VxdWVuY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQUtyQyxJQUFJLE9BQU8sR0FBRztJQUNWLGFBQWEsRUFBQyxJQUFJO0lBQ2xCLE1BQU0sRUFBRSxJQUFJO0lBQ1osS0FBSyxFQUFFLElBQUk7SUFDWCxRQUFRLEVBQUUsSUFBSTtJQUNkLE9BQU8sRUFBRSxJQUFJO0NBQ2hCLENBQUE7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsd0JBQXdCLENBQUUsS0FBOEMsRUFBRSxVQUFzQztJQUNySSxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLGNBQWMsR0FBRyxNQUFNLE1BQU0sQ0FBQyxjQUFjLENBQUMsTUFBTSxDQUFDO1FBQ3ZELElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsY0FBYyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsY0FBYyxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzFFLE9BQU8sY0FBYyxDQUFBO0FBQ3RCLENBQUM7QUFSRCw0REFRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSw0QkFBNEIsQ0FBRSxLQUFrRCxFQUFFLFVBQXNDO0lBQzdJLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLGNBQWMsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENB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