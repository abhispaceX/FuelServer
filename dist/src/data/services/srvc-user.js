"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcUserUpdateMany = exports.srvcUserUpdate = exports.srvcUserReadMany = exports.srvcUserReadFirstorThrow = exports.srvcUserReadFirst = exports.srvcUserReadManyById = exports.srvcUserReadById = exports.srvcUserRead = exports.srvcUserDeleteMany = exports.srvcUserDelete = exports.srvcUserCreateMany = exports.srvcUserCreate = exports.srvcUserCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// User will have accurate data of
// Account: true,
// Address: true,
// ServiceLogs: ,
// ServiceReports: ,
// Sessions: ,
// Tickets: ,
let include = {
    Account: true, //{cud}
    Address: true, //{cud}
    ServiceLogs: true, //{}
    ServiceReports: true, //{}
    Sessions: true, //{}
    Tickets: true, //{}
};
function srvcUserCacheByObject(users) {
    if (users) {
        users.map((e) => {
            if (e?.id) {
                prisma_1.postgres.user
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((user) => {
                    if (user)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: user.id, data: user }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcUserCacheByObject = srvcUserCacheByObject;
/**
 * Creates an user and an associated account in a database.
 *
 * @param {postgresPrisma.UserCreateArgs} query - An object containing user and account data.
 * @returns {Promise<srvcUserCreateType>} - A Promise that resolves to the created user.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcUserCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let user = await client.user.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: user.id, data: user }]);
        (0, index_1.srvcAccountCacheByObject)([user.Account]);
        (0, index_1.srvcAddressCacheByObject)([user.Address]);
    }
    return user;
}
exports.srvcUserCreate = srvcUserCreate;
/**
 * Creates an user and an associated account in a database.
 *
 * @param {postgresPrisma.UserCreateManyArgs} query - An object containing user and account data.
 * @returns {Promise<srvcUserCreateManyType>} - A Promise that resolves to the created user.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcUserCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.user.createMany(query);
    let where = query.data;
    let users = await client.user.findMany({
        where: where,
        include: include,
    });
    if (!postgresTx) {
        users.map((user) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: user.id, data: user }]);
            (0, index_1.srvcAccountCacheByObject)([user.Account]);
            (0, index_1.srvcAddressCacheByObject)([user.Address]);
        });
    }
    return users;
}
exports.srvcUserCreateMany = srvcUserCreateMany;
/**
 * Deletes an user, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.UserDeleteArgs} query - An object containing information related to the user to be deleted.
 * @returns {Promise<srvcUserDeleteType>} - A Promise that resolves to the deleted user if successful.
 * @throws {Error} - If the user or associated entities are not found or the operation is not valid.
 */
async function srvcUserDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let user = await client.user.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: user.id }]);
        (0, index_1.srvcAccountCacheByObject)([user.Account]);
        (0, index_1.srvcAddressCacheByObject)([user.Address]);
    }
    return user;
}
exports.srvcUserDelete = srvcUserDelete;
/**
 * Deletes an user, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.UserDeleteManyArgs} query - An object containing information related to the user to be deleted.
 * @returns {Promise<srvcUserDeleteManyType>} - A Promise that resolves to the deleted user if successful.
 * @throws {Error} - If the user or associated entities are not found or the operation is not valid.
 */
async function srvcUserDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let users = await client.user.findMany({
        where: query.where,
        include: include,
    });
    await client.user.deleteMany(query);
    if (!postgresTx) {
        users.map((user) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: user.id }]);
            (0, index_1.srvcAccountCacheByObject)([user.Account]);
            (0, index_1.srvcAddressCacheByObject)([user.Address]);
        });
    }
    return users;
}
exports.srvcUserDeleteMany = srvcUserDeleteMany;
/**
 * Finds and retrieves an user from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserFindUniqueArgs} query - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.user.findUnique(query);
}
exports.srvcUserRead = srvcUserRead;
/**
 * Finds and retrieves an user from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadByIdType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let user = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!user[0]) {
            user = await client.user.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (user) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: user }]);
            }
            return user;
        }
        else {
            return user[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcUserReadById = srvcUserReadById;
/**
 * Finds and retrieves users from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadManyByIdType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let users = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let user = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!user[0]) {
                    user = await client.user.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (user) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: user }]);
                    }
                    users.push(user);
                }
                else {
                    users.push(user[0]);
                }
            }
            else {
                users.push(null);
            }
        }));
        return users;
    }
    else {
        return [null];
    }
}
exports.srvcUserReadManyById = srvcUserReadManyById;
/**
 * Finds and retrieves first user from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserFindFirstArgs} query - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadFirstType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.user.findFirst(query);
}
exports.srvcUserReadFirst = srvcUserReadFirst;
/**
 * Finds and retrieves first user from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.UserFindFirstOrThrowArgs} query - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadFirstorThrowType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.user.findFirstOrThrow(query);
}
exports.srvcUserReadFirstorThrow = srvcUserReadFirstorThrow;
/**
 * Finds and retrieves users from a database based on specified criteria.
 *
 * @param {postgresPrisma.UserFindManyArgs} query - An object containing search criteria and options for user retrieval.
 * @returns {Promise<srvcUserReadManyType>} - A Promise that resolves to an array of users that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcUserReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.user.findMany(query);
}
exports.srvcUserReadMany = srvcUserReadMany;
/**
 * Updates a user in a database based on the provided data.
 *
 * @param {postgresPrisma.UserUpdateArgs} query - An object containing information for updating the user.
 * @returns {Promise<srvcUserUpdateType>} - A Promise that resolves to the updated user if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcUserUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let user = await client.user.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: user.id, data: user }]);
        (0, index_1.srvcAccountCacheByObject)([user.Account]);
        (0, index_1.srvcAddressCacheByObject)([user.Address]);
    }
    return user;
}
exports.srvcUserUpdate = srvcUserUpdate;
/**
 * Updates users in a database based on the provided data.
 *
 * @param {postgresPrisma.UserUpdateManyArgs} query - An object containing information for updating the user.
 * @returns {Promise<srvcUserUpdateManyType>} - A Promise that resolves to the updated user if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcUserUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.user.updateMany(query);
    let users = await client.user.findMany({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        users.map((user) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: user.id, data: user }]);
            (0, index_1.srvcAccountCacheByObject)([user.Account]);
            (0, index_1.srvcAddressCacheByObject)([user.Address]);
        });
    }
    return users;
}
exports.srvcUserUpdateMany = srvcUserUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy11c2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy11c2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUF3RztBQUN4RyxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBa0NyQyxrQ0FBa0M7QUFDbEMsaUJBQWlCO0FBQ2pCLGlCQUFpQjtBQUNqQixpQkFBaUI7QUFDakIsb0JBQW9CO0FBQ3BCLGNBQWM7QUFDZCxhQUFhO0FBRWIsSUFBSSxPQUFPLEdBQUc7SUFDYixPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDdEIsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ3RCLFdBQVcsRUFBRSxJQUFJLEVBQUUsSUFBSTtJQUN2QixjQUFjLEVBQUUsSUFBSSxFQUFFLElBQUk7SUFDMUIsUUFBUSxFQUFFLElBQUksRUFBRSxJQUFJO0lBQ3BCLE9BQU8sRUFBRSxJQUFJLEVBQUUsSUFBSTtDQUNuQixDQUFDO0FBRUYsU0FBZ0IscUJBQXFCLENBQUMsS0FBeUI7SUFDOUQsSUFBSSxLQUFLLEVBQUUsQ0FBQztRQUNYLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFtQixFQUFFLEVBQUU7WUFDakMsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxJQUFJO3FCQUNYLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLElBQUksRUFBRSxFQUFFO29CQUNkLElBQUksSUFBSTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFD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