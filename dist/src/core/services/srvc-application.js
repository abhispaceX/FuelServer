"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcApplicationUpdateMany = exports.srvcApplicationUpdate = exports.srvcApplicationReadMany = exports.srvcApplicationReadFirstorThrow = exports.srvcApplicationReadFirst = exports.srvcApplicationReadManyById = exports.srvcApplicationReadById = exports.srvcApplicationRead = exports.srvcApplicationDeleteMany = exports.srvcApplicationDelete = exports.srvcApplicationCreateMany = exports.srvcApplicationCreate = exports.srvcApplicationCacheByObject = exports.applicationInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const srvc_cluster_1 = require("./srvc-cluster");
exports.applicationInclude = {
    select: {
        id: true,
        name: true,
        clusterId: true,
        domain: true,
        accessContextId: true,
        applicationCode: true,
    },
};
let include = {
    Cluster: srvc_cluster_1.clusterInclude,
    AccessContext: true,
};
function srvcApplicationCacheByObject(applications) {
    if (applications) {
        applications.map((e) => {
            if (e?.id) {
                prisma_1.postgres.application
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((application) => {
                    if (application)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "application_" + application.id, data: application }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "application_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcApplicationCacheByObject = srvcApplicationCacheByObject;
/**
 * Creates an application and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationCreateArgs} query - An object containing application and account data.
 * @returns {Promise<srvcApplicationCreateType>} - A Promise that resolves to the created application.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcApplicationCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let application = await client.application.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "application_" + application.id, data: application }]);
        (0, index_1.srvcClusterCacheByObject)([application.Cluster]);
        (0, index_1.srvcAccessContextCacheByObject)([application.AccessContext]);
    }
    return application;
}
exports.srvcApplicationCreate = srvcApplicationCreate;
/**
 * Creates an application and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationCreateManyArgs} query - An object containing application and account data.
 * @returns {Promise<srvcApplicationCreateManyType>} - A Promise that resolves to the created application.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcApplicationCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.application.createMany(query);
    let where = query.data;
    let applications = await client.application.findMany({
        where: where,
        include: include,
    });
    if (!postgresTx) {
        applications.map((application) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "application_" + application.id, data: application }]);
            (0, index_1.srvcClusterCacheByObject)([application.Cluster]);
            (0, index_1.srvcAccessContextCacheByObject)([application.AccessContext]);
        });
    }
    return applications;
}
exports.srvcApplicationCreateMany = srvcApplicationCreateMany;
/**
 * Deletes an application, its associated accounts, applications, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationDeleteArgs} query - An object containing information related to the application to be deleted.
 * @returns {Promise<srvcApplicationDeleteType>} - A Promise that resolves to the deleted application if successful.
 * @throws {Error} - If the application or associated entities are not found or the operation is not valid.
 */
async function srvcApplicationDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let application = await client.application.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "application_" + application.id }]);
        (0, index_1.srvcClusterCacheByObject)([application.Cluster]);
        (0, index_1.srvcAccessContextCacheByObject)([application.AccessContext]);
    }
    return application;
}
exports.srvcApplicationDelete = srvcApplicationDelete;
/**
 * Deletes an application, its associated accounts, applications, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationDeleteManyArgs} query - An object containing information related to the application to be deleted.
 * @returns {Promise<srvcApplicationDeleteManyType>} - A Promise that resolves to the deleted application if successful.
 * @throws {Error} - If the application or associated entities are not found or the operation is not valid.
 */
async function srvcApplicationDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applications = await client.application.findMany({
        where: query.where,
        include: include,
    });
    await client.application.deleteMany(query);
    if (!postgresTx) {
        applications.map((application) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "application_" + application.id }]);
            (0, index_1.srvcClusterCacheByObject)([application.Cluster]);
            (0, index_1.srvcAccessContextCacheByObject)([application.AccessContext]);
        });
    }
    return applications;
}
exports.srvcApplicationDeleteMany = srvcApplicationDeleteMany;
/**
 * Finds and retrieves an application from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationFindUniqueArgs} query - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.application.findUnique(query);
}
exports.srvcApplicationRead = srvcApplicationRead;
/**
 * Finds and retrieves an application from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadByIdType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let application = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "application_" + id }]);
        if (!application[0]) {
            application = await client.application.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (application) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "application_" + id, data: application }]);
            }
            return application;
        }
        else {
            if (application[0]?.Cluster?.id) {
                application[0].Cluster = await (0, index_1.srvcClusterReadById)(application[0]?.Cluster?.id);
                delete application[0].Cluster.Accounts;
                delete application[0].Cluster.Projects;
                delete application[0].Cluster.Applications;
                delete application[0].Cluster.Roles;
                delete application[0].Cluster.ProjectTypes;
            }
            return application[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcApplicationReadById = srvcApplicationReadById;
/**
 * Finds and retrieves applications from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadManyByIdType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let applications = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let application = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "application_" + id }]);
                if (!application[0]) {
                    application = await client.application.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (application) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "application_" + id, data: application }]);
                    }
                    applications.push(application);
                }
                else {
                    if (application[0]?.Cluster?.id) {
                        application[0].Cluster = await (0, index_1.srvcClusterReadById)(application[0]?.Cluster?.id);
                        delete application[0].Cluster.Accounts;
                        delete application[0].Cluster.Projects;
                        delete application[0].Cluster.Applications;
                        delete application[0].Cluster.Roles;
                        delete application[0].Cluster.ProjectTypes;
                    }
                    applications.push(application[0]);
                }
            }
            else {
                applications.push(null);
            }
        }));
        return applications;
    }
    else {
        return [null];
    }
}
exports.srvcApplicationReadManyById = srvcApplicationReadManyById;
/**
 * Finds and retrieves first application from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationFindFirstArgs} query - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadFirstType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.application.findFirst(query);
}
exports.srvcApplicationReadFirst = srvcApplicationReadFirst;
/**
 * Finds and retrieves first application from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ApplicationFindFirstOrThrowArgs} query - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadFirstorThrowType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.application.findFirstOrThrow(query);
}
exports.srvcApplicationReadFirstorThrow = srvcApplicationReadFirstorThrow;
/**
 * Finds and retrieves applications from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationFindManyArgs} query - An object containing search criteria and options for application retrieval.
 * @returns {Promise<srvcApplicationReadManyType>} - A Promise that resolves to an array of applications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.application.findMany(query);
}
exports.srvcApplicationReadMany = srvcApplicationReadMany;
/**
 * Updates a application in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationUpdateArgs} query - An object containing information for updating the application.
 * @returns {Promise<srvcApplicationUpdateType>} - A Promise that resolves to the updated application if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcApplicationUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let application = await client.application.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "application_" + application.id, data: application }]);
        (0, index_1.srvcClusterCacheByObject)([application.Cluster]);
        (0, index_1.srvcAccessContextCacheByObject)([application.AccessContext]);
    }
    return application;
}
exports.srvcApplicationUpdate = srvcApplicationUpdate;
/**
 * Updates applications in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationUpdateManyArgs} query - An object containing information for updating the application.
 * @returns {Promise<srvcApplicationUpdateManyType>} - A Promise that resolves to the updated application if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcApplicationUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.application.updateMany(query);
    let applications = await client.application.findMany({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        applications.map((application) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "application_" + application.id, data: application }]);
            (0, index_1.srvcClusterCacheByObject)([application.Cluster]);
            (0, index_1.srvcAccessContextCacheByObject)([application.AccessContext]);
        });
    }
    return applications;
}
exports.srvcApplicationUpdateMany = srvcApplicationUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL3NlcnZpY2VzL3NydmMtYXBwbGljYXRpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBRUEsbUNBQW9KO0FBQ3BKLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFDckMsaURBQWdEO0FBV25DLFFBQUEsa0JBQWtCLEdBQUc7SUFDakMsTUFBTSxFQUFFO1FBQ1AsRUFBRSxFQUFFLElBQUk7UUFDUixJQUFJLEVBQUUsSUFBSTtRQUNWLFNBQVMsRUFBRSxJQUFJO1FBQ2YsTUFBTSxFQUFFLElBQUk7UUFDWixlQUFlLEVBQUUsSUFBSTtRQUNyQixlQUFlLEVBQUUsSUFBSTtLQUNyQjtDQUNELENBQUM7QUFtQkYsSUFBSSxPQUFPLEdBQUc7SUFDYixPQUFPLEVBQUUsNkJBQWM7SUFDdkIsYUFBYSxFQUFFLElBQUk7Q0FDbkIsQ0FBQztBQUVGLFNBQWdCLDRCQUE0QixDQUFDLFlBQW1CO0lBQy9ELElBQUksWUFBWSxFQUFFLENBQUM7UUFDbEIsWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQzNCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsV0FBVztxQkFDbEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUU7b0JBQ3JCLElBQUksV0FBVzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLFdBQVcsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3BHLElBQUEsMEJBQWUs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