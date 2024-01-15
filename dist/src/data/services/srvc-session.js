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