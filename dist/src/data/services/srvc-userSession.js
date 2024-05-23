"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcUserSessionUpdateMany = exports.srvcUserSessionUpdate = exports.srvcUserSessionReadMany = exports.srvcUserSessionReadFirstorThrow = exports.srvcUserSessionReadFirst = exports.srvcUserSessionReadManyById = exports.srvcUserSessionReadById = exports.srvcUserSessionRead = exports.srvcUserSessionDeleteMany = exports.srvcUserSessionDelete = exports.srvcUserSessionCreateMany = exports.srvcUserSessionCreate = exports.srvcUserSessionCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    User: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
        },
    },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy11c2VyU2Vzc2lvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtdXNlclNlc3Npb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQWdCckMsSUFBSSxPQUFPLEdBQUc7SUFDYixJQUFJLEVBQUU7UUFDTCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFNBQVMsRUFBRSxJQUFJO1lBQ2YsUUFBUSxFQUFFLElBQUk7U0FDZDtLQUNEO0NBQ0QsQ0FBQztBQUVGLFNBQWdCLDRCQUE0QixDQUFDLFlBQW1CO0lBQy9ELElBQUksWUFBWSxFQUFFLENBQUM7UUFDbEIsWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzNCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsV0FBVztxQkFDbEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUU7b0JBQ3JCLElBQUksV0FBVzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLFdBQVcsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3BHLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxjQUFjLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDbEUsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FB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