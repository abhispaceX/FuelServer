"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcProjectTypeUpdateMany = exports.srvcProjectTypeUpdate = exports.srvcProjectTypeReadMany = exports.srvcProjectTypeReadFirstorThrow = exports.srvcProjectTypeReadFirst = exports.srvcProjectTypeReadManyById = exports.srvcProjectTypeReadById = exports.srvcProjectTypeRead = exports.srvcProjectTypeDeleteMany = exports.srvcProjectTypeDelete = exports.srvcProjectTypeCreateMany = exports.srvcProjectTypeCreate = exports.srvcProjectTypeCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const srvc_cluster_1 = require("./srvc-cluster");
// project will have accurate data of
// Cluster: false
// Projects: true,
let include = {
    Cluster: srvc_cluster_1.clusterInclude, //{cud}
    Projects: index_1.projectInclude, //none
};
function srvcProjectTypeCacheByObject(projectTypes) {
    if (projectTypes) {
        projectTypes.map((e) => {
            if (e?.id) {
                prisma_1.postgres.projectType
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((projectType) => {
                    if (projectType)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "projectType_" + projectType.id, data: projectType }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "projectType_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcProjectTypeCacheByObject = srvcProjectTypeCacheByObject;
/**
 * Creates an projectType and an associated account in a database.
 *
 * @param {postgresPrisma.ProjectTypeCreateArgs} query - An object containing projectType and account data.
 * @returns {Promise<srvcProjectTypeCreateType>} - A Promise that resolves to the created projectType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcProjectTypeCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let projectType = await client.projectType.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "projectType_" + projectType.id, data: projectType }]);
        (0, index_1.srvcClusterCacheByObject)([projectType.Cluster]);
    }
    return projectType;
}
exports.srvcProjectTypeCreate = srvcProjectTypeCreate;
/**
 * Creates an projectType and an associated account in a database.
 *
 * @param {postgresPrisma.ProjectTypeCreateManyArgs} query - An object containing projectType and account data.
 * @returns {Promise<srvcProjectTypeCreateManyType>} - A Promise that resolves to the created projectType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcProjectTypeCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.projectType.createMany(query);
    let where = query.data;
    let projectTypes = await client.projectType.findMany({
        where: where,
        include: include,
    });
    for (let projectType of projectTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "projectType_" + projectType.id, data: projectType }]);
            (0, index_1.srvcClusterCacheByObject)([projectType.Cluster]);
        }
    }
    return projectTypes;
}
exports.srvcProjectTypeCreateMany = srvcProjectTypeCreateMany;
/**
 * Deletes an projectType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ProjectTypeDeleteArgs} query - An object containing information related to the projectType to be deleted.
 * @returns {Promise<srvcProjectTypeDeleteType>} - A Promise that resolves to the deleted projectType if successful.
 * @throws {Error} - If the projectType or associated entities are not found or the operation is not valid.
 */
async function srvcProjectTypeDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let projectType = await client.projectType.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "projectType_" + projectType.id }]);
        (0, index_1.srvcClusterCacheByObject)([projectType.Cluster]);
    }
    return projectType;
}
exports.srvcProjectTypeDelete = srvcProjectTypeDelete;
/**
 * Deletes an projectType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ProjectTypeDeleteManyArgs} query - An object containing information related to the projectType to be deleted.
 * @returns {Promise<srvcProjectTypeDeleteManyType>} - A Promise that resolves to the deleted projectType if successful.
 * @throws {Error} - If the projectType or associated entities are not found or the operation is not valid.
 */
async function srvcProjectTypeDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let projectTypes = await client.projectType.findMany({
        where: query.where,
        include: include,
    });
    await client.projectType.deleteMany(query);
    for (let projectType of projectTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "projectType_" + projectType.id }]);
            (0, index_1.srvcClusterCacheByObject)([projectType.Cluster]);
        }
    }
    return projectTypes;
}
exports.srvcProjectTypeDeleteMany = srvcProjectTypeDeleteMany;
/**
 * Finds and retrieves an projectType from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectTypeFindUniqueArgs} query - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectTypeRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.projectType.findUnique(query);
}
exports.srvcProjectTypeRead = srvcProjectTypeRead;
/**
 * Finds and retrieves an projectType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadByIdType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectTypeReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let projectType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "projectType_" + id }]);
        if (!projectType[0]) {
            projectType = await client.projectType.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (projectType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "projectType_" + id, data: projectType }]);
            }
            return projectType;
        }
        else {
            if (projectType[0]?.Cluster?.id) {
                projectType[0].Cluster = await (0, index_1.srvcClusterReadById)(projectType[0]?.Cluster?.id);
                delete projectType[0].Cluster.Accounts;
                delete projectType[0].Cluster.Projects;
                delete projectType[0].Cluster.Vendors;
                delete projectType[0].Cluster.Roles;
                delete projectType[0].Cluster.ProjectTypes;
            }
            return projectType[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcProjectTypeReadById = srvcProjectTypeReadById;
/**
 * Finds and retrieves projectTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadManyByIdType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectTypeReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let projectTypes = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let projectType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "projectType_" + id }]);
                if (!projectType[0]) {
                    projectType = await client.projectType.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (projectType) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "projectType_" + id, data: projectType }]);
                    }
                    projectTypes.push(projectType);
                }
                else {
                    if (projectType[0]?.Cluster?.id) {
                        projectType[0].Cluster = await (0, index_1.srvcClusterReadById)(projectType[0]?.Cluster?.id);
                        delete projectType[0].Cluster.Accounts;
                        delete projectType[0].Cluster.Projects;
                        delete projectType[0].Cluster.Vendors;
                        delete projectType[0].Cluster.Roles;
                        delete projectType[0].Cluster.ProjectTypes;
                    }
                    projectTypes.push(projectType[0]);
                }
            }
            else {
                projectTypes.push(null);
            }
        }));
        return projectTypes;
    }
    else {
        return [null];
    }
}
exports.srvcProjectTypeReadManyById = srvcProjectTypeReadManyById;
/**
 * Finds and retrieves first projectType from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectTypeFindFirstArgs} query - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadFirstType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectTypeReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.projectType.findFirst(query);
}
exports.srvcProjectTypeReadFirst = srvcProjectTypeReadFirst;
/**
 * Finds and retrieves first projectType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ProjectTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadFirstorThrowType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectTypeReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.projectType.findFirstOrThrow(query);
}
exports.srvcProjectTypeReadFirstorThrow = srvcProjectTypeReadFirstorThrow;
/**
 * Finds and retrieves projectTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectTypeFindManyArgs} query - An object containing search criteria and options for projectType retrieval.
 * @returns {Promise<srvcProjectTypeReadManyType>} - A Promise that resolves to an array of projectTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectTypeReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.projectType.findMany(query);
}
exports.srvcProjectTypeReadMany = srvcProjectTypeReadMany;
/**
 * Updates a projectType in a database based on the provided data.
 *
 * @param {postgresPrisma.ProjectTypeUpdateArgs} query - An object containing information for updating the projectType.
 * @returns {Promise<srvcProjectTypeDeleteType>} - A Promise that resolves to the updated projectType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcProjectTypeUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let projectType = await client.projectType.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "projectType_" + projectType.id, data: projectType }]);
        (0, index_1.srvcClusterCacheByObject)([projectType.Cluster]);
    }
    return projectType;
}
exports.srvcProjectTypeUpdate = srvcProjectTypeUpdate;
/**
 * Updates projectTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.ProjectTypeUpdateManyArgs} query - An object containing information for updating the projectType.
 * @returns {Promise<srvcProjectTypeDeleteManyType>} - A Promise that resolves to the updated projectType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcProjectTypeUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.projectType.updateMany(query);
    let projectTypes = await client.projectType.findMany({
        where: query.where,
        include: include,
    });
    for (let projectType of projectTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "projectType_" + projectType.id, data: projectType }]);
            (0, index_1.srvcClusterCacheByObject)([projectType.Cluster]);
        }
    }
    return projectTypes;
}
exports.srvcProjectTypeUpdateMany = srvcProjectTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcm9qZWN0VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL3NlcnZpY2VzL3NydmMtcHJvamVjdFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQXFKO0FBQ3JKLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFFckMsaURBQWdEO0FBZWhELHFDQUFxQztBQUNyQyxpQkFBaUI7QUFDakIsa0JBQWtCO0FBRWxCLElBQUksT0FBTyxHQUFHO0lBQ2IsT0FBTyxFQUFFLDZCQUFjLEVBQUUsT0FBTztJQUNoQyxRQUFRLEVBQUUsc0JBQWMsRUFBRSxNQUFNO0NBQ2hDLENBQUM7QUFFRixTQUFnQiw0QkFBNEIsQ0FBQyxZQUF1QztJQUNuRixJQUFJLFlBQVksRUFBRSxDQUFDO1FBQ2xCLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUEwQixFQUFFLEVBQUU7WUFDL0MsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxXQUFXO3FCQUNsQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxXQUFXLEVBQUUsRUFBRTtvQkFDckIsSUFBSSxXQUFXO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxjQUFjLEdBQUcsV0FBVyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDcEcsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNsRSxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFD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