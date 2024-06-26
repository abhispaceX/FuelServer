"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcNotificationUpdateMany = exports.srvcNotificationUpdate = exports.srvcNotificationReadMany = exports.srvcNotificationReadFirstorThrow = exports.srvcNotificationReadFirst = exports.srvcNotificationReadManyById = exports.srvcNotificationReadById = exports.srvcNotificationRead = exports.srvcNotificationDeleteMany = exports.srvcNotificationDelete = exports.srvcNotificationCreateMany = exports.srvcNotificationCreate = exports.srvcNotificationCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//notification will have accurate data of
// Action: false
// Reciepts:
let include = {
    Action: {
        select: {
            id: true,
        },
    }, //{}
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1ub3RpZmljYXRpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLW5vdGlmaWNhdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFBc0Q7QUFDdEQsc0NBQWtDO0FBc0JsQyx5Q0FBeUM7QUFDekMsZ0JBQWdCO0FBQ2hCLFlBQVk7QUFFWixJQUFJLE9BQU8sR0FBRztJQUNiLE1BQU0sRUFBRTtRQUNQLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1NBQ1I7S0FDRCxFQUFFLElBQUk7SUFDUCxRQUFRLEVBQUUsSUFBSSxFQUFFLElBQUk7Q0FDcEIsQ0FBQztBQUVGLFNBQWdCLDZCQUE2QixDQUFDLGFBQWtCO0lBQy9ELElBQUksYUFBYSxFQUFFLENBQUM7UUFDbkIsYUFBYSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzVCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxZQUFZO3FCQUNoQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxZQUFZLEVBQUUsRUFBRTtvQkFDdEIsSUFBSSxZQUFZO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxlQUFlLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDN0YsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGVBQWUsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNuRSxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFDO0FBbEJELHNFQWtCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxzQkFBc0IsQ0FDM0MsS0FBeUMsRUFDekMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFlBQVksR0FBRyxNQUFNLE1BQU0sQ0FBQyxZQUFZLENBQUMsTUFBTSxDQUFDO1FBQ25ELElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZUFBZSxHQUFHLFlBQVksQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQztJQUMzRixPQUFPLFlBQVksQ0FBQztBQUNyQixDQUFDO0FBWEQsd0RBV0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsMEJBQTBCLENBQy9DLEtBQTZDLEVBQzdDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsTUFBTSxNQUFNLENBQUMsWUFBWSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUM1QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFDO0lBQzVCLElBQUksYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLFlBQVksQ0FBQyxRQUFRLENBQUM7UUFDdEQsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFLLElBQUksWUFBWSxJQUFJLGFBQWEsRUFBRSxDQUFDO1FBQ3hDLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxlQUFlLEdBQUcsWUFBWSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQzVGLENBQUM7SUFDRCxPQUFPLGFBQWEsQ0FBQztBQUN0QixDQUFDO0FBZkQsZ0VBZUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsc0JBQXNCLENBQzNDLEtBQXlDLEVBQ3pDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsSUFBSSxZQUFZLEdBQUcsTUFBTSxNQUFNLENBQUMsWUFBWSxDQUFDLE1BQU0sQ0FBQztRQUNuRCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGVBQWUsR0FBRyxZQUFZLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ3hFLE9BQU8sWUFBWSxDQUFDO0FBQ3JCLENBQUM7QUFYRCx3REFXQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwwQkFBMEIsQ0FDL0MsS0FBNkMsRUFDN0MsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLGFBQWEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxZQUFZLENBQUMsUUFBUSxDQUFDO1FBQ3RELEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxNQUFNLE1BQU0sQ0FBQyxZQUFZLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQzVDLEtBQUssSUFBSSxZQUFZLElBQUksYUFBYSxFQUFFLENBQUM7UUFDeEMsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGVBQWUsR0FBRyxZQUFZLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQ3pFLENBQUM7SUFDRCxPQUFPLGFBQWEsQ0FBQztBQUN0QixDQUFDO0FBZEQsZ0VBY0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsb0JBQW9CLENBQ3pDLEtBQTZDLEVBQzdDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxZQUFZLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ3BELENBQUM7QUFORCxvREFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx3QkFBd0IsQ0FBQyxFQUFVLEVBQUUsT0FBZ0M7SUFDMUYsSUFBSSxFQUFFLEVBQUUsQ0FBQztRQUNSLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7UUFDdkMsSUFBSSxZQUFZLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZUFBZSxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUV2RixJQUFJLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDdEIsWUFBWSxHQUFHLE1BQU0sTUFBTSxDQUFDLFlBQVksQ0FBQyxVQUFVLENBQUM7Z0JBQ25ELEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsRUFBRTtpQkFDTjtnQkFDRCxPQUFPLEVBQUUsT0FBTzthQUNoQixDQUFDLENBQUM7WUFFSCxJQUFJLFlBQVksRUFBRSxDQUFDO2dCQUNsQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZUFBZSxHQUFHLEVBQUUsRUFBRSxJQUFJLEVBQUUsWUFBWSxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQy9FLENBQUM7WUFFRCxPQUFPLFlBQVksQ0FBQztRQUNyQixDQUFDO1FBRUQsT0FBTyxZQUFZLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFDeEIsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLElBQUksQ0FBQztJQUNiLENBQUM7QUFDRixDQUFDO0FBeEJELDREQXdCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSw0QkFBNEIsQ0FBQyxHQUFhLEVBQUUsT0FBZ0M7SUFDakcsSUFBSSxHQUFHLElBQUksR0FBRyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUMzQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO1FBQ3ZDLElBQUksYUFBYSxHQUFRLEVBQUUsQ0FBQztRQUM1QixNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQ2hCLEdBQUcsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO1lBQ3BCLElBQUksRUFBRSxFQUFFLENBQUM7Z0JBQ1IsSUFBSSxZQUFZLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZUFBZSxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDdkYsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUN0QixZQUFZLEdBQUcsTUFBTSxNQUFNLENBQUMsWUFBWSxDQUFDLFVBQVUsQ0FBQzt3QkFDbkQsS0FBSyxFQUFFOzRCQUNOLEVBQUUsRUFBRSxFQUFFO3lCQUNOO3dCQUNELE9BQU8sRUFBRSxPQUFPO3FCQUNoQixDQUFDLENBQUM7b0JBQ0gsSUFBSSxZQUFZLEVBQUUsQ0FBQzt3QkFDbEIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGVBQWUsR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQztvQkFDL0UsQ0FBQztvQkFDRCxhQUFhLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDO2dCQUNsQyxDQUFDO3FCQUFNLENBQUM7b0JBQ1AsYUFBYSxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDckMsQ0FBQztZQUNGLENBQUM7aUJBQU0sQ0FBQztnQkFDUCxhQUFhLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQzFCLENBQUM7UUFDRixDQUFDLENBQUMsQ0FDRixDQUFDO1FBQ0YsT0FBTyxhQUFhLENBQUM7SUFDdEIsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDZixDQUFDO0FBQ0YsQ0FBQztBQS9CRCxvRUErQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUseUJBQXlCLENBQzlDLEtBQTRDLEVBQzVDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxZQUFZLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ25ELENBQUM7QUFORCw4REFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxnQ0FBZ0MsQ0FDckQsS0FBbUQsRUFDbkQsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxPQUFPLE1BQU0sTUFBTSxDQUFDLFlBQVksQ0FBQyxnQkFBZ0IsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUMxRCxDQUFDO0FBTkQsNEVBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsd0JBQXdCLENBQzdDLEtBQTJDLEVBQzNDLE9BQWdDO0lBRWhDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxjQUFLLENBQUM7SUFDdkMsT0FBTyxNQUFNLE1BQU0sQ0FBQyxZQUFZLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ2xELENBQUM7QUFORCw0REFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxzQkFBc0IsQ0FDM0MsS0FBeUMsRUFDekMsT0FBZ0M7SUFFaEMsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGNBQUssQ0FBQztJQUN2QyxJQUFJLFlBQVksR0FBRyxNQUFNLE1BQU0sQ0FBQyxZQUFZLENBQUMsTUFBTSxDQUFDO1FBQ25ELEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGVBQWUsR0FBRyxZQUFZLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxZQUFZLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDM0YsT0FBTyxZQUFZLENBQUM7QUFDckIsQ0FBQztBQVpELHdEQVlDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDBCQUEwQixDQUMvQyxLQUE2QyxFQUM3QyxPQUFnQztJQUVoQyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsY0FBSyxDQUFDO0lBQ3ZDLE1BQU0sTUFBTSxDQUFDLFlBQVksQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDNUMsSUFBSSxhQUFhLEdBQUcsTUFBTSxNQUFNLENBQUMsWUFBWSxDQUFDLFFBQVEsQ0FBQztRQUN0RCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLFlBQVksSUFBSSxhQUFhLEVBQUUsQ0FBQztRQUN4QyxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsZUFBZSxHQUFHLFlBQVksQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFlBQVksRUFBRSxDQUFDLENBQUMsQ0FBQztJQUM1RixDQUFDO0lBQ0QsT0FBTyxhQUFhLENBQUM7QUFDdEIsQ0FBQztBQWRELGdFQWNDIn0=