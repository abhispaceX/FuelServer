"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcConditionUpdateMany = exports.srvcConditionUpdate = exports.srvcConditionReadMany = exports.srvcConditionReadFirstorThrow = exports.srvcConditionReadFirst = exports.srvcConditionReadManyById = exports.srvcConditionReadById = exports.srvcConditionRead = exports.srvcConditionDeleteMany = exports.srvcConditionDelete = exports.srvcConditionCreateMany = exports.srvcConditionCreate = exports.srvcConditionCacheByObject = exports.conditionInclude = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.conditionInclude = {
    select: {
        id: true,
        ParameterId: true,
    },
};
let include = {
    Events: true,
};
function srvcConditionCacheByObject(conditions) {
    if (conditions) {
        conditions.map((e) => {
            if (e?.id) {
                prisma_1.postgres.condition
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((condition) => {
                    if (condition)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "condition_" + condition.id, data: condition }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "condition_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcConditionCacheByObject = srvcConditionCacheByObject;
/**
 * Creates an condition and an associated account in a database.
 *
 * @param {postgresPrisma.ConditionCreateArgs} query - An object containing condition and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created condition.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcConditionCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let condition = await client.condition.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "condition_" + condition.id, data: condition }]);
    return condition;
}
exports.srvcConditionCreate = srvcConditionCreate;
/**
 * Creates an condition and an associated account in a database.
 *
 * @param {postgresPrisma.ConditionCreateManyArgs} query - An object containing condition and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created condition.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcConditionCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.condition.createMany(query);
    let where = query.data;
    let conditions = await client.condition.findMany({
        where: where,
        include: include,
    });
    for (let condition of conditions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "condition_" + condition.id, data: condition }]);
    }
    return conditions;
}
exports.srvcConditionCreateMany = srvcConditionCreateMany;
/**
 * Deletes an condition, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ConditionDeleteArgs} query - An object containing information related to the condition to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted condition if successful.
 * @throws {Error} - If the condition or associated entities are not found or the operation is not valid.
 */
async function srvcConditionDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let condition = await client.condition.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "condition_" + condition.id }]);
    return condition;
}
exports.srvcConditionDelete = srvcConditionDelete;
/**
 * Deletes an condition, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ConditionDeleteManyArgs} query - An object containing information related to the condition to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted condition if successful.
 * @throws {Error} - If the condition or associated entities are not found or the operation is not valid.
 */
async function srvcConditionDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let conditions = await client.condition.findMany({
        where: query.where,
        include: include,
    });
    await client.condition.deleteMany(query);
    for (let condition of conditions) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "condition_" + condition.id }]);
    }
    return conditions;
}
exports.srvcConditionDeleteMany = srvcConditionDeleteMany;
/**
 * Finds and retrieves an condition from a database based on specified criteria.
 *
 * @param {postgresPrisma.ConditionFindUniqueArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConditionRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.condition.findUnique(query);
}
exports.srvcConditionRead = srvcConditionRead;
/**
 * Finds and retrieves an condition from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConditionReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let condition = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "condition_" + id }]);
        if (!condition[0]) {
            condition = await client.condition.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (condition) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "condition_" + id, data: condition }]);
            }
            return condition;
        }
        else {
            return condition[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcConditionReadById = srvcConditionReadById;
/**
 * Finds and retrieves conditions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConditionReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let conditions = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let condition = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "condition_" + id }]);
                if (!condition[0]) {
                    condition = await client.condition.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (condition) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "condition_" + id, data: condition }]);
                    }
                    conditions.push(condition);
                }
                else {
                    conditions.push(condition[0]);
                }
            }
            else {
                conditions.push(null);
            }
        }));
        return conditions;
    }
    else {
        return [null];
    }
}
exports.srvcConditionReadManyById = srvcConditionReadManyById;
/**
 * Finds and retrieves first condition from a database based on specified criteria.
 *
 * @param {postgresPrisma.ConditionFindFirstArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConditionReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.condition.findFirst(query);
}
exports.srvcConditionReadFirst = srvcConditionReadFirst;
/**
 * Finds and retrieves first condition from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ConditionFindFirstOrThrowArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConditionReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.condition.findFirstOrThrow(query);
}
exports.srvcConditionReadFirstorThrow = srvcConditionReadFirstorThrow;
/**
 * Finds and retrieves conditions from a database based on specified criteria.
 *
 * @param {postgresPrisma.ConditionFindManyArgs} query - An object containing search criteria and options for condition retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of conditions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcConditionReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.condition.findMany(query);
}
exports.srvcConditionReadMany = srvcConditionReadMany;
/**
 * Updates a condition in a database based on the provided data.
 *
 * @param {postgresPrisma.ConditionUpdateArgs} query - An object containing information for updating the condition.
 * @returns {Promise<Object>} - A Promise that resolves to the updated condition if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcConditionUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let condition = await client.condition.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "condition_" + condition.id, data: condition }]);
    return condition;
}
exports.srvcConditionUpdate = srvcConditionUpdate;
/**
 * Updates conditions in a database based on the provided data.
 *
 * @param {postgresPrisma.ConditionUpdateManyArgs} query - An object containing information for updating the condition.
 * @returns {Promise<Object>} - A Promise that resolves to the updated condition if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcConditionUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.condition.updateMany(query);
    let conditions = await client.condition.findMany({
        where: query.where,
        include: include,
    });
    for (let condition of conditions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "condition_" + condition.id, data: condition }]);
    }
    return conditions;
}
exports.srvcConditionUpdateMany = srvcConditionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25kaXRpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWNvbmRpdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBUXhCLFFBQUEsZ0JBQWdCLEdBQUc7SUFDL0IsTUFBTSxFQUFFO1FBQ1AsRUFBRSxFQUFFLElBQUk7UUFDUixXQUFXLEVBQUUsSUFBSTtLQUNqQjtDQUNELENBQUM7QUFlRixJQUFJLE9BQU8sR0FBRztJQUNiLE1BQU0sRUFBRSxJQUFJO0NBQ1osQ0FBQztBQUVGLFNBQWdCLDBCQUEwQixDQUFDLFVBQWlCO0lBQzNELElBQUksVUFBVSxFQUFFLENBQUM7UUFDaEIsVUFBVSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ3pCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsU0FBUztxQkFDaEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUU7b0JBQ25CLElBQUksU0FBUzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsWUFBWSxHQUFHLFNBQVMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzVGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxZQUFZLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDaEUsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFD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