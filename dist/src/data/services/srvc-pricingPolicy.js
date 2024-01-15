"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcPricingPolicyUpdateMany = exports.srvcPricingPolicyUpdate = exports.srvcPricingPolicyReadMany = exports.srvcPricingPolicyReadFirstorThrow = exports.srvcPricingPolicyReadFirst = exports.srvcPricingPolicyReadManyById = exports.srvcPricingPolicyReadById = exports.srvcPricingPolicyRead = exports.srvcPricingPolicyDeleteMany = exports.srvcPricingPolicyDelete = exports.srvcPricingPolicyCreateMany = exports.srvcPricingPolicyCreate = exports.srvcPricingPolicyCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Projects: true, //none
};
function srvcPricingPolicyCacheByObject(pricingPolicys) {
    if (pricingPolicys) {
        pricingPolicys.map((e) => {
            if (e?.id) {
                prisma_1.postgres.pricingPolicy
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((pricingPolicy) => {
                    if (pricingPolicy)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: pricingPolicy.id, data: pricingPolicy }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcPricingPolicyCacheByObject = srvcPricingPolicyCacheByObject;
/**
 * Creates an pricingPolicy and an associated account in a database.
 *
 * @param {postgresPrisma.PricingPolicyCreateArgs} query - An object containing pricingPolicy and account data.
 * @returns {Promise<srvcPricingPolicyCreateType>} - A Promise that resolves to the created pricingPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcPricingPolicyCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let pricingPolicy = await client.pricingPolicy.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: pricingPolicy.id, data: pricingPolicy }]);
    return pricingPolicy;
}
exports.srvcPricingPolicyCreate = srvcPricingPolicyCreate;
/**
 * Creates an pricingPolicy and an associated account in a database.
 *
 * @param {postgresPrisma.PricingPolicyCreateManyArgs} query - An object containing pricingPolicy and account data.
 * @returns {Promise<srvcPricingPolicyCreateManyType>} - A Promise that resolves to the created pricingPolicy.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcPricingPolicyCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.pricingPolicy.createMany(query);
    let where = query.data;
    let pricingPolicys = await client.pricingPolicy.findMany({
        where: where,
        include: include
    });
    for (let pricingPolicy of pricingPolicys) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: pricingPolicy.id, data: pricingPolicy }]);
    }
    return pricingPolicys;
}
exports.srvcPricingPolicyCreateMany = srvcPricingPolicyCreateMany;
/**
 * Deletes an pricingPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.PricingPolicyDeleteArgs} query - An object containing information related to the pricingPolicy to be deleted.
 * @returns {Promise<srvcPricingPolicyDeleteType>} - A Promise that resolves to the deleted pricingPolicy if successful.
 * @throws {Error} - If the pricingPolicy or associated entities are not found or the operation is not valid.
 */
async function srvcPricingPolicyDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let pricingPolicy = await client.pricingPolicy.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: pricingPolicy.id }]);
    return pricingPolicy;
}
exports.srvcPricingPolicyDelete = srvcPricingPolicyDelete;
/**
 * Deletes an pricingPolicy, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.PricingPolicyDeleteManyArgs} query - An object containing information related to the pricingPolicy to be deleted.
 * @returns {Promise<srvcPricingPolicyDeleteManyType>} - A Promise that resolves to the deleted pricingPolicy if successful.
 * @throws {Error} - If the pricingPolicy or associated entities are not found or the operation is not valid.
 */
async function srvcPricingPolicyDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let pricingPolicys = await client.pricingPolicy.findMany({
        where: query.where,
        include: include
    });
    await client.pricingPolicy.deleteMany(query);
    for (let pricingPolicy of pricingPolicys) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: pricingPolicy.id }]);
    }
    return pricingPolicys;
}
exports.srvcPricingPolicyDeleteMany = srvcPricingPolicyDeleteMany;
/**
 * Finds and retrieves an pricingPolicy from a database based on specified criteria.
 *
 * @param {postgresPrisma.PricingPolicyFindUniqueArgs} query - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPricingPolicyRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.pricingPolicy.findUnique(query);
}
exports.srvcPricingPolicyRead = srvcPricingPolicyRead;
/**
 * Finds and retrieves an pricingPolicy from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadByIdType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPricingPolicyReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let pricingPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!pricingPolicy[0]) {
        pricingPolicy = await client.pricingPolicy.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (pricingPolicy) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: pricingPolicy }]);
        }
        return pricingPolicy;
    }
    return pricingPolicy[0];
}
exports.srvcPricingPolicyReadById = srvcPricingPolicyReadById;
/**
 * Finds and retrieves pricingPolicys from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadManyByIdType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPricingPolicyReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let pricingPolicys = [];
    await Promise.all(ids.map(async (id) => {
        let pricingPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!pricingPolicy[0]) {
            pricingPolicy = await client.pricingPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (pricingPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: pricingPolicy }]);
            }
            pricingPolicys.push(pricingPolicy);
        }
        else {
            pricingPolicys.push(pricingPolicy[0]);
        }
    }));
    return pricingPolicys;
}
exports.srvcPricingPolicyReadManyById = srvcPricingPolicyReadManyById;
/**
 * Finds and retrieves first pricingPolicy from a database based on specified criteria.
 *
 * @param {postgresPrisma.PricingPolicyFindFirstArgs} query - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadFirstType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPricingPolicyReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.pricingPolicy.findFirst(query);
}
exports.srvcPricingPolicyReadFirst = srvcPricingPolicyReadFirst;
/**
 * Finds and retrieves first pricingPolicy from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.PricingPolicyFindFirstOrThrowArgs} query - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadFirstorThrowType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPricingPolicyReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.pricingPolicy.findFirstOrThrow(query);
}
exports.srvcPricingPolicyReadFirstorThrow = srvcPricingPolicyReadFirstorThrow;
/**
 * Finds and retrieves pricingPolicys from a database based on specified criteria.
 *
 * @param {postgresPrisma.PricingPolicyFindManyArgs} query - An object containing search criteria and options for pricingPolicy retrieval.
 * @returns {Promise<srvcPricingPolicyReadManyType>} - A Promise that resolves to an array of pricingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcPricingPolicyReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.pricingPolicy.findMany(query);
}
exports.srvcPricingPolicyReadMany = srvcPricingPolicyReadMany;
/**
 * Updates a pricingPolicy in a database based on the provided data.
 *
 * @param {postgresPrisma.PricingPolicyUpdateArgs} query - An object containing information for updating the pricingPolicy.
 * @returns {Promise<srvcPricingPolicyUpdateType>} - A Promise that resolves to the updated pricingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcPricingPolicyUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let pricingPolicy = await client.pricingPolicy.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: pricingPolicy.id, data: pricingPolicy }]);
    return pricingPolicy;
}
exports.srvcPricingPolicyUpdate = srvcPricingPolicyUpdate;
/**
 * Updates pricingPolicys in a database based on the provided data.
 *
 * @param {postgresPrisma.PricingPolicyUpdateManyArgs} query - An object containing information for updating the pricingPolicy.
 * @returns {Promise<srvcPricingPolicyUpdateManyType>} - A Promise that resolves to the updated pricingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcPricingPolicyUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.pricingPolicy.updateMany(query);
    let pricingPolicys = await client.pricingPolicy.findMany({
        where: query.where,
        include: include
    });
    for (let pricingPolicy of pricingPolicys) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: pricingPolicy.id, data: pricingPolicy }]);
    }
    return pricingPolicys;
}
exports.srvcPricingPolicyUpdateMany = srvcPricingPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcmljaW5nUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1wcmljaW5nUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFvQnJDLElBQUksT0FBTyxHQUFHO0lBQ1YsUUFBUSxFQUFFLElBQUksRUFBRSxNQUFNO0NBQ3pCLENBQUE7QUFFRCxTQUFnQiw4QkFBOEIsQ0FBQyxjQUEyQztJQUN6RixJQUFJLGNBQWMsRUFBRSxDQUFDO1FBQ3BCLGNBQWMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUE0QixFQUFFLEVBQUU7WUFDbkQsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxhQUFhO3FCQUNwQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxhQUFhLEVBQUUsRUFBRTtvQkFDdkIsSUFBSSxhQUFhO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxhQUFhLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxhQUFhLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUN6RixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDakQsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCx3RUFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQUUsS0FBNkMsRUFBRSxVQUFzQztJQUNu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