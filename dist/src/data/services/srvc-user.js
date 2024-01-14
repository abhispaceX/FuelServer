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
    Account: true,
    Address: true,
    ServiceLogs: true,
    ServiceReports: true,
    Sessions: true,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy11c2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy11c2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUF3RztBQUN4RyxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBeUJyQyxrQ0FBa0M7QUFDbEMsaUJBQWlCO0FBQ2pCLGlCQUFpQjtBQUNqQixpQkFBaUI7QUFDakIsb0JBQW9CO0FBQ3BCLGNBQWM7QUFDZCxhQUFhO0FBRWIsSUFBSSxPQUFPLEdBQUc7SUFDVixPQUFPLEVBQUUsSUFBSTtJQUNiLE9BQU8sRUFBRSxJQUFJO0lBQ2IsV0FBVyxFQUFFLElBQUk7SUFDakIsY0FBYyxFQUFFLElBQUk7SUFDcEIsUUFBUSxFQUFFLElBQUk7SUFDZCxPQUFPLEVBQUUsSUFBSSxFQUFFLElBQUk7Q0FDdEIsQ0FBQTtBQUVELFNBQWdCLHFCQUFxQixDQUFDLEtBQXlCO0lBQzlELElBQUcsS0FBSyxFQUFFO1FBQ1QsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQW1CLEVBQUUsRUFBRTtZQUNqQyxJQUFHLENBQUMsRUFBRSxFQUFFLEVBQUU7Z0JBQ1QsaUJBQVEsQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDO29CQUN4QixLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLElBQUksRUFBRSxFQUFFO29CQUNkLElBQUksSUFBSTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDOUQsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFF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