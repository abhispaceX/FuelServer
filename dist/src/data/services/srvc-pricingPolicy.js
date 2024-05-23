"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcPricingPolicyUpdateMany = exports.srvcPricingPolicyUpdate = exports.srvcPricingPolicyReadMany = exports.srvcPricingPolicyReadFirstorThrow = exports.srvcPricingPolicyReadFirst = exports.srvcPricingPolicyReadManyById = exports.srvcPricingPolicyReadById = exports.srvcPricingPolicyRead = exports.srvcPricingPolicyDeleteMany = exports.srvcPricingPolicyDelete = exports.srvcPricingPolicyCreateMany = exports.srvcPricingPolicyCreate = exports.srvcPricingPolicyCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Projects: {
        select: {
            id: true,
            name: true,
            pricingPolicyId: true,
            organizationId: true,
        },
    }, //none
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "pricingPolicy_" + pricingPolicy.id, data: pricingPolicy }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "pricingPolicy_" + e.id }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "pricingPolicy_" + pricingPolicy.id, data: pricingPolicy }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "pricingPolicy_" + pricingPolicy.id, data: pricingPolicy }]);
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
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "pricingPolicy_" + pricingPolicy.id }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "pricingPolicy_" + pricingPolicy.id }]);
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
        let pricingPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "pricingPolicy_" + id }]);
        if (!pricingPolicy[0]) {
            pricingPolicy = await client.pricingPolicy.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (pricingPolicy) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "pricingPolicy_" + id, data: pricingPolicy }]);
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
                let pricingPolicy = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "pricingPolicy_" + id }]);
                if (!pricingPolicy[0]) {
                    pricingPolicy = await client.pricingPolicy.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (pricingPolicy) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "pricingPolicy_" + id, data: pricingPolicy }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "pricingPolicy_" + pricingPolicy.id, data: pricingPolicy }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "pricingPolicy_" + pricingPolicy.id, data: pricingPolicy }]);
    }
    return pricingPolicys;
}
exports.srvcPricingPolicyUpdateMany = srvcPricingPolicyUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcmljaW5nUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1wcmljaW5nUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFnQnJDLElBQUksT0FBTyxHQUFHO0lBQ2IsUUFBUSxFQUFFO1FBQ1QsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLGVBQWUsRUFBRSxJQUFJO1lBQ3JCLGNBQWMsRUFBRSxJQUFJO1NBQ3BCO0tBQ0QsRUFBRSxNQUFNO0NBQ1QsQ0FBQztBQUVGLFNBQWdCLDhCQUE4QixDQUFDLGNBQTJDO0lBQ3pGLElBQUksY0FBYyxFQUFFLENBQUM7UUFDcEIsY0FBYyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQTRCLEVBQUUsRUFBRTtZQUNuRCxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLGFBQWE7cUJBQ3BCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGFBQWEsRUFBRSxFQUFFO29CQUN2QixJQUFJLGFBQWE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGdCQUFnQixHQUFHLGFBQWEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGFBQWEsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzVHLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxnQkFBZ0IsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNwRSxDQUFDLENBQUMsQ0FBQztZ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