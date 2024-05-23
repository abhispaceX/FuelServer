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
// UserSessions: ,
// Tickets: ,
let include = {
    Account: {
        select: {
            id: true,
            email: true,
            phoneNumber: true,
            organizationId: true,
            userId: true,
            accessContextId: true,
            roleId: true,
            provider: true,
            providerAccountId: true,
        },
    }, //{cud}
    Address: {
        select: {
            id: true,
        },
    }, //{cud}
    ServiceLogs: {
        select: {
            id: true,
        },
    }, //{}
    ServiceReports: {
        select: {
            id: true,
            projectId: true,
        },
    }, //{}
    UserSessions: true, //{}
    Tickets: {
        select: {
            id: true,
            userId: true,
            DeviceId: true,
        },
    }, //{}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "user_" + user.id, data: user }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "user_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "user_" + user.id, data: user }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "user_" + user.id, data: user }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "user_" + user.id }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "user_" + user.id }]);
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
        let user = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "user_" + id }]);
        if (!user[0]) {
            user = await client.user.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (user) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "user_" + id, data: user }]);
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
                let user = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "user_" + id }]);
                if (!user[0]) {
                    user = await client.user.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (user) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "user_" + id, data: user }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "user_" + user.id, data: user }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "user_" + user.id, data: user }]);
            (0, index_1.srvcAccountCacheByObject)([user.Account]);
            (0, index_1.srvcAddressCacheByObject)([user.Address]);
        });
    }
    return users;
}
exports.srvcUserUpdateMany = srvcUserUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy11c2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy11c2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQVNpQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBc0RyQyxrQ0FBa0M7QUFDbEMsaUJBQWlCO0FBQ2pCLGlCQUFpQjtBQUNqQixpQkFBaUI7QUFDakIsb0JBQW9CO0FBQ3BCLGtCQUFrQjtBQUNsQixhQUFhO0FBRWIsSUFBSSxPQUFPLEdBQUc7SUFDYixPQUFPLEVBQUU7UUFDUixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLEtBQUssRUFBRSxJQUFJO1lBQ1gsV0FBVyxFQUFFLElBQUk7WUFDakIsY0FBYyxFQUFFLElBQUk7WUFDcEIsTUFBTSxFQUFFLElBQUk7WUFDWixlQUFlLEVBQUUsSUFBSTtZQUNyQixNQUFNLEVBQUUsSUFBSTtZQUNaLFFBQVEsRUFBRSxJQUFJO1lBQ2QsaUJBQWlCLEVBQUUsSUFBSTtTQUN2QjtLQUNELEVBQUUsT0FBTztJQUNWLE9BQU8sRUFBRTtRQUNSLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1NBQ1I7S0FDRCxFQUFFLE9BQU87SUFDVixXQUFXLEVBQUU7UUFDWixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtTQUNSO0tBQ0QsRUFBRSxJQUFJO0lBQ1AsY0FBYyxFQUFFO1FBQ2YsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0QsRUFBRSxJQUFJO0lBQ1AsWUFBWSxFQUFFLElBQUksRUFBRSxJQUFJO0lBQ3hCLE9BQU8sRUFBRTtRQUNSLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsTUFBTSxFQUFFLElBQUk7WUFDWixRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0QsRUFBRSxJQUFJO0NBQ1AsQ0FBQztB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