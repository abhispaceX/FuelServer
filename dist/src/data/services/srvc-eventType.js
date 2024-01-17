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
        include: include,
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
        include: include,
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
        include: include,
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
        include: include,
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let eventType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!eventType[0]) {
            eventType = await client.eventType.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (eventType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: eventType }]);
            }
            return eventType;
        }
        else {
            return eventType[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let eventTypes = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let eventType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!eventType[0]) {
                    eventType = await client.eventType.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (eventType) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: eventType }]);
                    }
                    eventTypes.push(eventType);
                }
                else {
                    eventTypes.push(eventType[0]);
                }
            }
            else {
                eventTypes.push(null);
            }
        }));
        return eventTypes;
    }
    else {
        return [null];
    }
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
        include: include,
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
        include: include,
    });
    for (let eventType of eventTypes) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: eventType.id, data: eventType }]);
    }
    return eventTypes;
}
exports.srvcEventTypeUpdateMany = srvcEventTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1ldmVudFR5cGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWV2ZW50VHlwZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBR3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsTUFBTSxFQUFFLElBQUk7Q0FDWixDQUFDO0FBRUY7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFDLEtBQXlDLEVBQUUsVUFBc0M7SUFDMUgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxTQUFTLEdBQUcsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLE1BQU0sQ0FBQztRQUM3QyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFNBQVMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUNuRSxPQUFPLFNBQVMsQ0FBQztBQUNsQixDQUFDO0FBUkQsa0RBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQUMsS0FBNkMsRUFBRSxVQUFzQztJQUNsSSxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxNQUFNLE1BQU0sQ0FBQyxTQUFTLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3pDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENBQUM7SUFDNUIsSUFBSSxVQUFVLEdBQUcsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLFFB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