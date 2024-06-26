"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcComponentUpdateMany = exports.srvcComponentUpdate = exports.srvcComponentReadMany = exports.srvcComponentReadFirstorThrow = exports.srvcComponentReadFirst = exports.srvcComponentReadManyById = exports.srvcComponentReadById = exports.srvcComponentRead = exports.srvcComponentDeleteMany = exports.srvcComponentDelete = exports.srvcComponentCreateMany = exports.srvcComponentCreate = exports.srvcComponentCacheByObject = exports.componentInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.componentInclude = {
    select: {
        id: true,
        componentNumber: true,
        deviceId: true,
    },
};
//component will have accurate data of
// Device: false
// Transactions: true
//removed transactions
let include = {
    Device: index_1.deviceInclude, //{cud}
    Transactions: {
        select: {
            id: true,
        },
    }, //{}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "component_" + e.id, data: components }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "component_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "component_" + component.id, data: component }]);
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
    deviceIds = Array.from(new Set(deviceIds));
    let components = await client.component.findMany({
        where: {
            deviceId: { in: deviceIds },
        },
        include: include,
    });
    if (!mongoTx) {
        components.map((component) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "component_" + component.id, data: component }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "component_" + component.id }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "component_" + component.id }]);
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
        let component = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "component_" + id }]);
        component.Device = await (0, index_1.srvcDeviceReadById)(component.deviceId);
        if (!component[0]) {
            component = await client.component.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (component) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "component_" + id, data: component }]);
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
                let component = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "component_" + id }]);
                if (!component[0]) {
                    component = await client.component.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (component) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "component_" + id, data: component }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "component_" + component.id, data: component }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "component_" + component.id, data: component }]);
            (0, index_1.srvcDeviceCacheByObject)([component.Device]);
        });
    }
    return components;
}
exports.srvcComponentUpdateMany = srvcComponentUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb21wb25lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxtQ0FBNkg7QUFFN0gsa0RBQXNEO0FBQ3RELHNDQUFrQztBQVFyQixRQUFBLGdCQUFnQixHQUFHO0lBQy9CLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IsZUFBZSxFQUFFLElBQUk7UUFDckIsUUFBUSxFQUFFLElBQUk7S0FDZDtDQUNELENBQUM7QUFlRixzQ0FBc0M7QUFDdEMsZ0JBQWdCO0FBQ2hCLHFCQUFxQjtBQUVyQixzQkFBc0I7QUFDdEIsSUFBSSxPQUFPLEdBQUc7SUFDYixNQUFNLEVBQUUscUJBQWEsRUFBRSxPQUFPO0lBQzlCLFlBQVksRUFBRTtRQUNiLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1NBQ1I7S0FDRCxFQUFFLElBQUk7Q0FDUCxDQUFDO0FBRUYsU0FBZ0IsMEJBQTBCLENBQUMsVUFBaUI7SUFDM0QsSUFBSSxVQUFVLEVBQUUsQ0FBQztRQUNoQixVQUFVLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDekIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLFNBQVM7cUJBQ2IsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUU7b0JBQ25CLElBQUksU0FBUzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsWUFBWSxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFVBQVUsRUFBRSxDQUFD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