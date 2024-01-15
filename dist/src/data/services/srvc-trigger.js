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
        include: include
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
        include: include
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
        include: include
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
        include: include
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let trigger = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!trigger[0]) {
        trigger = await client.trigger.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (trigger) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: trigger }]);
        }
        return trigger;
    }
    return trigger[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let triggers = [];
    await Promise.all(ids.map(async (id) => {
        let trigger = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!trigger[0]) {
            trigger = await client.trigger.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (trigger) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: trigger }]);
            }
            triggers.push(trigger);
        }
        else {
            triggers.push(trigger[0]);
        }
    }));
    return triggers;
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
        include: include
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
        include: include
    });
    for (let trigger of triggers) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: trigger.id, data: trigger }]);
    }
    return triggers;
}
exports.srvcTriggerUpdateMany = srvcTriggerUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10cmlnZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy10cmlnZ2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFLckMsSUFBSSxPQUFPLEdBQUc7SUFDVixlQUFlLEVBQUUsSUFBSTtJQUNyQixjQUFjLEVBQUUsSUFBSTtJQUNwQixLQUFLLEVBQUUsSUFBSTtJQUNYLGFBQWEsRUFBRSxJQUFJO0NBQ3RCLENBQUE7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUUsS0FBdUMsRUFBRSxVQUFzQztJQUN2SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzVELE9BQU8sT0FBTyxDQUFBO0FBQ2YsQ0FBQztBQVJELDhDQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFFLEtBQTJDLEVBQUUsVUFBc0M7SUFDL0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN2QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFBO0lBQzNCLElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUM7UUFDNUMsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFJLElBQUksT0FBTyxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQzdCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDN0QsQ0FBQztJQUNELE9BQU8sUUFBUSxDQUFBO0FBQ2hCLENBQUM7QUFaRCxzREFZQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FBRSxLQUF1QyxFQUFFLFVBQXNDO0lBQ3ZILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUM7UUFDekMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFDLENBQUMsQ0FBQyxDQUFDO0lBQy9DLE9BQU8sT0FBTyxDQUFBO0FBQ2YsQ0FBQztBQVJELDhDQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFFLEtBQTJDLEVBQUUsVUFBc0M7SUFDL0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQztRQUM1QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN2QyxLQUFJLElBQUksT0FBTyxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQzdCLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQy9DLENBQUM7SUFDRCxPQUFPLFFBQVEsQ0FBQTtBQUNoQixDQUFDO0FBWEQsc0RBV0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUFFLEtBQTJDLEVBQUUsVUFBc0M7SUFDekgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQy9DLENBQUM7QUFIRCwwQ0FHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FBRSxFQUFVLEVBQUUsVUFBc0M7SUFDNUYsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxPQUFPLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsRUFBRSxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzdELElBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUMsQ0FBQztRQUNmLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDO1lBQ3pDLEtBQUssRUFBRTtnQkFDTixFQUFFLEVBQUUsRUFBRTthQUNOO1lBQ0QsT0FBTyxFQUFFLE9BQU87U0FDaEIsQ0FBQyxDQUFDO1FBQ0gsSUFBRyxPQUFPLEVBQUMsQ0FBQztZQUNYLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTtRQUNyRCxDQUFDO1FBQ0QsT0FBTyxPQUFPLENBQUE7SUFDZixDQUFDO0lBQ0QsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUE7QUFDbEIsQ0FBQztBQWhCRCxrREFnQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQUUsR0FBYSxFQUFFLFVBQXNDO0lBQ25HLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksUUFBUSxHQUFRLEVBQUUsQ0FBQTtJQUN0QixNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUU7UUFDdEMsSUFBSSxPQUFPLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsRUFBRSxFQUFDLENBQUMsQ0FBQyxDQUFBO1FBQzdELElBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUMsQ0FBQztZQUNmLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDO2dCQUN6QyxLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLEVBQUU7aUJBQ047Z0JBQ0QsT0FBTyxFQUFFLE9BQU87YUFDaEIsQ0FBQyxDQUFDO1lBQ0gsSUFBRyxPQUFPLEVBQUMsQ0FBQztnQkFDWCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7WUFDckQsQ0FBQztZQUNELFFBQVEsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUE7UUFDdkIsQ0FBQzthQUNJLENBQUM7WUFDTCxRQUFRLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFBO1FBQzFCLENBQUM7SUFDRixDQUFDLENBQUMsQ0FBQyxDQUFDO0lBQ0osT0FBTyxRQUFRLENBQUE7QUFDaEIsQ0FBQztBQXRCRCwwREFzQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsb0JBQW9CLENBQUUsS0FBMEMsRUFBRSxVQUFzQztJQUM3SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDOUMsQ0FBQztBQUhELG9EQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDJCQUEyQixDQUFFLEtBQWlELEVBQUUsVUFBc0M7SUFDM0ksSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsZ0JBQWdCLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDckQsQ0FBQztBQUhELGtFQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFFLEtBQXlDLEVBQUUsVUFBc0M7SUFDM0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzdDLENBQUM7QUFIRCxrREFHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FBRSxLQUF1QyxFQUFFLFVBQXNDO0lBQ3ZILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUM7UUFDekMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzVELE9BQU8sT0FBTyxDQUFBO0FBQ2YsQ0FBQztBQVRELDhDQVNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFFLEtBQTJDLEVBQUUsVUFBc0M7SUFDL0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN2QyxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDO1FBQzVDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFJLElBQUksT0FBTyxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQzdCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDN0QsQ0FBQztJQUNELE9BQU8sUUFBUSxDQUFBO0FBQ2hCLENBQUM7QUFYRCxzREFXQyJ9