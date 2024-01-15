"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcEventTypeUpdateMany = exports.srvcEventTypeUpdate = exports.srvcEventTypeReadMany = exports.srvcEventTypeReadFirstorThrow = exports.srvcEventTypeReadFirst = exports.srvcEventTypeReadManyById = exports.srvcEventTypeReadById = exports.srvcEventTypeRead = exports.srvcEventTypeDeleteMany = exports.srvcEventTypeDelete = exports.srvcEventTypeCreateMany = exports.srvcEventTypeCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Events: true,
};
/**
 * Creates an eventType and an associated account in a database.
 *
 * @param {postgresPrisma.EventTypeCreateArgs} query - An object containing eventType and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created eventType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcEventTypeCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let eventType = await client.eventType.create({
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: eventType.id, data: eventType }]);
    return eventType;
}
exports.srvcEventTypeCreate = srvcEventTypeCreate;
/**
 * Creates an eventType and an associated account in a database.
 *
 * @param {postgresPrisma.EventTypeCreateManyArgs} query - An object containing eventType and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created eventType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcEventTypeCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.eventType.createMany(query);
    let where = query.data;
    let eventTypes = await client.eventType.findMany({
        where: where,
        include: include
    });
    for (let eventType of eventTypes) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: eventType.id, data: eventType }]);
    }
    return eventTypes;
}
exports.srvcEventTypeCreateMany = srvcEventTypeCreateMany;
/**
 * Deletes an eventType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.EventTypeDeleteArgs} query - An object containing information related to the eventType to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted eventType if successful.
 * @throws {Error} - If the eventType or associated entities are not found or the operation is not valid.
 */
async function srvcEventTypeDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let eventType = await client.eventType.delete({
        where: query.where,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: eventType.id }]);
    return eventType;
}
exports.srvcEventTypeDelete = srvcEventTypeDelete;
/**
 * Deletes an eventType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.EventTypeDeleteManyArgs} query - An object containing information related to the eventType to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted eventType if successful.
 * @throws {Error} - If the eventType or associated entities are not found or the operation is not valid.
 */
async function srvcEventTypeDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let eventTypes = await client.eventType.findMany({
        where: query.where,
        include: include
    });
    await client.eventType.deleteMany(query);
    for (let eventType of eventTypes) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: eventType.id }]);
    }
    return eventTypes;
}
exports.srvcEventTypeDeleteMany = srvcEventTypeDeleteMany;
/**
 * Finds and retrieves an eventType from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventTypeFindUniqueArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventTypeRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.eventType.findUnique(query);
}
exports.srvcEventTypeRead = srvcEventTypeRead;
/**
 * Finds and retrieves an eventType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventTypeReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let eventType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!eventType[0]) {
        eventType = await client.eventType.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (eventType) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: eventType }]);
        }
        return eventType;
    }
    return eventType[0];
}
exports.srvcEventTypeReadById = srvcEventTypeReadById;
/**
 * Finds and retrieves eventTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventTypeReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let eventTypes = [];
    await Promise.all(ids.map(async (id) => {
        let eventType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!eventType[0]) {
            eventType = await client.eventType.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (eventType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: eventType }]);
            }
            eventTypes.push(eventType);
        }
        else {
            eventTypes.push(eventType[0]);
        }
    }));
    return eventTypes;
}
exports.srvcEventTypeReadManyById = srvcEventTypeReadManyById;
/**
 * Finds and retrieves first eventType from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventTypeFindFirstArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventTypeReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.eventType.findFirst(query);
}
exports.srvcEventTypeReadFirst = srvcEventTypeReadFirst;
/**
 * Finds and retrieves first eventType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.EventTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventTypeReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.eventType.findFirstOrThrow(query);
}
exports.srvcEventTypeReadFirstorThrow = srvcEventTypeReadFirstorThrow;
/**
 * Finds and retrieves eventTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.EventTypeFindManyArgs} query - An object containing search criteria and options for eventType retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of eventTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcEventTypeReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.eventType.findMany(query);
}
exports.srvcEventTypeReadMany = srvcEventTypeReadMany;
/**
 * Updates a eventType in a database based on the provided data.
 *
 * @param {postgresPrisma.EventTypeUpdateArgs} query - An object containing information for updating the eventType.
 * @returns {Promise<Object>} - A Promise that resolves to the updated eventType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcEventTypeUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let eventType = await client.eventType.update({
        where: query.where,
        data: query.data,
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: eventType.id, data: eventType }]);
    return eventType;
}
exports.srvcEventTypeUpdate = srvcEventTypeUpdate;
/**
 * Updates eventTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.EventTypeUpdateManyArgs} query - An object containing information for updating the eventType.
 * @returns {Promise<Object>} - A Promise that resolves to the updated eventType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcEventTypeUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.eventType.updateMany(query);
    let eventTypes = await client.eventType.findMany({
        where: query.where,
        include: include
    });
    for (let eventType of eventTypes) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: eventType.id, data: eventType }]);
    }
    return eventTypes;
}
exports.srvcEventTypeUpdateMany = srvcEventTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1ldmVudFR5cGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWV2ZW50VHlwZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBS3JDLElBQUksT0FBTyxHQUFHO0lBQ1YsTUFBTSxFQUFFLElBQUk7Q0FDZixDQUFBO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFFLEtBQXlDLEVBQUUsVUFBc0M7SUFDM0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxTQUFTLEdBQUcsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLE1BQU0sQ0FBQztRQUM3QyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLFNBQVMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBQyxDQUFDLENBQUMsQ0FBQTtJQUNoRSxPQUFPLFNBQVMsQ0FBQTtBQUNqQixDQUFDO0FBUkQsa0RBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQUUsS0FBNkMsRUFBRSxVQUFzQztJQUNuSSxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3pDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENBQUE7SUFDM0IsSUFBSSxVQUFVLEdBQUcsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLFFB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