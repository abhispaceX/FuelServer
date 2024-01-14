"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSessionUpdateMany = exports.srvcSessionUpdate = exports.srvcSessionReadMany = exports.srvcSessionReadFirstorThrow = exports.srvcSessionReadFirst = exports.srvcSessionReadManyById = exports.srvcSessionReadById = exports.srvcSessionRead = exports.srvcSessionDeleteMany = exports.srvcSessionDelete = exports.srvcSessionCreateMany = exports.srvcSessionCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    User: true,
};
/**
 * Creates an session and an associated account in a database.
 *
 * @param {postgresPrisma.SessionCreateArgs} query - An object containing session and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created session.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSessionCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let session = await client.session.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: session.id, data: session }]);
    return session;
}
exports.srvcSessionCreate = srvcSessionCreate;
/**
 * Creates an session and an associated account in a database.
 *
 * @param {postgresPrisma.SessionCreateManyArgs} query - An object containing session and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created session.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSessionCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.session.createMany(query);
    let where = query.data;
    let sessions = await client.session.findMany({
        where: where,
        include: include
    });
    for (let session of sessions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: session.id, data: session }]);
    }
    return sessions;
}
exports.srvcSessionCreateMany = srvcSessionCreateMany;
/**
 * Deletes an session, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SessionDeleteArgs} query - An object containing information related to the session to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted session if successful.
 * @throws {Error} - If the session or associated entities are not found or the operation is not valid.
 */
async function srvcSessionDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let session = await client.session.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: session.id }]);
    return session;
}
exports.srvcSessionDelete = srvcSessionDelete;
/**
 * Deletes an session, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SessionDeleteManyArgs} query - An object containing information related to the session to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted session if successful.
 * @throws {Error} - If the session or associated entities are not found or the operation is not valid.
 */
async function srvcSessionDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let sessions = await client.session.findMany({
        where: query.where,
        include: include
    });
    await client.session.deleteMany(query);
    for (let session of sessions) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: session.id }]);
    }
    return sessions;
}
exports.srvcSessionDeleteMany = srvcSessionDeleteMany;
/**
 * Finds and retrieves an session from a database based on specified criteria.
 *
 * @param {postgresPrisma.SessionFindUniqueArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.session.findUnique(query);
}
exports.srvcSessionRead = srvcSessionRead;
/**
 * Finds and retrieves an session from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let session = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!session[0]) {
        session = await client.session.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (session) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: session }]);
        }
        return session;
    }
    return session[0];
}
exports.srvcSessionReadById = srvcSessionReadById;
/**
 * Finds and retrieves sessions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let sessions = [];
    await Promise.all(ids.map(async (id) => {
        let session = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!session[0]) {
            session = await client.session.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (session) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: session }]);
            }
            sessions.push(session);
        }
        else {
            sessions.push(session[0]);
        }
    }));
    return sessions;
}
exports.srvcSessionReadManyById = srvcSessionReadManyById;
/**
 * Finds and retrieves first session from a database based on specified criteria.
 *
 * @param {postgresPrisma.SessionFindFirstArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.session.findFirst(query);
}
exports.srvcSessionReadFirst = srvcSessionReadFirst;
/**
 * Finds and retrieves first session from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SessionFindFirstOrThrowArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.session.findFirstOrThrow(query);
}
exports.srvcSessionReadFirstorThrow = srvcSessionReadFirstorThrow;
/**
 * Finds and retrieves sessions from a database based on specified criteria.
 *
 * @param {postgresPrisma.SessionFindManyArgs} query - An object containing search criteria and options for session retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of sessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSessionReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.session.findMany(query);
}
exports.srvcSessionReadMany = srvcSessionReadMany;
/**
 * Updates a session in a database based on the provided data.
 *
 * @param {postgresPrisma.SessionUpdateArgs} query - An object containing information for updating the session.
 * @returns {Promise<Object>} - A Promise that resolves to the updated session if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSessionUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let session = await client.session.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: session.id, data: session }]);
    return session;
}
exports.srvcSessionUpdate = srvcSessionUpdate;
/**
 * Updates sessions in a database based on the provided data.
 *
 * @param {postgresPrisma.SessionUpdateManyArgs} query - An object containing information for updating the session.
 * @returns {Promise<Object>} - A Promise that resolves to the updated session if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSessionUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.session.updateMany(query);
    let sessions = await client.session.findMany({
        where: query.where,
        include: include
    });
    for (let session of sessions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: session.id, data: session }]);
    }
    return sessions;
}
exports.srvcSessionUpdateMany = srvcSessionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZXNzaW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZXNzaW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFLckMsSUFBSSxPQUFPLEdBQUc7SUFDVixJQUFJLEVBQUUsSUFBSTtDQUNiLENBQUE7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUUsS0FBdUMsRUFBRSxVQUFzQztJQUN2SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzVELE9BQU8sT0FBTyxDQUFBO0FBQ2YsQ0FBQztBQVJELDhDQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFFLEtBQTJDLEVBQUUsVUFBc0M7SUFDL0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN2QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFBO0lBQzNCLElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENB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