"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActionUpdateMany = exports.srvcActionUpdate = exports.srvcActionReadMany = exports.srvcActionReadFirstorThrow = exports.srvcActionReadFirst = exports.srvcActionReadManyById = exports.srvcActionReadById = exports.srvcActionRead = exports.srvcActionDeleteMany = exports.srvcActionDelete = exports.srvcActionCreateMany = exports.srvcActionCreate = exports.srvcActionCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//action will have accurate data of
// Notifications:
let include = {
    Notifications: true, //{d}
};
function srvcActionCacheByObject(actions) {
    if (actions) {
        actions.map((e) => {
            if (e?.id) {
                prisma_1.mongo.action
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((action) => {
                    if (action)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: action }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcActionCacheByObject = srvcActionCacheByObject;
/**
 * Creates an action and an associated account in a database.
 *
 * @param {mongoPrisma.ActionCreateArgs} query - An object containing action and account data.
 * @returns {Promise<srvcActionCreateType>} - A Promise that resolves to the created action.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActionCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let action = await client.action.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: action.id, data: action }]);
    }
    return action;
}
exports.srvcActionCreate = srvcActionCreate;
/**
 * Creates an action and an associated account in a database.
 *
 * @param {mongoPrisma.ActionCreateManyArgs} query - An object containing action and account data.
 * @returns {Promise<srvcActionCreateManyType>} - A Promise that resolves to the created action.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActionCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.action.createMany(query);
    let where = query.data;
    let actions = await client.action.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        actions.map((action) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: action.id, data: action }]);
        });
    }
    return actions;
}
exports.srvcActionCreateMany = srvcActionCreateMany;
/**
 * Deletes an action, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionDeleteArgs} query - An object containing information related to the action to be deleted.
 * @returns {Promise<srvcActionDeleteType>} - A Promise that resolves to the deleted action if successful.
 * @throws {Error} - If the action or associated entities are not found or the operation is not valid.
 */
async function srvcActionDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let action = await client.action.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: action.id }]);
        (0, index_1.srvcNotificationCacheByObject)(action.Notifications);
    }
    return action;
}
exports.srvcActionDelete = srvcActionDelete;
/**
 * Deletes an action, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionDeleteManyArgs} query - An object containing information related to the action to be deleted.
 * @returns {Promise<srvcActionDeleteManyType>} - A Promise that resolves to the deleted action if successful.
 * @throws {Error} - If the action or associated entities are not found or the operation is not valid.
 */
async function srvcActionDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let actions = await client.action.findMany({
        where: query.where,
        include: include,
    });
    await client.action.deleteMany(query);
    if (!mongoTx) {
        actions.map((action) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: action.id }]);
            (0, index_1.srvcNotificationCacheByObject)(action.Notifications);
        });
    }
    return actions;
}
exports.srvcActionDeleteMany = srvcActionDeleteMany;
/**
 * Finds and retrieves an action from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionFindUniqueArgs} query - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.action.findUnique(query);
}
exports.srvcActionRead = srvcActionRead;
/**
 * Finds and retrieves an action from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadByIdType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let action = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!action[0]) {
            action = await client.action.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (action) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: action }]);
            }
            return action;
        }
        else {
            return action[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcActionReadById = srvcActionReadById;
/**
 * Finds and retrieves actions from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadManyByIdType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let actions = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let action = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!action[0]) {
                    action = await client.action.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (action) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: action }]);
                    }
                    actions.push(action);
                }
                else {
                    actions.push(action[0]);
                }
            }
            else {
                actions.push(null);
            }
        }));
        return actions;
    }
    else {
        return [null];
    }
}
exports.srvcActionReadManyById = srvcActionReadManyById;
/**
 * Finds and retrieves first action from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionFindFirstArgs} query - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadFirstType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.action.findFirst(query);
}
exports.srvcActionReadFirst = srvcActionReadFirst;
/**
 * Finds and retrieves first action from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ActionFindFirstOrThrowArgs} query - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadFirstorThrowType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.action.findFirstOrThrow(query);
}
exports.srvcActionReadFirstorThrow = srvcActionReadFirstorThrow;
/**
 * Finds and retrieves actions from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionFindManyArgs} query - An object containing search criteria and options for action retrieval.
 * @returns {Promise<srvcActionReadManyType>} - A Promise that resolves to an array of actions that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.action.findMany(query);
}
exports.srvcActionReadMany = srvcActionReadMany;
/**
 * Updates a action in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionUpdateArgs} query - An object containing information for updating the action.
 * @returns {Promise<srvcActionUpdateType>} - A Promise that resolves to the updated action if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActionUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let action = await client.action.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: action.id, data: action }]);
    }
    return action;
}
exports.srvcActionUpdate = srvcActionUpdate;
/**
 * Updates actions in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionUpdateManyArgs} query - An object containing information for updating the action.
 * @returns {Promise<srvcActionUpdateManyType>} - A Promise that resolves to the updated action if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActionUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.action.updateMany(query);
    let actions = await client.action.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        actions.map((action) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: action.id, data: action }]);
        });
    }
    return actions;
}
exports.srvcActionUpdateMany = srvcActionUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFjdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FBZ0Y7QUFFaEYsa0RBQXNEO0FBQ3RELHNDQUFrQztBQWVsQyxtQ0FBbUM7QUFDbkMsaUJBQWlCO0FBRWpCLElBQUksT0FBTyxHQUFHO0lBQ2IsYUFBYSxFQUFFLElBQUksRUFBRSxLQUFLO0NBQzFCLENBQUM7QUFFRixTQUFnQix1QkFBdUIsQ0FBQyxPQUE2QjtJQUNwRSxJQUFJLE9BQU8sRUFBRSxDQUFDO1FBQ2IsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXFCLEVBQUUsRUFBRTtZQUNyQyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxjQUFLLENBQUMsTUFBTTtxQkFDVixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxNQUFNLEVBQUUsRUFBRTtvQkFDaEIsSUFBSSxNQUFNO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUMvRCxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDakQsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCwwREFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZ0JBQWdCLENBQUMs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