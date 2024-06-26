"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSpaceTypeUpdateMany = exports.srvcSpaceTypeUpdate = exports.srvcSpaceTypeReadMany = exports.srvcSpaceTypeReadFirstorThrow = exports.srvcSpaceTypeReadFirst = exports.srvcSpaceTypeReadManyById = exports.srvcSpaceTypeReadById = exports.srvcSpaceTypeRead = exports.srvcSpaceTypeDeleteMany = exports.srvcSpaceTypeDelete = exports.srvcSpaceTypeCreateMany = exports.srvcSpaceTypeCreate = exports.srvcSpaceTypeCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// spaceType will have accurate data of
// Spaces: true,
// Project: false,
let include = {
    Spaces: {
        select: {
            id: true,
            name: true,
            projectId: true,
        },
    }, //none
    Project: {
        select: {
            id: true,
            name: true,
            pricingPolicyId: true,
            organizationId: true,
        },
    }, //{cud}
};
function srvcSpaceTypeCacheByObject(spaceTypes) {
    if (spaceTypes) {
        spaceTypes.map((e) => {
            if (e?.id) {
                prisma_1.postgres.spaceType
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((spaceType) => {
                    if (spaceType)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "spaceType_" + spaceType.id, data: spaceType }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "spaceType_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcSpaceTypeCacheByObject = srvcSpaceTypeCacheByObject;
/**
 * Creates an spaceType and an associated account in a database.
 *
 * @param {postgresPrisma.SpaceTypeCreateArgs} query - An object containing spaceType and account data.
 * @returns {Promise<srvcSpaceTypeCreateType>} - A Promise that resolves to the created spaceType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSpaceTypeCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let spaceType = await client.spaceType.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "spaceType_" + spaceType.id, data: spaceType }]);
        (0, index_1.srvcProjectCacheByObject)([spaceType.Project]);
    }
    return spaceType;
}
exports.srvcSpaceTypeCreate = srvcSpaceTypeCreate;
/**
 * Creates an spaceType and an associated account in a database.
 *
 * @param {postgresPrisma.SpaceTypeCreateManyArgs} query - An object containing spaceType and account data.
 * @returns {Promise<srvcSpaceTypeCreateManyType>} - A Promise that resolves to the created spaceType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSpaceTypeCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.spaceType.createMany(query);
    let where = query.data;
    let spaceTypes = await client.spaceType.findMany({
        where: where,
        include: include,
    });
    for (let spaceType of spaceTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "spaceType_" + spaceType.id, data: spaceType }]);
            (0, index_1.srvcProjectCacheByObject)([spaceType.Project]);
        }
    }
    return spaceTypes;
}
exports.srvcSpaceTypeCreateMany = srvcSpaceTypeCreateMany;
/**
 * Deletes an spaceType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SpaceTypeDeleteArgs} query - An object containing information related to the spaceType to be deleted.
 * @returns {Promise<srvcSpaceTypeDeleteType>} - A Promise that resolves to the deleted spaceType if successful.
 * @throws {Error} - If the spaceType or associated entities are not found or the operation is not valid.
 */
async function srvcSpaceTypeDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let spaceType = await client.spaceType.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "spaceType_" + spaceType.id }]);
        (0, index_1.srvcProjectCacheByObject)([spaceType.Project]);
    }
    return spaceType;
}
exports.srvcSpaceTypeDelete = srvcSpaceTypeDelete;
/**
 * Deletes an spaceType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SpaceTypeDeleteManyArgs} query - An object containing information related to the spaceType to be deleted.
 * @returns {Promise<srvcSpaceTypeDeleteManyType>} - A Promise that resolves to the deleted spaceType if successful.
 * @throws {Error} - If the spaceType or associated entities are not found or the operation is not valid.
 */
async function srvcSpaceTypeDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let spaceTypes = await client.spaceType.findMany({
        where: query.where,
        include: include,
    });
    await client.spaceType.deleteMany(query);
    for (let spaceType of spaceTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "spaceType_" + spaceType.id }]);
            (0, index_1.srvcProjectCacheByObject)([spaceType.Project]);
        }
    }
    return spaceTypes;
}
exports.srvcSpaceTypeDeleteMany = srvcSpaceTypeDeleteMany;
/**
 * Finds and retrieves an spaceType from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceTypeFindUniqueArgs} query - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceTypeRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.spaceType.findUnique(query);
}
exports.srvcSpaceTypeRead = srvcSpaceTypeRead;
/**
 * Finds and retrieves an spaceType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadByIdType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceTypeReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let spaceType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "spaceType_" + id }]);
        if (!spaceType[0]) {
            spaceType = await client.spaceType.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (spaceType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "spaceType_" + id, data: spaceType }]);
            }
            else {
                if (spaceType?.Project?.id) {
                    spaceType.Project = await (0, index_1.srvcProjectReadById)(spaceType.Project.id);
                    delete spaceType.Project.Address;
                    delete spaceType.Project.Documents;
                    delete spaceType.Project.Spaces;
                    delete spaceType.Project.SpaceTypes;
                    delete spaceType.Project.Organization;
                    delete spaceType.Project.ProjectType;
                    delete spaceType.Project.ServiceReports;
                    delete spaceType.Project.Tickets;
                    delete spaceType.Project.PricingPolicy;
                }
                return spaceType;
            }
        }
        return spaceType[0];
    }
    else {
        return null;
    }
}
exports.srvcSpaceTypeReadById = srvcSpaceTypeReadById;
/**
 * Finds and retrieves spaceTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadManyByIdType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceTypeReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let spaceTypes = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let spaceType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "spaceType_" + id }]);
                if (!spaceType[0]) {
                    spaceType = await client.spaceType.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (spaceType) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "spaceType_" + id, data: spaceType }]);
                    }
                    spaceTypes.push(spaceType);
                }
                else {
                    if (spaceType[0]?.Project?.id) {
                        spaceType[0].Project = await (0, index_1.srvcProjectReadById)(spaceType[0]?.Project?.id);
                        delete spaceType[0].Project.Address;
                        delete spaceType[0].Project.Documents;
                        delete spaceType[0].Project.Spaces;
                        delete spaceType[0].Project.SpaceTypes;
                        delete spaceType[0].Project.Organization;
                        delete spaceType[0].Project.ProjectType;
                        delete spaceType[0].Project.ServiceReports;
                        delete spaceType[0].Project.Tickets;
                        delete spaceType[0].Project.PricingPolicy;
                    }
                    spaceTypes.push(spaceType[0]);
                }
            }
            else {
                spaceTypes.push(null);
            }
        }));
        return spaceTypes;
    }
    else {
        return [null];
    }
}
exports.srvcSpaceTypeReadManyById = srvcSpaceTypeReadManyById;
/**
 * Finds and retrieves first spaceType from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceTypeFindFirstArgs} query - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadFirstType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceTypeReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.spaceType.findFirst(query);
}
exports.srvcSpaceTypeReadFirst = srvcSpaceTypeReadFirst;
/**
 * Finds and retrieves first spaceType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SpaceTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadFirstorThrowType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceTypeReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.spaceType.findFirstOrThrow(query);
}
exports.srvcSpaceTypeReadFirstorThrow = srvcSpaceTypeReadFirstorThrow;
/**
 * Finds and retrieves spaceTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceTypeFindManyArgs} query - An object containing search criteria and options for spaceType retrieval.
 * @returns {Promise<srvcSpaceTypeReadManyType>} - A Promise that resolves to an array of spaceTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceTypeReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.spaceType.findMany(query);
}
exports.srvcSpaceTypeReadMany = srvcSpaceTypeReadMany;
/**
 * Updates a spaceType in a database based on the provided data.
 *
 * @param {postgresPrisma.SpaceTypeUpdateArgs} query - An object containing information for updating the spaceType.
 * @returns {Promise<srvcSpaceTypeUpdateType>} - A Promise that resolves to the updated spaceType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSpaceTypeUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let spaceType = await client.spaceType.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "spaceType_" + spaceType.id, data: spaceType }]);
        (0, index_1.srvcProjectCacheByObject)([spaceType.Project]);
    }
    return spaceType;
}
exports.srvcSpaceTypeUpdate = srvcSpaceTypeUpdate;
/**
 * Updates spaceTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.SpaceTypeUpdateManyArgs} query - An object containing information for updating the spaceType.
 * @returns {Promise<srvcSpaceTypeUpdateManyType>} - A Promise that resolves to the updated spaceType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSpaceTypeUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.spaceType.updateMany(query);
    let spaceTypes = await client.spaceType.findMany({
        where: query.where,
        include: include,
    });
    for (let spaceType of spaceTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "spaceType_" + spaceType.id, data: spaceType }]);
            (0, index_1.srvcProjectCacheByObject)([spaceType.Project]);
        }
    }
    return spaceTypes;
}
exports.srvcSpaceTypeUpdateMany = srvcSpaceTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zcGFjZVR5cGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXNwYWNlVHlwZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBbUk7QUFDbkksa0RBQXNEO0FBQ3RELHNDQUFxQztBQWdCckMsdUNBQXVDO0FBQ3ZDLGdCQUFnQjtBQUNoQixrQkFBa0I7QUFFbEIsSUFBSSxPQUFPLEdBQUc7SUFDYixNQUFNLEVBQUU7UUFDUCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsU0FBUyxFQUFFLElBQUk7U0FDZjtLQUNELEVBQUUsTUFBTTtJQUNULE9BQU8sRUFBRTtRQUNSLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixlQUFlLEVBQUUsSUFBSTtZQUNyQixjQUFjLEVBQUUsSUFBSTtTQUNwQjtLQUNELEVBQUUsT0FBTztDQUNWLENBQUM7QUFFRixTQUFnQiwwQkFBMEIsQ0FBQyxVQUFpQjtJQUMzRCxJQUFJLFVBQVUsRUFBRSxDQUFDO1FBQ2hCLFVBQVUsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN6QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLFNBQVM7cUJBQ2hCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFNBQVMsRUFBRSxFQUFFO29CQUNuQixJQUFJLFNBQVM7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFlBQVksR0FBRyxTQUFTLENBQUMsRUFBRSxFQUFFLElBQUksRUFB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