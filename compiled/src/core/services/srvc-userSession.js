"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcUserSessionUpdateMany = exports.srvcUserSessionUpdate = exports.srvcUserSessionReadMany = exports.srvcUserSessionReadFirstorThrow = exports.srvcUserSessionReadFirst = exports.srvcUserSessionReadManyById = exports.srvcUserSessionReadById = exports.srvcUserSessionRead = exports.srvcUserSessionDeleteMany = exports.srvcUserSessionDelete = exports.srvcUserSessionCreateMany = exports.srvcUserSessionCreate = exports.srvcUserSessionCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    User: index_1.userInclude,
};
function srvcUserSessionCacheByObject(userSessions) {
    if (userSessions) {
        userSessions.map((e) => {
            if (e?.id) {
                prisma_1.postgres.userSession
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((userSession) => {
                    if (userSession)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "userSession_" + userSession.id, data: userSession }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "userSession_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcUserSessionCacheByObject = srvcUserSessionCacheByObject;
/**
 * Creates an userSession and an associated account in a database.
 *
 * @param {postgresPrisma.UserSessionCreateArgs} query - An object containing userSession and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created userSession.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcUserSessionCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let userSession = await client.userSession.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "userSession_" + userSession.id, data: userSession }]);
    return userSession;
}
exports.srvcUserSessionCreate = srvcUserSessionCreate;
/**
 * Creates an userSession and an associated account in a database.
 *
 * @param {postgresPrisma.UserSessionCreateManyArgs} query - An object containing userSession and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created userSession.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcUserSessionCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.userSession.createMany(query);
    let where = query.data;
    let userSessions = await client.userSession.findMany({
        where: where,
        include: include,
    });
    for (let userSession of userSessions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "userSession_" + userSession.id, data: userSession }]);
    }
    return userSessions;
}
exports.srvcUserSessionCreateMany = srvcUserSessionCreateMany;
/**
 * Deletes an userSession, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.UserSessionDeleteArgs} query - An object containing information related to the userSession to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted userSession if successful.
 * @throws {Error} - If the userSession or associated entities are not found or the operation is not valid.
 */
async function srvcUserSessionDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let userSession = await client.userSession.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "userSession_" + userSession.id }]);
    return userSession;
}
exports.srvcUserSessionDelete = srvcUserSessionDelete;
/**
 * Deletes an userSession, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.UserSessionDeleteManyArgs} query - An object containing information related to the userSession to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted userSession if successful.
 * @throws {Error} - If the userSession or associated entities are not found or the operation is not valid.
 */
async function srvcUserSessionDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let userSessions = await client.userSession.findMany({
        where: query.where,
        include: include,
    });
    await client.userSession.deleteMany(query);
    for (let userSession of userSessions) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "userSession_" + userSession.id }]);
    }
    return userSessions;
}
exports.srvcUserSessionDeleteMany = srvcUserSessionDeleteMany;
/**
 * Finds and retrieves an userSession from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserSessionFindUniqueArgs} query - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserSessionRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.userSession.findUnique(query);
}
exports.srvcUserSessionRead = srvcUserSessionRead;
/**
 * Finds and retrieves an userSession from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserSessionReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let userSession = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "userSession_" + id }]);
        if (!userSession[0]) {
            userSession = await client.userSession.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (userSession) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "userSession_" + id, data: userSession }]);
            }
            return userSession;
        }
        else {
            return userSession[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcUserSessionReadById = srvcUserSessionReadById;
/**
 * Finds and retrieves userSessions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserSessionReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let userSessions = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let userSession = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "userSession_" + id }]);
                if (!userSession[0]) {
                    userSession = await client.userSession.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (userSession) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "userSession_" + id, data: userSession }]);
                    }
                    userSessions.push(userSession);
                }
                else {
                    userSessions.push(userSession[0]);
                }
            }
            else {
                userSessions.push(null);
            }
        }));
        return userSessions;
    }
    else {
        return [null];
    }
}
exports.srvcUserSessionReadManyById = srvcUserSessionReadManyById;
/**
 * Finds and retrieves first userSession from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserSessionFindFirstArgs} query - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserSessionReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.userSession.findFirst(query);
}
exports.srvcUserSessionReadFirst = srvcUserSessionReadFirst;
/**
 * Finds and retrieves first userSession from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.UserSessionFindFirstOrThrowArgs} query - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserSessionReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.userSession.findFirstOrThrow(query);
}
exports.srvcUserSessionReadFirstorThrow = srvcUserSessionReadFirstorThrow;
/**
 * Finds and retrieves userSessions from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserSessionFindManyArgs} query - An object containing search criteria and options for userSession retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of userSessions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserSessionReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.userSession.findMany(query);
}
exports.srvcUserSessionReadMany = srvcUserSessionReadMany;
/**
 * Updates a userSession in a database based on the provided data.
 *
 * @param {postgresPrisma.UserSessionUpdateArgs} query - An object containing information for updating the userSession.
 * @returns {Promise<Object>} - A Promise that resolves to the updated userSession if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcUserSessionUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let userSession = await client.userSession.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "userSession_" + userSession.id, data: userSession }]);
    return userSession;
}
exports.srvcUserSessionUpdate = srvcUserSessionUpdate;
/**
 * Updates userSessions in a database based on the provided data.
 *
 * @param {postgresPrisma.UserSessionUpdateManyArgs} query - An object containing information for updating the userSession.
 * @returns {Promise<Object>} - A Promise that resolves to the updated userSession if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcUserSessionUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.userSession.updateMany(query);
    let userSessions = await client.userSession.findMany({
        where: query.where,
        include: include,
    });
    for (let userSession of userSessions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "userSession_" + userSession.id, data: userSession }]);
    }
    return userSessions;
}
exports.srvcUserSessionUpdateMany = srvcUserSessionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy11c2VyU2Vzc2lvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL3NlcnZpY2VzL3NydmMtdXNlclNlc3Npb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQStFO0FBQy9FLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFnQnJDLElBQUksT0FBTyxHQUFHO0lBQ2IsSUFBSSxFQUFFLG1CQUFXO0NBQ2pCLENBQUM7QUFFRixTQUFnQiw0QkFBNEIsQ0FBQyxZQUFtQjtJQUMvRCxJQUFJLFlBQVksRUFBRSxDQUFDO1FBQ2xCLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUMzQixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLFdBQVc7cUJBQ2xCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRSxFQUFFO29CQUNyQixJQUFJLFdBQVc7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxXQUFXLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNwRyxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2xFLENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFsQkQsb0VBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUMxQyxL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