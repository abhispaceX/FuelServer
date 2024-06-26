"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcVendorAuthTokenUpdateMany = exports.srvcVendorAuthTokenUpdate = exports.srvcVendorAuthTokenReadMany = exports.srvcVendorAuthTokenReadFirstorThrow = exports.srvcVendorAuthTokenReadFirst = exports.srvcVendorAuthTokenReadManyById = exports.srvcVendorAuthTokenReadById = exports.srvcVendorAuthTokenRead = exports.srvcVendorAuthTokenDeleteMany = exports.srvcVendorAuthTokenDelete = exports.srvcVendorAuthTokenCreateMany = exports.srvcVendorAuthTokenCreate = exports.srvcVendorAuthTokenCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Vendor: {
        select: {
            id: true,
            name: true,
            organizationId: true,
        },
    },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy12ZW5kb3JBdXRoVG9rZW4uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXZlbmRvckF1dGhUb2tlbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBNkY7QUFDN0Ysa0RBQXNEO0FBQ3RELHNDQUFxQztBQXFCckMsSUFBSSxPQUFPLEdBQUc7SUFDYixNQUFNLEVBQUU7UUFDUCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsY0FBYyxFQUFFLElBQUk7U0FDcEI7S0FDRDtDQUNELENBQUM7QUFFRixTQUFnQixnQ0FBZ0MsQ0FBQyxnQkFBdUI7SUFDdkUsSUFBSSxnQkFBZ0IsRUFBRSxDQUFDO1FBQ3RCLGdCQUFnQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQy9CLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsZUFBZTtxQkFDdEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7aUJBQ0QsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxlQUFlLEVBQUUsRUFBRTtvQkFDekIsSUFBSSxlQUFlO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxrQkFBa0IsR0FBRyxlQUFlLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxlQUFlLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNwSCxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsa0JBQWtCLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDdEUsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFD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