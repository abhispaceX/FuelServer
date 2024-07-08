"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcLocationUpdateMany = exports.srvcLocationUpdate = exports.srvcLocationReadMany = exports.srvcLocationReadFirstorThrow = exports.srvcLocationReadFirst = exports.srvcLocationReadManyById = exports.srvcLocationReadById = exports.srvcLocationRead = exports.srvcLocationDeleteMany = exports.srvcLocationDelete = exports.srvcLocationCreateMany = exports.srvcLocationCreate = exports.srvcLocationCacheByObject = exports.locationInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.locationInclude = {
    select: {
        id: true
    }
};
// location will have accurate data of
// Address: true
let include = {
    Address: index_1.addressInclude, //{cud}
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1sb2NhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL3NlcnZpY2VzL3NydmMtbG9jYXRpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQStHO0FBQy9HLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFPeEIsUUFBQSxlQUFlLEdBQUc7SUFDOUIsTUFBTSxFQUFFO1FBQ1AsRUFBRSxFQUFFLElBQUk7S0FDUjtDQUNELENBQUM7QUFlRixzQ0FBc0M7QUFDdEMsZ0JBQWdCO0FBRWhCLElBQUksT0FBTyxHQUFHO0lBQ2IsT0FBTyxFQUFFLHNCQUFjLEVBQUUsT0FBTztDQUNoQyxDQUFDO0FBRUYsU0FBZ0IseUJBQXlCLENBQUMsU0FBZ0I7SUFDekQsSUFBSSxTQUFTLEVBQUUsQ0FBQztRQUNmLFNBQVMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN4QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLFFBQVE7cUJBQ2YsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsUUFBUSxFQUFFLEVBQUU7b0JBQ2xCLElBQUksUUFBUTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxHQUFHLFFBQVEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3hGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxXQUFXLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDL0QsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFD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