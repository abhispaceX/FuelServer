"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcLocationUpdateMany = exports.srvcLocationUpdate = exports.srvcLocationReadMany = exports.srvcLocationReadFirstorThrow = exports.srvcLocationReadFirst = exports.srvcLocationReadManyById = exports.srvcLocationReadById = exports.srvcLocationRead = exports.srvcLocationDeleteMany = exports.srvcLocationDelete = exports.srvcLocationCreateMany = exports.srvcLocationCreate = exports.srvcLocationCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// location will have accurate data of
// Address: true
let include = {
    Address: {
        select: {
            id: true,
        },
    }, //{cud}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "location_" + location.id, data: location }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "location_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "location_" + location.id, data: location }]);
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
        include: include,
    });
    for (let location of locations) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "location_" + location.id, data: location }]);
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
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "location_" + location.id }]);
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
        include: include,
    });
    await client.location.deleteMany(query);
    for (let location of locations) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "location_" + location.id }]);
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let location = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "location_" + id }]);
        if (!location[0]) {
            location = await client.location.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (location) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "location_" + id, data: location }]);
            }
            return location;
        }
        else {
            return location[0];
        }
    }
    else {
        return null;
    }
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let locations = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let location = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "location_" + id }]);
                if (!location[0]) {
                    location = await client.location.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (location) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "location_" + id, data: location }]);
                    }
                    locations.push(location);
                }
                else {
                    locations.push(location[0]);
                }
            }
            else {
                locations.push(null);
            }
        }));
        return locations;
    }
    else {
        return [null];
    }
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
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "location_" + location.id, data: location }]);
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
        include: include,
    });
    for (let location of locations) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "location_" + location.id, data: location }]);
            (0, index_1.srvcAddressCacheByObject)([location.Address]);
        }
    }
    return locations;
}
exports.srvcLocationUpdateMany = srvcLocationUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1sb2NhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtbG9jYXRpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQStGO0FBQy9GLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFvQnJDLHNDQUFzQztBQUN0QyxnQkFBZ0I7QUFFaEIsSUFBSSxPQUFPLEdBQUc7SUFDYixPQUFPLEVBQUU7UUFDUixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtTQUNSO0tBQ0QsRUFBRSxPQUFPO0NBQ1YsQ0FBQztBQUVGLFNBQWdCLHlCQUF5QixDQUFDLFNBQWdCO0lBQ3pELElBQUksU0FBUyxFQUFFLENBQUM7UUFDZixTQUFTLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDeEIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxRQUFRO3FCQUNmLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFFBQVEsRUFBRSxFQUFFO29CQUNsQixJQUFJLFFBQVE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFdBQVcsR0FBRyxRQUFRLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUN4RixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQy9ELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztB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