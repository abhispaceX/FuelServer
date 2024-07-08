"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcNotificationUpdateMany = exports.srvcNotificationUpdate = exports.srvcNotificationReadMany = exports.srvcNotificationReadFirstorThrow = exports.srvcNotificationReadFirst = exports.srvcNotificationReadManyById = exports.srvcNotificationReadById = exports.srvcNotificationRead = exports.srvcNotificationDeleteMany = exports.srvcNotificationDelete = exports.srvcNotificationCreateMany = exports.srvcNotificationCreate = exports.srvcNotificationCacheByObject = exports.notificationInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.notificationInclude = {
    select: {
        id: true,
        message: true,
        receipientId: true,
    },
};
//notification will have accurate data of
// Action: false
// Reciepts:
let include = {
    Action: index_1.actionInclude, //{}
    Reciepts: true, //{}
};
function srvcNotificationCacheByObject(notifications) {
    if (notifications) {
        notifications.map((e) => {
            if (e?.id) {
                prisma_1.mongo.notification
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((notification) => {
                    if (notification)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "notification_" + e.id, data: notification }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "notification_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcNotificationCacheByObject = srvcNotificationCacheByObject;
/**
 * Creates an notification and an associated account in a database.
 *
 * @param {mongoPrisma.NotificationCreateArgs} query - An object containing notification and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created notification.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcNotificationCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let notification = await client.notification.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "notification_" + notification.id, data: notification }]);
    return notification;
}
exports.srvcNotificationCreate = srvcNotificationCreate;
/**
 * Creates an notification and an associated account in a database.
 *
 * @param {mongoPrisma.NotificationCreateManyArgs} query - An object containing notification and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created notification.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcNotificationCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.notification.createMany(query);
    let where = query.data;
    let notifications = await client.notification.findMany({
        where: where,
        include: include,
    });
    for (let notification of notifications) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "notification_" + notification.id, data: notification }]);
    }
    return notifications;
}
exports.srvcNotificationCreateMany = srvcNotificationCreateMany;
/**
 * Deletes an notification, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.NotificationDeleteArgs} query - An object containing information related to the notification to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted notification if successful.
 * @throws {Error} - If the notification or associated entities are not found or the operation is not valid.
 */
async function srvcNotificationDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let notification = await client.notification.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "notification_" + notification.id }]);
    return notification;
}
exports.srvcNotificationDelete = srvcNotificationDelete;
/**
 * Deletes an notification, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.NotificationDeleteManyArgs} query - An object containing information related to the notification to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted notification if successful.
 * @throws {Error} - If the notification or associated entities are not found or the operation is not valid.
 */
async function srvcNotificationDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let notifications = await client.notification.findMany({
        where: query.where,
        include: include,
    });
    await client.notification.deleteMany(query);
    for (let notification of notifications) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "notification_" + notification.id }]);
    }
    return notifications;
}
exports.srvcNotificationDeleteMany = srvcNotificationDeleteMany;
/**
 * Finds and retrieves an notification from a database based on specified criteria.
 *
 * @param {mongoPrisma.NotificationFindUniqueArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNotificationRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.notification.findUnique(query);
}
exports.srvcNotificationRead = srvcNotificationRead;
/**
 * Finds and retrieves an notification from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNotificationReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let notification = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "notification_" + id }]);
        if (!notification[0]) {
            notification = await client.notification.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (notification) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "notification_" + id, data: notification }]);
            }
            return notification;
        }
        return notification[0];
    }
    else {
        return null;
    }
}
exports.srvcNotificationReadById = srvcNotificationReadById;
/**
 * Finds and retrieves notifications from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNotificationReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let notifications = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let notification = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "notification_" + id }]);
                if (!notification[0]) {
                    notification = await client.notification.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (notification) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "notification_" + id, data: notification }]);
                    }
                    notifications.push(notification);
                }
                else {
                    notifications.push(notification[0]);
                }
            }
            else {
                notifications.push(null);
            }
        }));
        return notifications;
    }
    else {
        return [null];
    }
}
exports.srvcNotificationReadManyById = srvcNotificationReadManyById;
/**
 * Finds and retrieves first notification from a database based on specified criteria.
 *
 * @param {mongoPrisma.NotificationFindFirstArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNotificationReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.notification.findFirst(query);
}
exports.srvcNotificationReadFirst = srvcNotificationReadFirst;
/**
 * Finds and retrieves first notification from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.NotificationFindFirstOrThrowArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNotificationReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.notification.findFirstOrThrow(query);
}
exports.srvcNotificationReadFirstorThrow = srvcNotificationReadFirstorThrow;
/**
 * Finds and retrieves notifications from a database based on specified criteria.
 *
 * @param {mongoPrisma.NotificationFindManyArgs} query - An object containing search criteria and options for notification retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of notifications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNotificationReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.notification.findMany(query);
}
exports.srvcNotificationReadMany = srvcNotificationReadMany;
/**
 * Updates a notification in a database based on the provided data.
 *
 * @param {mongoPrisma.NotificationUpdateArgs} query - An object containing information for updating the notification.
 * @returns {Promise<Object>} - A Promise that resolves to the updated notification if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcNotificationUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let notification = await client.notification.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "notification_" + notification.id, data: notification }]);
    return notification;
}
exports.srvcNotificationUpdate = srvcNotificationUpdate;
/**
 * Updates notifications in a database based on the provided data.
 *
 * @param {mongoPrisma.NotificationUpdateManyArgs} query - An object containing information for updating the notification.
 * @returns {Promise<Object>} - A Promise that resolves to the updated notification if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcNotificationUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.notification.updateMany(query);
    let notifications = await client.notification.findMany({
        where: query.where,
        include: include,
    });
    for (let notification of notifications) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "notification_" + notification.id, data: notification }]);
    }
    return notifications;
}
exports.srvcNotificationUpdateMany = srvcNotificationUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1ub3RpZmljYXRpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9zZXJ2aWNlcy9zcnZjLW5vdGlmaWNhdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBZ0Y7QUFDaEYsa0RBQXNEO0FBQ3RELHNDQUFrQztBQVNyQixRQUFBLG1CQUFtQixHQUFHO0lBQ2xDLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IsT0FBTyxFQUFFLElBQUk7UUFDYixZQUFZLEVBQUUsSUFBSTtLQUNsQjtDQUNELENBQUM7QUFlRix5Q0FBeUM7QUFDekMsZ0JBQWdCO0FBQ2hCLFlBQVk7QUFFWixJQUFJLE9BQU8sR0FBRztJQUNiLE1BQU0sRUFBRSxxQkFBYSxFQUFFLElBQUk7SUFDM0IsUUFBUSxFQUFFLElBQUksRUFBRSxJQUFJO0NBQ3BCLENBQUM7QUFFRixTQUFnQiw2QkFBNkIsQ0FBQyxhQUFrQjtJQUMvRCxJQUFJLGFBQWEsRUFBRSxDQUFDO1FBQ25CLGFBQWEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUM1QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxjQUFLLENBQUMsWUFBWTtxQkFDaEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsWUFBWSxFQUFFLEVBQUU7b0JBQ3RCLElBQUksWUFBWTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZUFBZSxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzdGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FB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