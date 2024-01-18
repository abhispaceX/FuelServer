"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcVendorAuthTokenUpdateMany = exports.srvcVendorAuthTokenUpdate = exports.srvcVendorAuthTokenReadMany = exports.srvcVendorAuthTokenReadFirstorThrow = exports.srvcVendorAuthTokenReadFirst = exports.srvcVendorAuthTokenReadManyById = exports.srvcVendorAuthTokenReadById = exports.srvcVendorAuthTokenRead = exports.srvcVendorAuthTokenDeleteMany = exports.srvcVendorAuthTokenDelete = exports.srvcVendorAuthTokenCreateMany = exports.srvcVendorAuthTokenCreate = exports.srvcVendorAuthTokenCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Vendor: true,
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: vendorAuthToken.id, data: vendorAuthToken }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: vendorAuthToken.id, data: vendorAuthToken }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: vendorAuthToken.id, data: vendorAuthToken }]);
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
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: vendorAuthToken.id }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: vendorAuthToken.id }]);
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
        let vendorAuthToken = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!vendorAuthToken[0]) {
            vendorAuthToken = await client.vendorAuthToken.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (vendorAuthToken) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: vendorAuthToken }]);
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
                let vendorAuthToken = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!vendorAuthToken[0]) {
                    vendorAuthToken = await client.vendorAuthToken.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (vendorAuthToken) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: vendorAuthToken }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: vendorAuthToken.id, data: vendorAuthToken }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: vendorAuthToken.id, data: vendorAuthToken }]);
        (0, index_1.srvcVendorCacheByObject)([vendorAuthToken.Vendor]);
    }
    return vendorAuthTokens;
}
exports.srvcVendorAuthTokenUpdateMany = srvcVendorAuthTokenUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy12ZW5kb3JBdXRoVG9rZW4uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXZlbmRvckF1dGhUb2tlbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBNkU7QUFDN0Usa0RBQXNEO0FBQ3RELHNDQUFxQztBQWdCckMsSUFBSSxPQUFPLEdBQUc7SUFDYixNQUFNLEVBQUUsSUFBSTtDQUNaLENBQUM7QUFFRixTQUFnQixnQ0FBZ0MsQ0FBQyxnQkFBK0M7SUFDL0YsSUFBSSxnQkFBZ0IsRUFBRSxDQUFDO1FBQ3RCLGdCQUFnQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQThCLEVBQUUsRUFBRTtZQUN2RCxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLGVBQWU7cUJBQ3RCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO2lCQUNELENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsZUFBZSxFQUFFLEVBQUU7b0JBQ3pCLElBQUksZUFBZTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZUFBZSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsZUFBZSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDL0YsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFqQkQsNEVBaUJDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHlCQUF5QixDQUFDLEtBQStDLEVBQUUsVUFBc0M7SUFDdEksSUFBSSxNQUFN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