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