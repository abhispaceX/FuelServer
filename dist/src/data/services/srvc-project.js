"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcProjectUpdateMany = exports.srvcProjectUpdate = exports.srvcProjectReadMany = exports.srvcProjectReadFirstorThrow = exports.srvcProjectReadFirst = exports.srvcProjectReadManyById = exports.srvcProjectReadById = exports.srvcProjectRead = exports.srvcProjectDeleteMany = exports.srvcProjectDelete = exports.srvcProjectCreateMany = exports.srvcProjectCreate = exports.srvcProjectCacheByObject = exports.projectInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const srvc_cluster_1 = require("./srvc-cluster");
exports.projectInclude = {
    select: {
        id: true,
        name: true,
        pricingPolicyId: true,
        clusterId: true,
    },
};
// project will have accurate data of
// Address: true,
// Documents:
// Spaces: true
// SpaceTypes: true
// Cluster: false
// ProjectType: false
// ServiceReports:
// Tickets:
// PricingPolicy:
let include = {
    Address: index_1.addressInclude, //{cud}
    Documents: index_1.documentInclude,
    Spaces: index_1.spaceInclude, //none
    SpaceTypes: true, //none
    Cluster: srvc_cluster_1.clusterInclude, //{cud}
    ProjectType: true, //{cud}
    ServiceReports: index_1.serviceReportInclude,
    Tickets: index_1.ticketInclude,
    PricingPolicy: true,
};
function srvcProjectCacheByObject(projects) {
    if (projects) {
        projects.map((e) => {
            if (e?.id) {
                prisma_1.postgres.project
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((project) => {
                    if (project)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "project_" + project.id, data: project }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "project_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcProjectCacheByObject = srvcProjectCacheByObject;
/**
 * Creates an project and an associated account in a database.
 *
 * @param {postgresPrisma.ProjectCreateArgs} query - An object containing project and account data.
 * @returns {Promise<srvcProjectCreateType>} - A Promise that resolves to the created project.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcProjectCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let project = await client.project.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "project_" + project.id, data: project }]);
        (0, index_1.srvcAddressCacheByObject)([project.Address]);
        (0, index_1.srvcClusterCacheByObject)([project.Cluster]);
        (0, index_1.srvcProjectTypeCacheByObject)([project.ProjectType]);
    }
    return project;
}
exports.srvcProjectCreate = srvcProjectCreate;
/**
 * Creates an project and an associated account in a database.
 *
 * @param {postgresPrisma.ProjectCreateManyArgs} query - An object containing project and account data.
 * @returns {Promise<srvcProjectCreateManyType>} - A Promise that resolves to the created project.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcProjectCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.project.createMany(query);
    let where = query.data;
    let projects = await client.project.findMany({
        where: where,
        include: include,
    });
    if (!postgresTx) {
        projects.map((project) => {
            if (!postgresTx) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "project_" + project.id, data: project }]);
                (0, index_1.srvcAddressCacheByObject)([project.Address]);
                (0, index_1.srvcClusterCacheByObject)([project.Cluster]);
                (0, index_1.srvcProjectTypeCacheByObject)([project.ProjectType]);
            }
        });
    }
    return projects;
}
exports.srvcProjectCreateMany = srvcProjectCreateMany;
/**
 * Deletes an project, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ProjectDeleteArgs} query - An object containing information related to the project to be deleted.
 * @returns {Promise<srvcProjectDeleteType>} - A Promise that resolves to the deleted project if successful.
 * @throws {Error} - If the project or associated entities are not found or the operation is not valid.
 */
async function srvcProjectDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let project = await client.project.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "project_" + project.id }]);
            (0, index_1.srvcAddressCacheByObject)([project.Address]);
            (0, index_1.srvcClusterCacheByObject)([project.Cluster]);
            (0, index_1.srvcProjectTypeCacheByObject)([project.ProjectType]);
        }
    }
    return project;
}
exports.srvcProjectDelete = srvcProjectDelete;
/**
 * Deletes an project, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ProjectDeleteManyArgs} query - An object containing information related to the project to be deleted.
 * @returns {Promise<srvcProjectDeleteManyType>} - A Promise that resolves to the deleted project if successful.
 * @throws {Error} - If the project or associated entities are not found or the operation is not valid.
 */
async function srvcProjectDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let projects = await client.project.findMany({
        where: query.where,
        include: include,
    });
    await client.project.deleteMany(query);
    if (!postgresTx) {
        projects.map((project) => {
            if (!postgresTx) {
                (0, mw_cache_1.handleCacheData)("Delete", [{ key: "project_" + project.id }]);
                (0, index_1.srvcAddressCacheByObject)([project.Address]);
                (0, index_1.srvcClusterCacheByObject)([project.Cluster]);
                (0, index_1.srvcProjectTypeCacheByObject)([project.ProjectType]);
            }
        });
    }
    return projects;
}
exports.srvcProjectDeleteMany = srvcProjectDeleteMany;
/**
 * Finds and retrieves an project from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectFindUniqueArgs} query - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.project.findUnique(query);
}
exports.srvcProjectRead = srvcProjectRead;
/**
 * Finds and retrieves an project from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadByIdType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let project = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "project_" + id }]);
        if (!project[0]) {
            project = await client.project.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (project) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "project_" + id, data: project }]);
            }
            return project;
        }
        else {
            if (project[0]?.Cluster?.id) {
                project[0].Cluster = await (0, index_1.srvcClusterReadById)(project[0]?.Cluster?.id);
                delete project[0]?.Cluster?.Accounts;
                delete project[0]?.Cluster?.Projects;
                delete project[0]?.Cluster?.Vendors;
                delete project[0]?.Cluster?.Roles;
                delete project[0]?.Cluster?.ProjectTypes;
            }
            if (project[0]?.ProjectType?.id) {
                project[0].ProjectType = await (0, index_1.srvcProjectTypeReadById)(project[0]?.ProjectType?.id);
                delete project[0]?.ProjectType?.Cluster;
                delete project[0]?.ProjectType?.Projects;
            }
            if (project[0]?.PricingPolicy?.id) {
                project[0].PricingPolicy = await (0, index_1.srvcPricingPolicyReadById)(project[0]?.PricingPolicy?.id);
                delete project[0]?.PricingPolicy?.Projects;
            }
            return project[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcProjectReadById = srvcProjectReadById;
/**
 * Finds and retrieves projects from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadManyByIdType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let projects = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let project = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "project_" + id }]);
                if (!project[0]) {
                    project = await client.project.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (project) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "project_" + id, data: project }]);
                    }
                    projects.push(project);
                }
                else {
                    if (project[0]?.Cluster?.id) {
                        project[0].Cluster = await (0, index_1.srvcClusterReadById)(project[0]?.Cluster?.id);
                        delete project[0]?.Cluster?.Accounts;
                        delete project[0]?.Cluster?.Projects;
                        delete project[0]?.Cluster?.Vendors;
                        delete project[0]?.Cluster?.Roles;
                        delete project[0]?.Cluster?.ProjectTypes;
                    }
                    if (project[0]?.ProjectType?.id) {
                        project[0].ProjectType = await (0, index_1.srvcProjectTypeReadById)(project[0]?.ProjectType?.id);
                        delete project[0]?.ProjectType?.Cluster;
                        delete project[0]?.ProjectType?.Projects;
                    }
                    if (project[0]?.PricingPolicy?.id) {
                        project[0].PricingPolicy = await (0, index_1.srvcPricingPolicyReadById)(project[0]?.PricingPolicy?.id);
                        delete project[0]?.PricingPolicy?.Projects;
                    }
                    projects.push(project[0]);
                }
            }
            else {
                projects.push(null);
            }
        }));
        return projects;
    }
    else {
        return [null];
    }
}
exports.srvcProjectReadManyById = srvcProjectReadManyById;
/**
 * Finds and retrieves first project from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectFindFirstArgs} query - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadFirstType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.project.findFirst(query);
}
exports.srvcProjectReadFirst = srvcProjectReadFirst;
/**
 * Finds and retrieves first project from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ProjectFindFirstOrThrowArgs} query - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadFirstorThrowType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.project.findFirstOrThrow(query);
}
exports.srvcProjectReadFirstorThrow = srvcProjectReadFirstorThrow;
/**
 * Finds and retrieves projects from a database based on specified criteria.
 *
 * @param {postgresPrisma.ProjectFindManyArgs} query - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadManyType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.project.findMany(query);
}
exports.srvcProjectReadMany = srvcProjectReadMany;
/**
 * Updates a project in a database based on the provided data.
 *
 * @param {postgresPrisma.ProjectUpdateArgs} query - An object containing information for updating the project.
 * @returns {Promise<Object>} - A Promise that resolves to the updated project if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcProjectUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let project = await client.project.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "project_" + project.id, data: project }]);
        (0, index_1.srvcAddressCacheByObject)([project.Address]);
        (0, index_1.srvcClusterCacheByObject)([project.Cluster]);
        (0, index_1.srvcProjectTypeCacheByObject)([project.ProjectType]);
    }
    return project;
}
exports.srvcProjectUpdate = srvcProjectUpdate;
/**
 * Updates projects in a database based on the provided data.
 *
 * @param {postgresPrisma.ProjectUpdateManyArgs} query - An object containing information for updating the project.
 * @returns {Promise<srvcProjectUpdateManyType>} - A Promise that resolves to the updated project if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcProjectUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.project.updateMany(query);
    let projects = await client.project.findMany({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        projects.map((project) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "project_" + project.id, data: project }]);
            (0, index_1.srvcAddressCacheByObject)([project.Address]);
            (0, index_1.srvcClusterCacheByObject)([project.Cluster]);
            (0, index_1.srvcProjectTypeCacheByObject)([project.ProjectType]);
        });
    }
    return projects;
}
exports.srvcProjectUpdateMany = srvcProjectUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcm9qZWN0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1wcm9qZWN0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUVBLG1DQW1CaUI7QUFDakIsa0RBQXNEO0FBQ3RELHNDQUFxQztBQUNyQyxpREFBZ0Q7QUFTbkMsUUFBQSxjQUFjLEdBQUc7SUFDN0IsTUFBTSxFQUFFO1FBQ1AsRUFBRSxFQUFFLElBQUk7UUFDUixJQUFJLEVBQUUsSUFBSTtRQUNWLGVBQWUsRUFBRSxJQUFJO1FBQ3JCLFNBQVMsRUFBRSxJQUFJO0tBQ2Y7Q0FDRCxDQUFDO0FBbURGLHFDQUFxQztBQUNyQyxpQkFBaUI7QUFDakIsYUFBYTtBQUNiLGVBQWU7QUFDZixtQkFBbUI7QUFDbkIsaUJBQWlCO0FBQ2pCLHFCQUFxQjtBQUNyQixrQkFBa0I7QUFDbEIsV0FBVztBQUNYLGlCQUFpQjtBQUVqQixJQUFJLE9BQU8sR0FBRztJQUNiLE9BQU8sRUFBRSxzQkFBYyxFQUFFLE9BQU87SUFDaEMsU0FBUyxFQUFFLHVCQUFlO0lBQzFCLE1BQU0sRUFBRSxvQkFBWSxFQUFFLE1BQU07SUFDNUIsVUFBVSxFQUFFLElBQUksRUFBRSxNQUFNO0lBQ3hCLE9BQU8sRUFBRSw2QkFBYyxFQUFFLE9BQU87SUFDaEMsV0FBVyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQzFCLGNBQWMsRUFBRSw0QkFBb0I7SUFDcEMsT0FBTyxFQUFFLHFCQUFhO0lBQ3RCLGFBQWEsRUFBRSxJQUFJO0NBQ25CLENBQUM7QUFFRixTQUFnQix3QkFBd0IsQ0FBQyxRQUFlO0lBQ3ZELElBQUksUUFBUSxFQUFFLENBQUM7UUFDZCxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDdkIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxPQUFPO3FCQUNkLFVBQVUsQ0FBQztvQkFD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