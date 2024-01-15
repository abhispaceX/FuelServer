"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcConditionUpdateMany = exports.srvcConditionUpdate = exports.srvcConditionReadMany = exports.srvcConditionReadFirstorThrow = exports.srvcConditionReadFirst = exports.srvcConditionReadManyById = exports.srvcConditionReadById = exports.srvcConditionRead = exports.srvcConditionDeleteMany = exports.srvcConditionDelete = exports.srvcConditionCreateMany = exports.srvcConditionCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Events: true,
};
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: condition.id, data: condition }]);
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
        include: include
    });
    for (let condition of conditions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: condition.id, data: condition }]);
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: condition.id }]);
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
        include: include
    });
    await client.condition.deleteMany(query);
    for (let condition of conditions) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: condition.id }]);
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let condition = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!condition[0]) {
        condition = await client.condition.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (condition) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: condition }]);
        }
        return condition;
    }
    return condition[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let conditions = [];
    await Promise.all(ids.map(async (id) => {
        let condition = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!condition[0]) {
            condition = await client.condition.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (condition) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: condition }]);
            }
            conditions.push(condition);
        }
        else {
            conditions.push(condition[0]);
        }
    }));
    return conditions;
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: condition.id, data: condition }]);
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
        include: include
    });
    for (let condition of conditions) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: condition.id, data: condition }]);
    }
    return conditions;
}
exports.srvcConditionUpdateMany = srvcConditionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25kaXRpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWNvbmRpdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBS3JDLElBQUksT0FBTyxHQUFHO0lBQ1YsTUFBTSxFQUFFLElBQUk7Q0FDZixDQUFBO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFFLEtBQXlDLEVBQUUsVUFBc0M7SUFDM0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxTQUFTLEdBQUcsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLE1BQU0sQ0FBQztRQUM3QyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLFNBQVMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBQyxDQUFDLENBQUMsQ0FBQTtJQUNoRSxPQUFPLFNBQVMsQ0FBQTtBQUNqQixDQUFDO0FBUkQsa0RBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQUUsS0FBNkMsRUFBRSxVQUFzQztJQUNuSSxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3pDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENBQUE7SUFDM0IsSUFBSSxVQUFVLEdBQUcsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLFFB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