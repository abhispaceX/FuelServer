"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcProjectUpdateMany = exports.srvcProjectUpdate = exports.srvcProjectReadMany = exports.srvcProjectReadFirstorThrow = exports.srvcProjectReadFirst = exports.srvcProjectReadManyById = exports.srvcProjectReadById = exports.srvcProjectRead = exports.srvcProjectDeleteMany = exports.srvcProjectDelete = exports.srvcProjectCreateMany = exports.srvcProjectCreate = exports.srvcProjectCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// project will have accurate data of
// Address: true,
// Documents:
// OperatingUnits: true
// OperatingUnitTypes: true
// Organization: false
// ProjectType: false
// ServiceReports:
// Tickets:
// PricingPolicy:
let include = {
    Address: true, //{cud}
    Documents: true,
    OperatingUnits: true, //none
    OperatingUnitTypes: true, //none
    Organization: true, //{cud}
    ProjectType: true, //{cud}
    ServiceReports: true,
    Tickets: true,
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: project.id, data: project }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: project.id, data: project }]);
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
                (0, mw_cache_1.handleCacheData)("Write", [{ key: project.id, data: project }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: project.id }]);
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
                (0, mw_cache_1.handleCacheData)("Delete", [{ key: project.id }]);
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
        let project = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!project[0]) {
            project = await client.project.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (project) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: project }]);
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
                let project = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!project[0]) {
                    project = await client.project.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (project) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: project }]);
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
    if (!prisma_1.postgres) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: project.id, data: project }]);
            (0, index_1.srvcAddressCacheByObject)([project.Address]);
            (0, index_1.srvcOrganizationCacheByObject)([project.Organization]);
            (0, index_1.srvcProjectTypeCacheByObject)([project.ProjectType]);
        }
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
            if (!postgresTx) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: project.id, data: project }]);
                (0, index_1.srvcAddressCacheByObject)([project.Address]);
                (0, index_1.srvcOrganizationCacheByObject)([project.Organization]);
                (0, index_1.srvcProjectTypeCacheByObject)([project.ProjectType]);
            }
        });
    }
    return projects;
}
exports.srvcProjectUpdateMany = srvcProjectUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcm9qZWN0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1wcm9qZWN0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQWNBLG1DQVFpQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBK0NyQyxxQ0FBcUM7QUFDckMsaUJBQWlCO0FBQ2pCLGFBQWE7QUFDYix1QkFBdUI7QUFDdkIsMkJBQTJCO0FBQzNCLHNCQUFzQjtBQUN0QixxQkFBcUI7QUFDckIsa0JBQWtCO0FBQ2xCLFdBQVc7QUFDWCxpQkFBaUI7QUFFakIsSUFBSSxPQUFPLEdBQUc7SUFDYixPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDdEIsU0FBUyxFQUFFLElBQUk7SUFDZixjQUFjLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDNUIsa0JBQWtCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDaEMsWUFBWSxFQUFFLElBQUksRUFBRSxPQUFPO0lBQzNCLFdBQVcsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUMxQixjQUFjLEVBQUUsSUFBSTtJQUNwQixPQUFPLEVBQUUsSUFBSTtJQUNiLGFBQWEsRUFBRSxJQUFJO0NBQ25CLENBQUM7QUFFRixTQUFnQix3QkFBd0IsQ0FBQyxRQUErQjtJQUN2RSxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQ2QsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXNCLEVBQUUsRUFBRTtZQUN2QyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLE9BQU87cUJBQ2QsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7b0JBQ2pCLElBQUksT0FBTzt3QkFBRSxJQUFBLDBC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