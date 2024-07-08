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
    Spaces: index_1.spaceInclude, //none
    Project: index_1.projectInclude, //{cud}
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
                    delete spaceType.Project.Cluster;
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
                        delete spaceType[0].Project.Cluster;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zcGFjZVR5cGUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9zZXJ2aWNlcy9zcnZjLXNwYWNlVHlwZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBaUs7QUFDakssa0RBQXNEO0FBQ3RELHNDQUFxQztBQWdCckMsdUNBQXVDO0FBQ3ZDLGdCQUFnQjtBQUNoQixrQkFBa0I7QUFFbEIsSUFBSSxPQUFPLEdBQUc7SUFDYixNQUFNLEVBQUUsb0JBQVksRUFBRSxNQUFNO0lBQzVCLE9BQU8sRUFBRSxzQkFBYyxFQUFFLE9BQU87Q0FDaEMsQ0FBQztBQUVGLFNBQWdCLDBCQUEwQixDQUFDLFVBQWlCO0lBQzNELElBQUksVUFBVSxFQUFFLENBQUM7UUFDaEIsVUFBVSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ3pCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsU0FBUztxQkFDaEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsU0FBUyxFQUFFLEVBQUU7b0JBQ25CLElBQUksU0FBUzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsWUFBWSxHQUFHLFNBQVMsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzVGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxZQUFZLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDaEUsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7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