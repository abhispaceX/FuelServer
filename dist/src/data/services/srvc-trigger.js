"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcTriggerUpdateMany = exports.srvcTriggerUpdate = exports.srvcTriggerReadMany = exports.srvcTriggerReadFirstorThrow = exports.srvcTriggerReadFirst = exports.srvcTriggerReadManyById = exports.srvcTriggerReadById = exports.srvcTriggerRead = exports.srvcTriggerDeleteMany = exports.srvcTriggerDelete = exports.srvcTriggerCreateMany = exports.srvcTriggerCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ActionSequences: true,
    AutomationLogs: true,
    Event: true,
    OperatingUnit: true,
};
/**
 * Creates an trigger and an associated account in a database.
 *
 * @param {postgresPrisma.TriggerCreateArgs} query - An object containing trigger and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created trigger.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcTriggerCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let trigger = await client.trigger.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: trigger.id, data: trigger }]);
    return trigger;
}
exports.srvcTriggerCreate = srvcTriggerCreate;
/**
 * Creates an trigger and an associated account in a database.
 *
 * @param {postgresPrisma.TriggerCreateManyArgs} query - An object containing trigger and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created trigger.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcTriggerCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.trigger.createMany(query);
    let where = query.data;
    let triggers = await client.trigger.findMany({
        where: where,
        include: include,
    });
    for (let trigger of triggers) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: trigger.id, data: trigger }]);
    }
    return triggers;
}
exports.srvcTriggerCreateMany = srvcTriggerCreateMany;
/**
 * Deletes an trigger, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.TriggerDeleteArgs} query - An object containing information related to the trigger to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted trigger if successful.
 * @throws {Error} - If the trigger or associated entities are not found or the operation is not valid.
 */
async function srvcTriggerDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let trigger = await client.trigger.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: trigger.id }]);
    return trigger;
}
exports.srvcTriggerDelete = srvcTriggerDelete;
/**
 * Deletes an trigger, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.TriggerDeleteManyArgs} query - An object containing information related to the trigger to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted trigger if successful.
 * @throws {Error} - If the trigger or associated entities are not found or the operation is not valid.
 */
async function srvcTriggerDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let triggers = await client.trigger.findMany({
        where: query.where,
        include: include,
    });
    await client.trigger.deleteMany(query);
    for (let trigger of triggers) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: trigger.id }]);
    }
    return triggers;
}
exports.srvcTriggerDeleteMany = srvcTriggerDeleteMany;
/**
 * Finds and retrieves an trigger from a database based on specified criteria.
 *
 * @param {postgresPrisma.TriggerFindUniqueArgs} query - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTriggerRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.trigger.findUnique(query);
}
exports.srvcTriggerRead = srvcTriggerRead;
/**
 * Finds and retrieves an trigger from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTriggerReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let trigger = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!trigger[0]) {
            trigger = await client.trigger.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (trigger) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: trigger }]);
            }
            return trigger;
        }
        else {
            return trigger[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcTriggerReadById = srvcTriggerReadById;
/**
 * Finds and retrieves triggers from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTriggerReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let triggers = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let trigger = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!trigger[0]) {
                    trigger = await client.trigger.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (trigger) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: trigger }]);
                    }
                    triggers.push(trigger);
                }
                else {
                    triggers.push(trigger[0]);
                }
            }
            else {
                triggers.push(null);
            }
        }));
        return triggers;
    }
    else {
        return [null];
    }
}
exports.srvcTriggerReadManyById = srvcTriggerReadManyById;
/**
 * Finds and retrieves first trigger from a database based on specified criteria.
 *
 * @param {postgresPrisma.TriggerFindFirstArgs} query - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTriggerReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.trigger.findFirst(query);
}
exports.srvcTriggerReadFirst = srvcTriggerReadFirst;
/**
 * Finds and retrieves first trigger from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.TriggerFindFirstOrThrowArgs} query - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTriggerReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.trigger.findFirstOrThrow(query);
}
exports.srvcTriggerReadFirstorThrow = srvcTriggerReadFirstorThrow;
/**
 * Finds and retrieves triggers from a database based on specified criteria.
 *
 * @param {postgresPrisma.TriggerFindManyArgs} query - An object containing search criteria and options for trigger retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of triggers that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcTriggerReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.trigger.findMany(query);
}
exports.srvcTriggerReadMany = srvcTriggerReadMany;
/**
 * Updates a trigger in a database based on the provided data.
 *
 * @param {postgresPrisma.TriggerUpdateArgs} query - An object containing information for updating the trigger.
 * @returns {Promise<Object>} - A Promise that resolves to the updated trigger if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcTriggerUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let trigger = await client.trigger.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: trigger.id, data: trigger }]);
    return trigger;
}
exports.srvcTriggerUpdate = srvcTriggerUpdate;
/**
 * Updates triggers in a database based on the provided data.
 *
 * @param {postgresPrisma.TriggerUpdateManyArgs} query - An object containing information for updating the trigger.
 * @returns {Promise<Object>} - A Promise that resolves to the updated trigger if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcTriggerUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.trigger.updateMany(query);
    let triggers = await client.trigger.findMany({
        where: query.where,
        include: include,
    });
    for (let trigger of triggers) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: trigger.id, data: trigger }]);
    }
    return triggers;
}
exports.srvcTriggerUpdateMany = srvcTriggerUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10cmlnZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy10cmlnZ2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFHckMsSUFBSSxPQUFPLEdBQUc7SUFDYixlQUFlLEVBQUUsSUFBSTtJQUNyQixjQUFjLEVBQUUsSUFBSTtJQUNwQixLQUFLLEVBQUUsSUFBSTtJQUNYLGFBQWEsRUFBRSxJQUFJO0NBQ25CLENBQUM7QUFFRjs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUMsS0FBdUMsRUFBRSxVQUFzQztJQUN0SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQy9ELE9BQU8sT0FBTyxDQUFDO0FBQ2hCLENBQUM7QUFSRCw4Q0FRQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBQyxLQUEyQyxFQUFFLFVBQXNDO0lBQzlILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDdkMsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFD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