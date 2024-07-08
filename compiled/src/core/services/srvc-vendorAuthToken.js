"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcVendorAuthTokenUpdateMany = exports.srvcVendorAuthTokenUpdate = exports.srvcVendorAuthTokenReadMany = exports.srvcVendorAuthTokenReadFirstorThrow = exports.srvcVendorAuthTokenReadFirst = exports.srvcVendorAuthTokenReadManyById = exports.srvcVendorAuthTokenReadById = exports.srvcVendorAuthTokenRead = exports.srvcVendorAuthTokenDeleteMany = exports.srvcVendorAuthTokenDelete = exports.srvcVendorAuthTokenCreateMany = exports.srvcVendorAuthTokenCreate = exports.srvcVendorAuthTokenCacheByObject = exports.vendorAuthTokenInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.vendorAuthTokenInclude = {
    select: {
        id: true,
        vendorId: true,
    },
};
let include = {
    Vendor: index_1.vendorInclude,
};
function srvcVendorAuthTokenCacheByObject(vendorAuthTokens) {
    if (vendorAuthTokens) {
        vendorAuthTokens.map((e) => {
            if (e?.id) {
                prisma_1.postgres.vendorAuthToken
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                })
                    .then((vendorAuthToken) => {
                    if (vendorAuthToken)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendorAuthToken_" + vendorAuthToken.id, data: vendorAuthToken }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "vendorAuthToken_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcVendorAuthTokenCacheByObject = srvcVendorAuthTokenCacheByObject;
/**
 * Creates an vendorAuthToken and an associated account in a database.
 *
 * @param {postgresPrisma.VendorAuthTokenCreateArgs} query - An object containing vendorAuthToken and account data.
 * @returns {Promise<srvcVendorAuthTokenCreateType>} - A Promise that resolves to the created vendorAuthToken.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcVendorAuthTokenCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let vendorAuthToken = await client.vendorAuthToken.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendorAuthToken_" + vendorAuthToken.id, data: vendorAuthToken }]);
    (0, index_1.srvcVendorCacheByObject)([vendorAuthToken.Vendor]);
    return vendorAuthToken;
}
exports.srvcVendorAuthTokenCreate = srvcVendorAuthTokenCreate;
/**
 * Creates an vendorAuthToken and an associated account in a database.
 *
 * @param {postgresPrisma.VendorAuthTokenCreateManyArgs} query - An object containing vendorAuthToken and account data.
 * @returns {Promise<srvcVendorAuthTokenCreateManyType>} - A Promise that resolves to the created vendorAuthToken.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcVendorAuthTokenCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.vendorAuthToken.createMany(query);
    let where = query.data;
    let vendorAuthTokens = await client.vendorAuthToken.findMany({
        where: where,
        include: include,
    });
    for (let vendorAuthToken of vendorAuthTokens) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendorAuthToken_" + vendorAuthToken.id, data: vendorAuthToken }]);
        (0, index_1.srvcVendorCacheByObject)([vendorAuthToken.Vendor]);
    }
    return vendorAuthTokens;
}
exports.srvcVendorAuthTokenCreateMany = srvcVendorAuthTokenCreateMany;
/**
 * Deletes an vendorAuthToken, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.VendorAuthTokenDeleteArgs} query - An object containing information related to the vendorAuthToken to be deleted.
 * @returns {Promise<srvcVendorAuthTokenDeleteType>} - A Promise that resolves to the deleted vendorAuthToken if successful.
 * @throws {Error} - If the vendorAuthToken or associated entities are not found or the operation is not valid.
 */
async function srvcVendorAuthTokenDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let vendorAuthToken = await client.vendorAuthToken.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "vendorAuthToken_" + vendorAuthToken.id }]);
    (0, index_1.srvcVendorCacheByObject)([vendorAuthToken.Vendor]);
    return vendorAuthToken;
}
exports.srvcVendorAuthTokenDelete = srvcVendorAuthTokenDelete;
/**
 * Deletes an vendorAuthToken, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.VendorAuthTokenDeleteManyArgs} query - An object containing information related to the vendorAuthToken to be deleted.
 * @returns {Promise<srvcVendorAuthTokenDeleteManyType>} - A Promise that resolves to the deleted vendorAuthToken if successful.
 * @throws {Error} - If the vendorAuthToken or associated entities are not found or the operation is not valid.
 */
async function srvcVendorAuthTokenDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let vendorAuthTokens = await client.vendorAuthToken.findMany({
        where: query.where,
        include: include,
    });
    await client.vendorAuthToken.deleteMany(query);
    for (let vendorAuthToken of vendorAuthTokens) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "vendorAuthToken_" + vendorAuthToken.id }]);
        (0, index_1.srvcVendorCacheByObject)([vendorAuthToken.Vendor]);
    }
    return vendorAuthTokens;
}
exports.srvcVendorAuthTokenDeleteMany = srvcVendorAuthTokenDeleteMany;
/**
 * Finds and retrieves an vendorAuthToken from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorAuthTokenFindUniqueArgs} query - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorAuthTokenRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.vendorAuthToken.findUnique(query);
}
exports.srvcVendorAuthTokenRead = srvcVendorAuthTokenRead;
/**
 * Finds and retrieves an vendorAuthToken from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadByIdType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorAuthTokenReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let vendorAuthToken = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "vendorAuthToken_" + id }]);
        if (!vendorAuthToken[0]) {
            vendorAuthToken = await client.vendorAuthToken.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (vendorAuthToken) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendorAuthToken_" + id, data: vendorAuthToken }]);
            }
            return vendorAuthToken;
        }
        else {
            return vendorAuthToken[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcVendorAuthTokenReadById = srvcVendorAuthTokenReadById;
/**
 * Finds and retrieves vendorAuthTokens from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadManyByIdType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorAuthTokenReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let vendorAuthTokens = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let vendorAuthToken = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "vendorAuthToken_" + id }]);
                if (!vendorAuthToken[0]) {
                    vendorAuthToken = await client.vendorAuthToken.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (vendorAuthToken) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendorAuthToken_" + id, data: vendorAuthToken }]);
                    }
                    vendorAuthTokens.push(vendorAuthToken);
                }
                else {
                    vendorAuthTokens.push(vendorAuthToken[0]);
                }
            }
            else {
                vendorAuthTokens.push(null);
            }
        }));
        return vendorAuthTokens;
    }
    else {
        return [null];
    }
}
exports.srvcVendorAuthTokenReadManyById = srvcVendorAuthTokenReadManyById;
/**
 * Finds and retrieves first vendorAuthToken from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorAuthTokenFindFirstArgs} query - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadFirstType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorAuthTokenReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.vendorAuthToken.findFirst(query);
}
exports.srvcVendorAuthTokenReadFirst = srvcVendorAuthTokenReadFirst;
/**
 * Finds and retrieves first vendorAuthToken from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.VendorAuthTokenFindFirstOrThrowArgs} query - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadFirstorThrowType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorAuthTokenReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.vendorAuthToken.findFirstOrThrow(query);
}
exports.srvcVendorAuthTokenReadFirstorThrow = srvcVendorAuthTokenReadFirstorThrow;
/**
 * Finds and retrieves vendorAuthTokens from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorAuthTokenFindManyArgs} query - An object containing search criteria and options for vendorAuthToken retrieval.
 * @returns {Promise<srvcVendorAuthTokenReadManyType>} - A Promise that resolves to an array of vendorAuthTokens that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorAuthTokenReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.vendorAuthToken.findMany(query);
}
exports.srvcVendorAuthTokenReadMany = srvcVendorAuthTokenReadMany;
/**
 * Updates a vendorAuthToken in a database based on the provided data.
 *
 * @param {postgresPrisma.VendorAuthTokenUpdateArgs} query - An object containing information for updating the vendorAuthToken.
 * @returns {Promise<srvcVendorAuthTokenUpdateType>} - A Promise that resolves to the updated vendorAuthToken if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcVendorAuthTokenUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let vendorAuthToken = await client.vendorAuthToken.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendorAuthToken_" + vendorAuthToken.id, data: vendorAuthToken }]);
    (0, index_1.srvcVendorCacheByObject)([vendorAuthToken.Vendor]);
    return vendorAuthToken;
}
exports.srvcVendorAuthTokenUpdate = srvcVendorAuthTokenUpdate;
/**
 * Updates vendorAuthTokens in a database based on the provided data.
 *
 * @param {postgresPrisma.VendorAuthTokenUpdateManyArgs} query - An object containing information for updating the vendorAuthToken.
 * @returns {Promise<srvcVendorAuthTokenUpdateManyType>} - A Promise that resolves to the updated vendorAuthToken if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcVendorAuthTokenUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.vendorAuthToken.updateMany(query);
    let vendorAuthTokens = await client.vendorAuthToken.findMany({
        where: query.where,
        include: include,
    });
    for (let vendorAuthToken of vendorAuthTokens) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendorAuthToken_" + vendorAuthToken.id, data: vendorAuthToken }]);
        (0, index_1.srvcVendorCacheByObject)([vendorAuthToken.Vendor]);
    }
    return vendorAuthTokens;
}
exports.srvcVendorAuthTokenUpdateMany = srvcVendorAuthTokenUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy12ZW5kb3JBdXRoVG9rZW4uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9zZXJ2aWNlcy9zcnZjLXZlbmRvckF1dGhUb2tlbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBNEc7QUFDNUcsa0RBQXNEO0FBQ3RELHNDQUFxQztBQVF4QixRQUFBLHNCQUFzQixHQUFHO0lBQ3JDLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IsUUFBUSxFQUFFLElBQUk7S0FDZDtDQUNELENBQUM7QUFlRixJQUFJLE9BQU8sR0FBRztJQUNiLE1BQU0sRUFBRSxxQkFBYTtDQUNyQixDQUFDO0FBRUYsU0FBZ0IsZ0NBQWdDLENBQUMsZ0JBQXVCO0lBQ3ZFLElBQUksZ0JBQWdCLEVBQUUsQ0FBQztRQUN0QixnQkFBZ0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUMvQixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLGVBQWU7cUJBQ3RCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO2lCQUNELENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsZUFBZSxFQUFFLEVBQUU7b0JBQ3pCLElBQUksZUFBZTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsa0JBQWtCLEdBQUcsZUFBZSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsZUFBZSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDcEgsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGtCQUFrQixHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ3RFLENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMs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