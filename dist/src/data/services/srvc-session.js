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
        include: include,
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
        include: include,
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
        include: include,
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let session = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!session[0]) {
            session = await client.session.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (session) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: session }]);
            }
            return session;
        }
        else {
            return session[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let sessions = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let session = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!session[0]) {
                    session = await client.session.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (session) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: session }]);
                    }
                    sessions.push(session);
                }
                else {
                    sessions.push(session[0]);
                }
            }
            else {
                sessions.push(null);
            }
        }));
        return sessions;
    }
    else {
        return [null];
    }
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
        include: include,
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
        include: include,
    });
    for (let session of sessions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: session.id, data: session }]);
    }
    return sessions;
}
exports.srvcSessionUpdateMany = srvcSessionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZXNzaW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZXNzaW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFHckMsSUFBSSxPQUFPLEdBQUc7SUFDYixJQUFJLEVBQUUsSUFBSTtDQUNWLENBQUM7QUFFRjs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUMsS0FBdUMsRUFBRSxVQUFzQztJQUN0SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQy9ELE9BQU8sT0FBTyxDQUFDO0FBQ2hCLENBQUM7QUFSRCw4Q0FRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBQyxLQUEyQyxFQUFFLFVBQXNDO0lBQzlILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDdkMsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFDLElBQUksQ0FBQztJQUM1QixJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDO1FBQzVDLEtBQUssRUFBRSxLQUFLO1FBQ1osT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLE9BQU8sSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUM5QixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ2hFLENBQUM7SUFDRCxPQUFPLFFBQVEsQ0FBQztBQUNqQixDQUFDO0FBWkQsc0RBWUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUMsS0FBdUMsRUFBRSxVQUFzQztJQUN0SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUNqRCxPQUFPLE9BQU8sQ0FBQztBQUNoQixDQUFDO0FBUkQsOENBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUMsS0FBMkMsRUFBRSxVQUFzQztJQUM5SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDO1FBQzVDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3ZDLEtBQUssSUFBSSxPQUFPLElBQUksUUFBUSxFQUFFLENBQUM7UUFDOUIsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDbEQsQ0FBQztJQUNELE9BQU8sUUFBUSxDQUFDO0FBQ2pCLENBQUM7QUFYRCxzREFXQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxlQUFlLENBQUMsS0FBMkMsRUFBRSxVQUFzQztJQUN4SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDL0MsQ0FBQztBQUhELDBDQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFDLEVBQVUsRUFBRSxVQUFzQztJQUMzRixJQUFJLEVBQUUsRUFBRSxDQUFDO1FBQ1IsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7UUFDaEQsSUFBSSxPQUFPLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBRWhFLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUNqQixPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQztnQkFDekMsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxFQUFFO2lCQUNOO2dCQUNELE9BQU8sRUFBRSxPQUFPO2FBQ2hCLENBQUMsQ0FBQztZQUNILElBQUksT0FBTyxFQUFFLENBQUM7Z0JBQ2IsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ3hELENBQUM7WUFDRCxPQUFPLE9BQU8sQ0FBQztRQUNoQixDQUFDO2FBQU0sQ0FBQztZQUNQLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ25CLENBQUM7SUFDRixDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU8sSUFBSSxDQUFDO0lBQ2IsQ0FBQztBQUNGLENBQUM7QUF0QkQsa0RBc0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUFDLEdBQWEsRUFBRSxVQUFzQztJQUNsRyxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1FBQzNCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO1FBQ2hELElBQUksUUFBUSxHQUFRLEVBQUUsQ0FBQztRQUN2QixNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQ2hCLEdBQUcsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO1lBQ3BCLElBQUksRUFBRSxFQUFFLENBQUM7Z0JBQ1IsSUFBSSxPQUFPLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNoRSxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7b0JBQ2pCLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDO3dCQUN6QyxLQUFLLEVBQUU7NEJBQ04sRUFBRSxFQUFFLEVBQUU7eUJBQ047d0JBQ0QsT0FBTyxFQUFFLE9BQU87cUJBQ2hCLENBQUMsQ0FBQztvQkFDSCxJQUFJLE9BQU8sRUFBRSxDQUFDO3dCQUNiLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUMsQ0FBQztvQkFDeEQsQ0FBQztvQkFDRCxRQUFRLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO2dCQUN4QixDQUFDO3FCQUFNLENBQUM7b0JBQ1AsUUFBUSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDM0IsQ0FBQztZQUNGLENBQUM7aUJBQU0sQ0FBQztnQkFDUCxRQUFRLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3JCLENBQUM7UUFDRixDQUFDLENBQUMsQ0FDRixDQUFDO1FBQ0YsT0FBTyxRQUFRLENBQUM7SUFDakIsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDZixDQUFDO0FBQ0YsQ0FBQztBQS9CRCwwREErQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsb0JBQW9CLENBQUMsS0FBMEMsRUFBRSxVQUFzQztJQUM1SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDOUMsQ0FBQztBQUhELG9EQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDJCQUEyQixDQUFDLEtBQWlELEVBQUUsVUFBc0M7SUFDMUksSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsZ0JBQWdCLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDckQsQ0FBQztBQUhELGtFQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFDLEtBQXlDLEVBQUUsVUFBc0M7SUFDMUgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzdDLENBQUM7QUFIRCxrREFHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FBQyxLQUF1QyxFQUFFLFVBQXNDO0lBQ3RILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUM7UUFDekMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQy9ELE9BQU8sT0FBTyxDQUFDO0FBQ2hCLENBQUM7QUFURCw4Q0FTQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBQyxLQUEyQyxFQUFFLFVBQXNDO0lBQzlILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDdkMsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQztRQUM1QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLE9BQU8sSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUM5QixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ2hFLENBQUM7SUFDRCxPQUFPLFFBQVEsQ0FBQztBQUNqQixDQUFDO0FBWEQsc0RBV0MifQ==