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
        include: include,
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
        include: include,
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
        include: include,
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
        include: include,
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let pricingPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!pricingPolicy[0]) {
            pricingPolicy = await client.pricingPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (pricingPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: pricingPolicy }]);
            }
            return pricingPolicy;
        }
        else {
            return pricingPolicy[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let pricingPolicys = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let pricingPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!pricingPolicy[0]) {
                    pricingPolicy = await client.pricingPolicy.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (pricingPolicy) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: pricingPolicy }]);
                    }
                    pricingPolicys.push(pricingPolicy);
                }
                else {
                    pricingPolicys.push(pricingPolicy[0]);
                }
            }
            else {
                pricingPolicys.push(null);
            }
        }));
        return pricingPolicys;
    }
    else {
        return [null];
    }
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
        include: include,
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
        include: include,
    });
    for (let pricingPolicy of pricingPolicys) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: pricingPolicy.id, data: pricingPolicy }]);
    }
    return pricingPolicys;
}
exports.srvcPricingPolicyUpdateMany = srvcPricingPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcmljaW5nUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1wcmljaW5nUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFnQnJDLElBQUksT0FBTyxHQUFHO0lBQ2IsUUFBUSxFQUFFLElBQUksRUFBRSxNQUFNO0NBQ3RCLENBQUM7QUFFRixTQUFnQiw4QkFBOEIsQ0FBQyxjQUEyQztJQUN6RixJQUFJLGNBQWMsRUFBRSxDQUFDO1FBQ3BCLGNBQWMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUE0QixFQUFFLEVBQUU7WUFDbkQsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxhQUFhO3FCQUNwQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxhQUFhLEVBQUUsRUFBRTtvQkFDdkIsSUFBSSxhQUFhO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxhQUFhLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxhQUFhLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUN6RixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDakQsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCx3RUFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQzVDLEtBQTZDLEVBQzdDLFVBQXNDO0lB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