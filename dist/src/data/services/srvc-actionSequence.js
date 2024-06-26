"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActionSequenceUpdateMany = exports.srvcActionSequenceUpdate = exports.srvcActionSequenceReadMany = exports.srvcActionSequenceReadFirstorThrow = exports.srvcActionSequenceReadFirst = exports.srvcActionSequenceReadManyById = exports.srvcActionSequenceReadById = exports.srvcActionSequenceRead = exports.srvcActionSequenceDeleteMany = exports.srvcActionSequenceDelete = exports.srvcActionSequenceCreateMany = exports.srvcActionSequenceCreate = exports.srvcActionSequenceCacheByObject = exports.actionSequenceInclude = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.actionSequenceInclude = {
    select: {
        id: true,
        ActionId: true,
    },
};
let include = {
    AutomationLog: true,
    Events: true,
    Scene: true,
    Schedule: true,
    Trigger: true,
};
function srvcActionSequenceCacheByObject(actionSequences) {
    if (actionSequences) {
        actionSequences.map((e) => {
            if (e?.id) {
                prisma_1.postgres.actionSequence
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((actionSequence) => {
                    if (actionSequence)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionSequence_" + e.id, data: actionSequence }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "actionSequence_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcActionSequenceCacheByObject = srvcActionSequenceCacheByObject;
/**
 * Creates an actionSequence and an associated account in a database.
 *
 * @param {postgresPrisma.ActionSequenceCreateArgs} query - An object containing actionSequence and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created actionSequence.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActionSequenceCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let actionSequence = await client.actionSequence.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionSequence_" + actionSequence.id, data: actionSequence }]);
    return actionSequence;
}
exports.srvcActionSequenceCreate = srvcActionSequenceCreate;
/**
 * Creates an actionSequence and an associated account in a database.
 *
 * @param {postgresPrisma.ActionSequenceCreateManyArgs} query - An object containing actionSequence and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created actionSequence.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActionSequenceCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.actionSequence.createMany(query);
    let where = query.data;
    let actionSequences = await client.actionSequence.findMany({
        where: where,
        include: include,
    });
    for (let actionSequence of actionSequences) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionSequence_" + actionSequence.id, data: actionSequence }]);
    }
    return actionSequences;
}
exports.srvcActionSequenceCreateMany = srvcActionSequenceCreateMany;
/**
 * Deletes an actionSequence, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ActionSequenceDeleteArgs} query - An object containing information related to the actionSequence to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted actionSequence if successful.
 * @throws {Error} - If the actionSequence or associated entities are not found or the operation is not valid.
 */
async function srvcActionSequenceDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let actionSequence = await client.actionSequence.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "actionSequence_" + actionSequence.id }]);
    return actionSequence;
}
exports.srvcActionSequenceDelete = srvcActionSequenceDelete;
/**
 * Deletes an actionSequence, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ActionSequenceDeleteManyArgs} query - An object containing information related to the actionSequence to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted actionSequence if successful.
 * @throws {Error} - If the actionSequence or associated entities are not found or the operation is not valid.
 */
async function srvcActionSequenceDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let actionSequences = await client.actionSequence.findMany({
        where: query.where,
        include: include,
    });
    await client.actionSequence.deleteMany(query);
    for (let actionSequence of actionSequences) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "actionSequence_" + actionSequence.id }]);
    }
    return actionSequences;
}
exports.srvcActionSequenceDeleteMany = srvcActionSequenceDeleteMany;
/**
 * Finds and retrieves an actionSequence from a database based on specified criteria.
 *
 * @param {postgresPrisma.ActionSequenceFindUniqueArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.actionSequence.findUnique(query);
}
exports.srvcActionSequenceRead = srvcActionSequenceRead;
/**
 * Finds and retrieves an actionSequence from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let actionSequence = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "actionSequence_" + id }]);
        if (!actionSequence[0]) {
            actionSequence = await client.actionSequence.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (actionSequence) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionSequence_" + id, data: actionSequence }]);
            }
            return actionSequence;
        }
        else {
            return actionSequence[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcActionSequenceReadById = srvcActionSequenceReadById;
/**
 * Finds and retrieves actionSequences from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceReadManyById(ids, postgresTx) {
    if (ids) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let actionSequences = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let actionSequence = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "actionSequence_" + id }]);
                if (!actionSequence[0]) {
                    actionSequence = await client.actionSequence.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (actionSequence) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionSequence_" + id, data: actionSequence }]);
                    }
                    actionSequences.push(actionSequence);
                }
                else {
                    actionSequences.push(actionSequence[0]);
                }
            }
            else {
                actionSequences.push(null);
            }
        }));
        return actionSequences;
    }
    else {
        return [null];
    }
}
exports.srvcActionSequenceReadManyById = srvcActionSequenceReadManyById;
/**
 * Finds and retrieves first actionSequence from a database based on specified criteria.
 *
 * @param {postgresPrisma.ActionSequenceFindFirstArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.actionSequence.findFirst(query);
}
exports.srvcActionSequenceReadFirst = srvcActionSequenceReadFirst;
/**
 * Finds and retrieves first actionSequence from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ActionSequenceFindFirstOrThrowArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.actionSequence.findFirstOrThrow(query);
}
exports.srvcActionSequenceReadFirstorThrow = srvcActionSequenceReadFirstorThrow;
/**
 * Finds and retrieves actionSequences from a database based on specified criteria.
 *
 * @param {postgresPrisma.ActionSequenceFindManyArgs} query - An object containing search criteria and options for actionSequence retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of actionSequences that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionSequenceReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.actionSequence.findMany(query);
}
exports.srvcActionSequenceReadMany = srvcActionSequenceReadMany;
/**
 * Updates a actionSequence in a database based on the provided data.
 *
 * @param {postgresPrisma.ActionSequenceUpdateArgs} query - An object containing information for updating the actionSequence.
 * @returns {Promise<Object>} - A Promise that resolves to the updated actionSequence if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActionSequenceUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let actionSequence = await client.actionSequence.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionSequence_" + actionSequence.id, data: actionSequence }]);
    return actionSequence;
}
exports.srvcActionSequenceUpdate = srvcActionSequenceUpdate;
/**
 * Updates actionSequences in a database based on the provided data.
 *
 * @param {postgresPrisma.ActionSequenceUpdateManyArgs} query - An object containing information for updating the actionSequence.
 * @returns {Promise<Object>} - A Promise that resolves to the updated actionSequence if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActionSequenceUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.actionSequence.updateMany(query);
    let actionSequences = await client.actionSequence.findMany({
        where: query.where,
        include: include,
    });
    for (let actionSequence of actionSequences) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionSequence_" + actionSequence.id, data: actionSequence }]);
    }
    return actionSequences;
}
exports.srvcActionSequenceUpdateMany = srvcActionSequenceUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpb25TZXF1ZW5jZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWN0aW9uU2VxdWVuY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQVF4QixRQUFBLHFCQUFxQixHQUFHO0lBQ3BDLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IsUUFBUSxFQUFFLElBQUk7S0FDZDtDQUNELENBQUM7QUFpQ0YsSUFBSSxPQUFPLEdBQUc7SUFDYixhQUFhLEVBQUUsSUFBSTtJQUNuQixNQUFNLEVBQUUsSUFBSTtJQUNaLEtBQUssRUFBRSxJQUFJO0lBQ1gsUUFBUSxFQUFFLElBQUk7SUFDZCxPQUFPLEVBQUUsSUFBSTtDQUNiLENBQUM7QUFFRixTQUFnQiwrQkFBK0IsQ0FBQyxlQUFzQjtJQUNyRSxJQUFJLGVBQWUsRUFBRSxDQUFDO1FBQ3JCLGVBQWUsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUM5QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLGNBQWM7cUJBQ3JCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGNBQWMsRUFBRSxFQUFFO29CQUN4QixJQUFJLGNBQWM7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGlCQUFpQixHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGNBQWMsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ25HLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxpQkFBaUIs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