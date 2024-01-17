"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcNotificationUpdateMany = exports.srvcNotificationUpdate = exports.srvcNotificationReadMany = exports.srvcNotificationReadFirstorThrow = exports.srvcNotificationReadFirst = exports.srvcNotificationReadManyById = exports.srvcNotificationReadById = exports.srvcNotificationRead = exports.srvcNotificationDeleteMany = exports.srvcNotificationDelete = exports.srvcNotificationCreateMany = exports.srvcNotificationCreate = exports.srvcNotificationCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//notification will have accurate data of
// Action: false
// Reciepts: 
let include = {
    Action: true, //{}
    Reciepts: true, //{}
};
function srvcNotificationCacheByObject(notifications) {
    if (notifications) {
        notifications.map((e) => {
            if (e?.id) {
                prisma_1.mongo.notification.findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include
                }).then(notification => {
                    if (notification)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: notification }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: notification.id, data: notification }]);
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
        include: include
    });
    for (let notification of notifications) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: notification.id, data: notification }]);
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: notification.id }]);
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
        include: include
    });
    await client.notification.deleteMany(query);
    for (let notification of notifications) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: notification.id }]);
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
        let notification = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!notification[0]) {
            notification = await client.notification.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (notification) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: notification }]);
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
                let notification = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!notification[0]) {
                    notification = await client.notification.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (notification) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: notification }]);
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
        return null;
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: notification.id, data: notification }]);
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
        include: include
    });
    for (let notification of notifications) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: notification.id, data: notification }]);
    }
    return notifications;
}
exports.srvcNotificationUpdateMany = srvcNotificationUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1ub3RpZmljYXRpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLW5vdGlmaWNhdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQWtDO0FBS2xDLHlDQUF5QztBQUN6QyxnQkFBZ0I7QUFDaEIsYUFBYTtBQUViLElBQUksT0FBTyxHQUFHO0lBQ1YsTUFBTSxFQUFFLElBQUksRUFBQyxJQUFJO0lBQ2pCLFFBQVEsRUFBRSxJQUFJLEVBQUMsSUFBSTtDQUN0QixDQUFBO0FBRUQsU0FBZ0IsNkJBQTZCLENBQUMsYUFBa0I7SUFDL0QsSUFBRyxhQUFhLEVBQUUsQ0FBQztRQUNsQixhQUFhLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDNUIsSUFBRyxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1YsY0FBSyxDQUFDLFlBQVksQ0FBQyxVQUFVLENBQUM7b0JBQzdCLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUMsQ0FBQyxJQUFJLENBQUMsWUFBWSxDQUFDLEVBQUU7b0JBQ3RCLElBQUcsWUFBWTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsWUFBWSxFQUFDLENBQUMsQ0FBQyxDQUFBOzt3QkFDdkUsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFBO1lBQ0gsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFoQkQsc0VBZ0JDO0FBRUQ7Ozs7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