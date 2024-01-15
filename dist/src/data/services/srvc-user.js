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
                prisma_1.postgres.user.findUnique({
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
        include: include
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
        include: include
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
        include: include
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
        include: include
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let user = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!user[0]) {
        user = await client.user.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (user) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: user }]);
        }
        return user;
    }
    return user[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let users = [];
    await Promise.all(ids.map(async (id) => {
        let user = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!user[0]) {
            user = await client.user.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (user) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: user }]);
            }
            users.push(user);
        }
        else {
            users.push(user[0]);
        }
    }));
    return users;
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
        include: include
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
        include: include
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy11c2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy11c2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUF3RztBQUN4RyxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBeUJyQyxrQ0FBa0M7QUFDbEMsaUJBQWlCO0FBQ2pCLGlCQUFpQjtBQUNqQixpQkFBaUI7QUFDakIsb0JBQW9CO0FBQ3BCLGNBQWM7QUFDZCxhQUFhO0FBRWIsSUFBSSxPQUFPLEdBQUc7SUFDVixPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDdEIsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ3RCLFdBQVcsRUFBRSxJQUFJLEVBQUUsSUFBSTtJQUN2QixjQUFjLEVBQUUsSUFBSSxFQUFFLElBQUk7SUFDMUIsUUFBUSxFQUFFLElBQUksRUFBRSxJQUFJO0lBQ3BCLE9BQU8sRUFBRSxJQUFJLEVBQUUsSUFBSTtDQUN0QixDQUFBO0FBRUQsU0FBZ0IscUJBQXFCLENBQUMsS0FBeUI7SUFDOUQsSUFBRyxLQUFLLEVBQUUsQ0FBQztRQUNWLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFtQixFQUFFLEVBQUU7WUFDakMsSUFBRyxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1YsaUJBQVEsQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDO29CQUN4QixLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLElBQUksRUFBRSxFQUFFO29CQUNkLElBQUksSUFBSTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFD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