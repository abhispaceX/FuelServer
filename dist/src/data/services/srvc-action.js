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
    Transactions: true,
    Sessions: true,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFjdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FBZ0Y7QUFFaEYsa0RBQXNEO0FBQ3RELHNDQUFrQztBQWVsQyxtQ0FBbUM7QUFDbkMsaUJBQWlCO0FBRWpCLElBQUksT0FBTyxHQUFHO0lBQ2IsYUFBYSxFQUFFLElBQUksRUFBRSxLQUFLO0lBQzFCLFlBQVksRUFBRSxJQUFJO0lBQ2xCLFFBQVEsRUFBRSxJQUFJO0NBQ2QsQ0FBQztBQUVGLFNBQWdCLHVCQUF1QixDQUFDLE9BQTZCO0lBQ3BFLElBQUksT0FBTyxFQUFFLENBQUM7UUFDYixPQUFPLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBcUIsRUFBRSxFQUFFO1lBQ3JDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxNQUFNO3FCQUNWLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLE1BQU0sRUFBRSxFQUFFO29CQUNoQixJQUFJLE1BQU07d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQy9ELElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFDO0FBbEJELDBEQWtCQztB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