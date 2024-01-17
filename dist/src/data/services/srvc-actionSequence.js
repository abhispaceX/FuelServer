"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActionSequenceUpdateMany = exports.srvcActionSequenceUpdate = exports.srvcActionSequenceReadMany = exports.srvcActionSequenceReadFirstorThrow = exports.srvcActionSequenceReadFirst = exports.srvcActionSequenceReadManyById = exports.srvcActionSequenceReadById = exports.srvcActionSequenceRead = exports.srvcActionSequenceDeleteMany = exports.srvcActionSequenceDelete = exports.srvcActionSequenceCreateMany = exports.srvcActionSequenceCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    AutomationLog: true,
    Events: true,
    Scene: true,
    Schedule: true,
    Trigger: true,
};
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: actionSequence.id, data: actionSequence }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: actionSequence.id, data: actionSequence }]);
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
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: actionSequence.id }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: actionSequence.id }]);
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
        let actionSequence = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!actionSequence[0]) {
            actionSequence = await client.actionSequence.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (actionSequence) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: actionSequence }]);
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
                let actionSequence = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!actionSequence[0]) {
                    actionSequence = await client.actionSequence.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (actionSequence) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: actionSequence }]);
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
    (0, mw_cache_1.handleCacheData)("Write", [{ key: actionSequence.id, data: actionSequence }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: actionSequence.id, data: actionSequence }]);
    }
    return actionSequences;
}
exports.srvcActionSequenceUpdateMany = srvcActionSequenceUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpb25TZXF1ZW5jZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWN0aW9uU2VxdWVuY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQUdyQyxJQUFJLE9BQU8sR0FBRztJQUNiLGFBQWEsRUFBRSxJQUFJO0lBQ25CLE1BQU0sRUFBRSxJQUFJO0lBQ1osS0FBSyxFQUFFLElBQUk7SUFDWCxRQUFRLEVBQUUsSUFBSTtJQUNkLE9BQU8sRUFBRSxJQUFJO0NBQ2IsQ0FBQztBQUVGOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx3QkFBd0IsQ0FBQyxLQUE4QyxFQUFFLFVBQXNDO0lBQ3BJLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksY0FBYyxHQUFHLE1BQU0sTUFBTSxDQUFDLGNBQWMsQ0FBQyxNQUFNLENBQUM7UUFDdkQsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxjQUFjLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxjQUFjLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDN0UsT0FBTyxjQUFjLENBQUM7QUFDdkIsQ0FBQztBQVJELDREQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDRCQUE0QixDQUFDLEtBQWtELEVBQUUsVUFBc0M7SUFDNUksSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsY0FBYyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FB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