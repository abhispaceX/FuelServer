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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1sb2NhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtbG9jYXRpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQThFO0FBQzlFLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFvQnJDLHNDQUFzQztBQUN0QyxnQkFBZ0I7QUFFaEIsSUFBSSxPQUFPLEdBQUc7SUFDVixPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU87Q0FDekIsQ0FBQTtBQUVELFNBQWdCLHlCQUF5QixDQUFDLFNBQWlDO0lBQzFFLElBQUksU0FBUyxFQUFFLENBQUM7UUFDZixTQUFTLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBdUIsRUFBRSxFQUFFO1lBQ3pDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsUUFBUTtxQkFDZixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxRQUFRLEVBQUUsRUFBRTtvQkFDbEIsSUFBSSxRQUFRO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxRQUFRLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUMxRSxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDakQsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCw4REFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsa0JBQWtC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