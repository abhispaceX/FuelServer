"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcProjectTypeUpdateMany = exports.srvcProjectTypeUpdate = exports.srvcProjectTypeReadMany = exports.srvcProjectTypeReadFirstorThrow = exports.srvcProjectTypeReadFirst = exports.srvcProjectTypeReadManyById = exports.srvcProjectTypeReadById = exports.srvcProjectTypeRead = exports.srvcProjectTypeDeleteMany = exports.srvcProjectTypeDelete = exports.srvcProjectTypeCreateMany = exports.srvcProjectTypeCreate = exports.srvcProjectTypeCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// project will have accurate data of
// Organization: false
// Projects: true,
let include = {
    Organization: true,
    Projects: true, //none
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: projectType.id, data: projectType }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
        include: include
    });
    if (postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: projectType.id, data: projectType }]);
        (0, index_1.srvcOrganizationCacheByObject)([projectType.Organization]);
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
        include: include
    });
    for (let projectType of projectTypes) {
        if (postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: projectType.id, data: projectType }]);
            (0, index_1.srvcOrganizationCacheByObject)([projectType.Organization]);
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
        include: include
    });
    if (postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: projectType.id }]);
        (0, index_1.srvcOrganizationCacheByObject)([projectType.Organization]);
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
        include: include
    });
    await client.projectType.deleteMany(query);
    for (let projectType of projectTypes) {
        if (postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: projectType.id }]);
            (0, index_1.srvcOrganizationCacheByObject)([projectType.Organization]);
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let projectType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!projectType[0]) {
        projectType = await client.projectType.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (projectType) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: projectType }]);
        }
        return projectType;
    }
    else {
        projectType[0].Organization = await (0, index_1.srvcOrganizationReadById)(projectType[0].Organization.id);
        delete projectType[0].Organization.Accounts;
        delete projectType[0].Organization.Projects;
        delete projectType[0].Organization.Vendors;
        delete projectType[0].Organization.Roles;
        delete projectType[0].Organization.ProjectTypes;
        return projectType[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let projectTypes = [];
    await Promise.all(ids.map(async (id) => {
        let projectType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!projectType[0]) {
            projectType = await client.projectType.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (projectType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: projectType }]);
            }
            projectTypes.push(projectType);
        }
        else {
            projectType[0].Organization = await (0, index_1.srvcOrganizationReadById)(projectType[0].Organization.id);
            delete projectType[0].Organization.Accounts;
            delete projectType[0].Organization.Projects;
            delete projectType[0].Organization.Vendors;
            delete projectType[0].Organization.Roles;
            delete projectType[0].Organization.ProjectTypes;
            projectTypes.push(projectType[0]);
        }
    }));
    return projectTypes;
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
        include: include
    });
    if (postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: projectType.id, data: projectType }]);
        (0, index_1.srvcOrganizationCacheByObject)([projectType.Organization]);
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
        include: include
    });
    for (let projectType of projectTypes) {
        if (postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: projectType.id, data: projectType }]);
            (0, index_1.srvcOrganizationCacheByObject)([projectType.Organization]);
        }
    }
    return projectTypes;
}
exports.srvcProjectTypeUpdateMany = srvcProjectTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcm9qZWN0VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtcHJvamVjdFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQTZJO0FBQzdJLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFxQnJDLHFDQUFxQztBQUNyQyxzQkFBc0I7QUFDdEIsa0JBQWtCO0FBRWxCLElBQUksT0FBTyxHQUFHO0lBQ1YsWUFBWSxFQUFFLElBQUk7SUFDbEIsUUFBUSxFQUFFLElBQUksRUFBRSxNQUFNO0NBQ3pCLENBQUE7QUFFRCxTQUFnQiw0QkFBNEIsQ0FBQyxZQUF1QztJQUNuRixJQUFJLFlBQVksRUFBRTtRQUNqQixZQUFZLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBMEIsRUFBRSxFQUFFO1lBQy9DLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRTtnQkFDVixpQkFBUSxDQUFDLFdBQVc7cUJBQ2xCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRSxFQUFFO29CQUNyQixJQUFJLFdBQVc7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFdBQVcsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ25GLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQzthQUNKO1FBQ0YsQ0FBQyxDQUFDLENBQUM7S0FDSDtBQUNGLENBQUM7QUFsQkQsb0VBa0JDO0FBRUQ7Ozs7OztHQU1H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