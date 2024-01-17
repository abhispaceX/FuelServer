"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcComponentUpdateMany = exports.srvcComponentUpdate = exports.srvcComponentReadMany = exports.srvcComponentReadFirstorThrow = exports.srvcComponentReadFirst = exports.srvcComponentReadManyById = exports.srvcComponentReadById = exports.srvcComponentRead = exports.srvcComponentDeleteMany = exports.srvcComponentDelete = exports.srvcComponentCreateMany = exports.srvcComponentCreate = exports.srvcComponentCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//component will have accurate data of
// Device: false
// Transactions: true
//removed transactions
let include = {
    Device: true, //{cud}
    Transactions: true, //{}
};
function srvcComponentCacheByObject(components) {
    if (components) {
        components.map((e) => {
            if (e?.id) {
                prisma_1.mongo.component
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((component) => {
                    if (component)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: components }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcComponentCacheByObject = srvcComponentCacheByObject;
/**
 * Creates an component and an associated account in a database.
 *
 * @param {mongoPrisma.ComponentCreateArgs} query - An object containing component and account data.
 * @returns {Promise<srvcComponentCreateType>} - A Promise that resolves to the created component.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcComponentCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let component = await client.component.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: component.id, data: component }]);
        (0, index_1.srvcDeviceCacheByObject)([component.Device]);
    }
    return component;
}
exports.srvcComponentCreate = srvcComponentCreate;
/**
 * Creates an component and an associated account in a database.
 *
 * @param {mongoPrisma.ComponentCreateManyArgs} query - An object containing component and account data.
 * @returns {Promise<srvcComponentCreateManyType>} - A Promise that resolves to the created component.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcComponentCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.component.createMany(query);
    let deviceIds = [];
    if (query.data instanceof Array) {
        query.data.forEach((e) => {
            if (e.deviceId)
                deviceIds.push(e.deviceId);
        });
    }
    else {
        deviceIds.push(query.data.deviceId);
    }
    deviceIds = [...new Set(deviceIds)];
    let components = await client.component.findMany({
        where: {
            deviceId: { in: deviceIds },
        },
        include: include,
    });
    if (!mongoTx) {
        components.map((component) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: component.id, data: component }]);
            (0, index_1.srvcDeviceCacheByObject)([component.Device]);
        });
    }
    return components;
}
exports.srvcComponentCreateMany = srvcComponentCreateMany;
/**
 * Deletes an component, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ComponentDeleteArgs} query - An object containing information related to the component to be deleted.
 * @returns {Promise<srvcComponentDeleteType>} - A Promise that resolves to the deleted component if successful.
 * @throws {Error} - If the component or associated entities are not found or the operation is not valid.
 */
async function srvcComponentDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let component = await client.component.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: component.id }]);
        (0, index_1.srvcDeviceCacheByObject)([component.Device]);
    }
    return component;
}
exports.srvcComponentDelete = srvcComponentDelete;
/**
 * Deletes an component, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ComponentDeleteManyArgs} query - An object containing information related to the component to be deleted.
 * @returns {Promise<srvcComponentDeleteManyType>} - A Promise that resolves to the deleted component if successful.
 * @throws {Error} - If the component or associated entities are not found or the operation is not valid.
 */
async function srvcComponentDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let components = await client.component.findMany({
        where: query.where,
        include: include,
    });
    await client.component.deleteMany(query);
    if (!mongoTx) {
        components.map((component) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: component.id }]);
            (0, index_1.srvcDeviceCacheByObject)([component.Device]);
        });
    }
    return components;
}
exports.srvcComponentDeleteMany = srvcComponentDeleteMany;
/**
 * Finds and retrieves an component from a database based on specified criteria.
 *
 * @param {mongoPrisma.ComponentFindUniqueArgs} query - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcComponentRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.component.findUnique(query);
}
exports.srvcComponentRead = srvcComponentRead;
/**
 * Finds and retrieves an component from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadByIdType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcComponentReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let component = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        component.Device = await (0, index_1.srvcDeviceReadById)(component.deviceId);
        if (!component[0]) {
            component = await client.component.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (component) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: component }]);
            }
            return component;
        }
        else {
            return component[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcComponentReadById = srvcComponentReadById;
/**
 * Finds and retrieves components from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadManyByIdType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcComponentReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let components = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let component = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!component[0]) {
                    component = await client.component.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (component) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: component }]);
                    }
                    if (component) {
                        component.Device = await (0, index_1.srvcDeviceReadById)(component.deviceId);
                    }
                    components.push(component);
                }
                else {
                    components.push(component[0]);
                }
            }
            else {
                components.push(null);
            }
        }));
        return components;
    }
    else {
        return [null];
    }
}
exports.srvcComponentReadManyById = srvcComponentReadManyById;
/**
 * Finds and retrieves first component from a database based on specified criteria.
 *
 * @param {mongoPrisma.ComponentFindFirstArgs} query - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadFirstorThrowType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcComponentReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.component.findFirst(query);
}
exports.srvcComponentReadFirst = srvcComponentReadFirst;
/**
 * Finds and retrieves first component from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ComponentFindFirstOrThrowArgs} query - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadFirstorThrowType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcComponentReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.component.findFirstOrThrow(query);
}
exports.srvcComponentReadFirstorThrow = srvcComponentReadFirstorThrow;
/**
 * Finds and retrieves components from a database based on specified criteria.
 *
 * @param {mongoPrisma.ComponentFindManyArgs} query - An object containing search criteria and options for component retrieval.
 * @returns {Promise<srvcComponentReadManyType>} - A Promise that resolves to an array of components that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcComponentReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.component.findMany(query);
}
exports.srvcComponentReadMany = srvcComponentReadMany;
/**
 * Updates a component in a database based on the provided data.
 *
 * @param {mongoPrisma.ComponentUpdateArgs} query - An object containing information for updating the component.
 * @returns {Promise<srvcComponentUpdateType>} - A Promise that resolves to the updated component if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcComponentUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let component = await client.component.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: component.id, data: component }]);
        (0, index_1.srvcDeviceCacheByObject)([component.Device]);
    }
    return component;
}
exports.srvcComponentUpdate = srvcComponentUpdate;
/**
 * Updates components in a database based on the provided data.
 *
 * @param {mongoPrisma.ComponentUpdateManyArgs} query - An object containing information for updating the component.
 * @returns {Promise<srvcComponentUpdateManyType>} - A Promise that resolves to the updated component if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcComponentUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.component.updateMany(query);
    let components = await client.component.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        components.map((component) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: component.id, data: component }]);
            (0, index_1.srvcDeviceCacheByObject)([component.Device]);
        });
    }
    return components;
}
exports.srvcComponentUpdateMany = srvcComponentUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb21wb25lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FBOEY7QUFHOUYsa0RBQXNEO0FBQ3RELHNDQUFrQztBQWVsQyxzQ0FBc0M7QUFDdEMsZ0JBQWdCO0FBQ2hCLHFCQUFxQjtBQUVyQixzQkFBc0I7QUFDdEIsSUFBSSxPQUFPLEdBQUc7SUFDYixNQUFNLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDckIsWUFBWSxFQUFFLElBQUksRUFBRSxJQUFJO0NBQ3hCLENBQUM7QUFFRixTQUFnQiwwQkFBMEIsQ0FBQyxVQUFtQztJQUM3RSxJQUFJLFVBQVUsRUFBRSxDQUFDO1FBQ2hCLFVBQVUsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUF3QixFQUFFLEVBQUU7WUFDM0MsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLFNBQVM7cUJBQ2IsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUU7b0JBQ25CLElBQUksU0FBUzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsVUFBVSxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDdEUsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztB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