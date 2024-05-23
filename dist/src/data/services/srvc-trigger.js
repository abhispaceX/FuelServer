"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcTriggerUpdateMany = exports.srvcTriggerUpdate = exports.srvcTriggerReadMany = exports.srvcTriggerReadFirstorThrow = exports.srvcTriggerReadFirst = exports.srvcTriggerReadManyById = exports.srvcTriggerReadById = exports.srvcTriggerRead = exports.srvcTriggerDeleteMany = exports.srvcTriggerDelete = exports.srvcTriggerCreateMany = exports.srvcTriggerCreate = exports.srvcTriggerCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ActionSequences: {
        select: {
            id: true,
            ActionId: true,
        },
    },
    AutomationLogs: true,
    Event: true,
    Space: {
        select: {
            id: true,
            name: true,
            projectId: true,
        },
    },
};
function srvcTriggerCacheByObject(triggers) {
    if (triggers) {
        triggers.map((e) => {
            if (e?.id) {
                prisma_1.postgres.trigger
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((trigger) => {
                    if (trigger)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "trigger_" + trigger.id, data: trigger }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "trigger_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcTriggerCacheByObject = srvcTriggerCacheByObject;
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "trigger_" + trigger.id, data: trigger }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "trigger_" + trigger.id, data: trigger }]);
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
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "trigger_" + trigger.id }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "trigger_" + trigger.id }]);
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
        let trigger = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "trigger_" + id }]);
        if (!trigger[0]) {
            trigger = await client.trigger.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (trigger) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "trigger_" + id, data: trigger }]);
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
                let trigger = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "trigger_" + id }]);
                if (!trigger[0]) {
                    trigger = await client.trigger.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (trigger) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "trigger_" + id, data: trigger }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "trigger_" + trigger.id, data: trigger }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "trigger_" + trigger.id, data: trigger }]);
    }
    return triggers;
}
exports.srvcTriggerUpdateMany = srvcTriggerUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10cmlnZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy10cmlnZ2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFrQ3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsZUFBZSxFQUFFO1FBQ2hCLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsUUFBUSxFQUFFLElBQUk7U0FDZDtLQUNEO0lBQ0QsY0FBYyxFQUFFLElBQUk7SUFDcEIsS0FBSyxFQUFFLElBQUk7SUFDWCxLQUFLLEVBQUU7UUFDTixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsU0FBUyxFQUFFLElBQUk7U0FDZjtLQUNEO0NBQ0QsQ0FBQztBQUVGLFNBQWdCLHdCQUF3QixDQUFDLFFBQWU7SUFDdkQsSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUNkLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN2QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLE9BQU87cUJBQ2QsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7b0JBQ2pCLElBQUksT0FBTzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsVUFBVSxHQUFHLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3BGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFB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