"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcProjectUpdateMany = exports.srvcProjectUpdate = exports.srvcProjectReadMany = exports.srvcProjectReadFirstorThrow = exports.srvcProjectReadFirst = exports.srvcProjectReadManyById = exports.srvcProjectReadById = exports.srvcProjectRead = exports.srvcProjectDeleteMany = exports.srvcProjectDelete = exports.srvcProjectCreateMany = exports.srvcProjectCreate = exports.srvcProjectCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// project will have accurate data of
// Address: true,
// Documents:
// Spaces: true
// SpaceTypes: true
// Organization: false
// ProjectType: false
// ServiceReports:
// Tickets:
// PricingPolicy:
let include = {
    Address: {
        select: {
            id: true,
        },
    }, //{cud}
    Documents: {
        select: {
            id: true,
            name: true,
        },
    },
    Spaces: {
        select: {
            id: true,
            name: true,
            projectId: true,
        },
    }, //none
    SpaceTypes: true, //none
    Organization: {
        select: {
            id: true,
            name: true,
        },
    }, //{cud}
    ProjectType: true, //{cud}
    ServiceReports: {
        select: {
            id: true,
            projectId: true,
        },
    },
    Tickets: {
        select: {
            id: true,
            userId: true,
            DeviceId: true,
        },
    },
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
        (0, index_1.srvcOrganizationCacheByObject)([project.Organization]);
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
                (0, index_1.srvcOrganizationCacheByObject)([project.Organization]);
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
            (0, index_1.srvcOrganizationCacheByObject)([project.Organization]);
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
                (0, index_1.srvcOrganizationCacheByObject)([project.Organization]);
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
            if (project[0]?.Organization?.id) {
                project[0].Organization = await (0, index_1.srvcOrganizationReadById)(project[0]?.Organization?.id);
                delete project[0]?.Organization?.Accounts;
                delete project[0]?.Organization?.Projects;
                delete project[0]?.Organization?.Vendors;
                delete project[0]?.Organization?.Roles;
                delete project[0]?.Organization?.ProjectTypes;
            }
            if (project[0]?.ProjectType?.id) {
                project[0].ProjectType = await (0, index_1.srvcProjectTypeReadById)(project[0]?.ProjectType?.id);
                delete project[0]?.ProjectType?.Organization;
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
                    if (project[0]?.Organization?.id) {
                        project[0].Organization = await (0, index_1.srvcOrganizationReadById)(project[0]?.Organization?.id);
                        delete project[0]?.Organization?.Accounts;
                        delete project[0]?.Organization?.Projects;
                        delete project[0]?.Organization?.Vendors;
                        delete project[0]?.Organization?.Roles;
                        delete project[0]?.Organization?.ProjectTypes;
                    }
                    if (project[0]?.ProjectType?.id) {
                        project[0].ProjectType = await (0, index_1.srvcProjectTypeReadById)(project[0]?.ProjectType?.id);
                        delete project[0]?.ProjectType?.Organization;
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
        (0, index_1.srvcOrganizationCacheByObject)([project.Organization]);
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
            (0, index_1.srvcOrganizationCacheByObject)([project.Organization]);
            (0, index_1.srvcProjectTypeCacheByObject)([project.ProjectType]);
        });
    }
    return projects;
}
exports.srvcProjectUpdateMany = srvcProjectUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcm9qZWN0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1wcm9qZWN0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQVFBLG1DQWNpQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBMERyQyxxQ0FBcUM7QUFDckMsaUJBQWlCO0FBQ2pCLGFBQWE7QUFDYixlQUFlO0FBQ2YsbUJBQW1CO0FBQ25CLHNCQUFzQjtBQUN0QixxQkFBcUI7QUFDckIsa0JBQWtCO0FBQ2xCLFdBQVc7QUFDWCxpQkFBaUI7QUFFakIsSUFBSSxPQUFPLEdBQUc7SUFDYixPQUFPLEVBQUU7UUFDUixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtTQUNSO0tBQ0QsRUFBRSxPQUFPO0lBQ1YsU0FBUyxFQUFFO1FBQ1YsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtTQUNWO0tBQ0Q7SUFDRCxNQUFNLEVBQUU7UUFDUCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsU0FBUyxFQUFFLElBQUk7U0FDZjtLQUNELEVBQUUsTUFBTTtJQUNULFVBQVUsRUFBRSxJQUFJLEVBQUUsTUFBTTtJQUN4QixZQUFZLEVBQUU7UUFDYixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1NBQ1Y7S0FDRCxFQUFFLE9BQU87SUFDVixXQUFXLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDMUIsY0FBYyxFQUFFO1FBQ2YsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0Q7SUFDRCxPQUFPLEVBQUU7UUFDUixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLE1BQU0sRUFBRSxJQUFJO1lBQ1osUUFBUSxFQUFFLElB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