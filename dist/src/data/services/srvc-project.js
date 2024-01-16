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
exports.srvcProjectReadById = srvcProjectReadById;
/**
 * Finds and retrieves projects from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for project retrieval.
 * @returns {Promise<srvcProjectReadManyByIdType>} - A Promise that resolves to an array of projects that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcProjectReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let projects = [];
    await Promise.all(ids.map(async (id) => {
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
    }));
    return projects;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcm9qZWN0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1wcm9qZWN0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQWNBLG1DQUF5TjtBQUN6TixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBK0NyQyxxQ0FBcUM7QUFDckMsaUJBQWlCO0FBQ2pCLGFBQWE7QUFDYix1QkFBdUI7QUFDdkIsMkJBQTJCO0FBQzNCLHNCQUFzQjtBQUN0QixxQkFBcUI7QUFDckIsa0JBQWtCO0FBQ2xCLFdBQVc7QUFDWCxpQkFBaUI7QUFFakIsSUFBSSxPQUFPLEdBQUc7SUFDYixPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDdEIsU0FBUyxFQUFFLElBQUk7SUFDZixjQUFjLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDNUIsa0JBQWtCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDaEMsWUFBWSxFQUFFLElBQUksRUFBRSxPQUFPO0lBQzNCLFdBQVcsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUMxQixjQUFjLEVBQUUsSUFBSTtJQUNwQixPQUFPLEVBQUUsSUFBSTtJQUNiLGFBQWEsRUFBRSxJQUFJO0NBQ25CLENBQUM7QUFFRixTQUFnQix3QkFBd0IsQ0FBQyxRQUErQjtJQUN2RSxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQ2QsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXNCLEVBQUUsRUFBRTtZQUN2QyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLE9BQU87cUJBQ2QsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7b0JBQ2pCLElBQUksT0FBTzt3QkFBRSxJQUFBLDBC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