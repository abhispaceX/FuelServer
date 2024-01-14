"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcLocationUpdateMany = exports.srvcLocationUpdate = exports.srvcLocationReadMany = exports.srvcLocationReadFirstorThrow = exports.srvcLocationReadFirst = exports.srvcLocationReadManyById = exports.srvcLocationReadById = exports.srvcLocationRead = exports.srvcLocationDeleteMany = exports.srvcLocationDelete = exports.srvcLocationCreateMany = exports.srvcLocationCreate = exports.srvcLocationCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// location will have accurate data of
// Address: true
let include = {
    Address: true, //{cud}
};
function srvcLocationCacheByObject(locations) {
    if (locations) {
        locations.map((e) => {
            if (e?.id) {
                prisma_1.postgres.location
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((location) => {
                    if (location)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: location.id, data: location }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcLocationCacheByObject = srvcLocationCacheByObject;
/**
 * Creates an location and an associated account in a database.
 *
 * @param {postgresPrisma.LocationCreateArgs} query - An object containing location and account data.
 * @returns {Promise<srvcLocationCreateType>} - A Promise that resolves to the created location.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcLocationCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let location = await client.location.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: location.id, data: location }]);
        (0, index_1.srvcAddressCacheByObject)([location.Address]);
    }
    return location;
}
exports.srvcLocationCreate = srvcLocationCreate;
/**
 * Creates an location and an associated account in a database.
 *
 * @param {postgresPrisma.LocationCreateManyArgs} query - An object containing location and account data.
 * @returns {Promise<srvcLocationCreateManyType>} - A Promise that resolves to the created location.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcLocationCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.location.createMany(query);
    let where = query.data;
    let locations = await client.location.findMany({
        where: where,
        include: include
    });
    for (let location of locations) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: location.id, data: location }]);
            (0, index_1.srvcAddressCacheByObject)([location.Address]);
        }
    }
    return locations;
}
exports.srvcLocationCreateMany = srvcLocationCreateMany;
/**
 * Deletes an location, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.LocationDeleteArgs} query - An object containing information related to the location to be deleted.
 * @returns {Promise<srvcLocationDeleteType>} - A Promise that resolves to the deleted location if successful.
 * @throws {Error} - If the location or associated entities are not found or the operation is not valid.
 */
async function srvcLocationDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let location = await client.location.delete({
        where: query.where,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: location.id }]);
        (0, index_1.srvcAddressCacheByObject)([location.Address]);
    }
    return location;
}
exports.srvcLocationDelete = srvcLocationDelete;
/**
 * Deletes an location, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.LocationDeleteManyArgs} query - An object containing information related to the location to be deleted.
 * @returns {Promise<srvcLocationDeleteManyType>} - A Promise that resolves to the deleted location if successful.
 * @throws {Error} - If the location or associated entities are not found or the operation is not valid.
 */
async function srvcLocationDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let locations = await client.location.findMany({
        where: query.where,
        include: include
    });
    await client.location.deleteMany(query);
    for (let location of locations) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: location.id }]);
            (0, index_1.srvcAddressCacheByObject)([location.Address]);
        }
    }
    return locations;
}
exports.srvcLocationDeleteMany = srvcLocationDeleteMany;
/**
 * Finds and retrieves an location from a database based on specified criteria.
 *
 * @param {postgresPrisma.LocationFindUniqueArgs} query - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcLocationRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.location.findUnique(query);
}
exports.srvcLocationRead = srvcLocationRead;
/**
 * Finds and retrieves an location from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadByIdType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcLocationReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let location = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!location[0]) {
        location = await client.location.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (location) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: location }]);
        }
        return location;
    }
    return location[0];
}
exports.srvcLocationReadById = srvcLocationReadById;
/**
 * Finds and retrieves locations from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadManyByIdType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcLocationReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let locations = [];
    await Promise.all(ids.map(async (id) => {
        let location = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!location[0]) {
            location = await client.location.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (location) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: location }]);
            }
            locations.push(location);
        }
        else {
            locations.push(location[0]);
        }
    }));
    return locations;
}
exports.srvcLocationReadManyById = srvcLocationReadManyById;
/**
 * Finds and retrieves first location from a database based on specified criteria.
 *
 * @param {postgresPrisma.LocationFindFirstArgs} query - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadFirstType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcLocationReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.location.findFirst(query);
}
exports.srvcLocationReadFirst = srvcLocationReadFirst;
/**
 * Finds and retrieves first location from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.LocationFindFirstOrThrowArgs} query - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadFirstorThrowType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcLocationReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.location.findFirstOrThrow(query);
}
exports.srvcLocationReadFirstorThrow = srvcLocationReadFirstorThrow;
/**
 * Finds and retrieves locations from a database based on specified criteria.
 *
 * @param {postgresPrisma.LocationFindManyArgs} query - An object containing search criteria and options for location retrieval.
 * @returns {Promise<srvcLocationReadManyType>} - A Promise that resolves to an array of locations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcLocationReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.location.findMany(query);
}
exports.srvcLocationReadMany = srvcLocationReadMany;
/**
 * Updates a location in a database based on the provided data.
 *
 * @param {postgresPrisma.LocationUpdateArgs} query - An object containing information for updating the location.
 * @returns {Promise<srvcLocationUpdateType>} - A Promise that resolves to the updated location if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcLocationUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let location = await client.location.update({
        where: query.where,
        data: query.data,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: location.id, data: location }]);
        (0, index_1.srvcAddressCacheByObject)([location.Address]);
    }
    return location;
}
exports.srvcLocationUpdate = srvcLocationUpdate;
/**
 * Updates locations in a database based on the provided data.
 *
 * @param {postgresPrisma.LocationUpdateManyArgs} query - An object containing information for updating the location.
 * @returns {Promise<srvcLocationUpdateManyType>} - A Promise that resolves to the updated location if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcLocationUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.location.updateMany(query);
    let locations = await client.location.findMany({
        where: query.where,
        include: include
    });
    for (let location of locations) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: location.id, data: location }]);
            (0, index_1.srvcAddressCacheByObject)([location.Address]);
        }
    }
    return locations;
}
exports.srvcLocationUpdateMany = srvcLocationUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1sb2NhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtbG9jYXRpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQThFO0FBQzlFLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFvQnJDLHNDQUFzQztBQUN0QyxnQkFBZ0I7QUFFaEIsSUFBSSxPQUFPLEdBQUc7SUFDVixPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU87Q0FDekIsQ0FBQTtBQUVELFNBQWdCLHlCQUF5QixDQUFDLFNBQWlDO0lBQzFFLElBQUksU0FBUyxFQUFFO1FBQ2QsU0FBUyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXVCLEVBQUUsRUFBRTtZQUN6QyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUU7Z0JBQ1YsaUJBQVEsQ0FBQyxRQUFRO3FCQUNmLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFFBQVEsRUFBRSxFQUFFO29CQUNsQixJQUFJLFFBQVE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFFBQVEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzFFLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQzthQUNKO1FBQ0YsQ0FBQyxDQUFDLENBQUM7S0FDSDtBQUNGLENBQUM7QUFsQkQsOERBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUFFLEtBQXdDLEVBQUUsVUFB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