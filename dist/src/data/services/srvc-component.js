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
    Device: true,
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let component = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    component.Device = await (0, index_1.srvcDeviceReadById)(component.deviceId);
    if (!component[0]) {
        component = client.component.findUnique({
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
    return component[0];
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let components = [];
    await Promise.all(ids.map(async (id) => {
        let component = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        component.Device = await (0, index_1.srvcDeviceReadById)(component.deviceId);
        if (!component[0]) {
            component = client.component.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (component) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: component }]);
            }
            components.push(component);
        }
        else {
            components.push(component[0]);
        }
    }));
    return components;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb21wb25lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FBOEY7QUFHOUYsa0RBQXNEO0FBQ3RELHNDQUFrQztBQWVsQyxzQ0FBc0M7QUFDdEMsZ0JBQWdCO0FBQ2hCLHFCQUFxQjtBQUVyQixzQkFBc0I7QUFDdEIsSUFBSSxPQUFPLEdBQUc7SUFDYixNQUFNLEVBQUUsSUFBSTtJQUNaLFlBQVksRUFBRSxJQUFJLEVBQUUsSUFBSTtDQUN4QixDQUFDO0FBRUYsU0FBZ0IsMEJBQTBCLENBQUMsVUFBbUM7SUFDN0UsSUFBSSxVQUFVLEVBQUU7UUFDZixVQUFVLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBd0IsRUFBRSxFQUFFO1lBQzNDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRTtnQkFDVixjQUFLLENBQUMsU0FBUztxQkFDYixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxTQUFTLEVBQUUsRUFBRTtvQkFDbkIsSUFBSSxTQUFTO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxVQUFVLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUN0RSxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDakQsQ0FBQyxDQUFDLENBQUM7YUFDSjtRQUNGLENBQUMsQ0FBQyxDQUFDO0tBQ0g7QUFDRixDQUFDO0FBbEJELGdFQWtCQztBQUVEOzs7Ozs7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