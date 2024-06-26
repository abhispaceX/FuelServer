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
    Organization: {
        select: {
            id: true,
            name: true,
        },
    }, //{cud}
    Projects: {
        select: {
            id: true,
            name: true,
            pricingPolicyId: true,
            organizationId: true,
        },
    }, //none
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
        include: include,
    });
    for (let projectType of projectTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "projectType_" + projectType.id, data: projectType }]);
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
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "projectType_" + projectType.id }]);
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
        include: include,
    });
    await client.projectType.deleteMany(query);
    for (let projectType of projectTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "projectType_" + projectType.id }]);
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
            if (projectType[0]?.Organization?.id) {
                projectType[0].Organization = await (0, index_1.srvcOrganizationReadById)(projectType[0]?.Organization?.id);
                delete projectType[0].Organization.Accounts;
                delete projectType[0].Organization.Projects;
                delete projectType[0].Organization.Vendors;
                delete projectType[0].Organization.Roles;
                delete projectType[0].Organization.ProjectTypes;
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
                    if (projectType[0]?.Organization?.id) {
                        projectType[0].Organization = await (0, index_1.srvcOrganizationReadById)(projectType[0]?.Organization?.id);
                        delete projectType[0].Organization.Accounts;
                        delete projectType[0].Organization.Projects;
                        delete projectType[0].Organization.Vendors;
                        delete projectType[0].Organization.Roles;
                        delete projectType[0].Organization.ProjectTypes;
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
        include: include,
    });
    for (let projectType of projectTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "projectType_" + projectType.id, data: projectType }]);
            (0, index_1.srvcOrganizationCacheByObject)([projectType.Organization]);
        }
    }
    return projectTypes;
}
exports.srvcProjectTypeUpdateMany = srvcProjectTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wcm9qZWN0VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtcHJvamVjdFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBTWlCO0FBQ2pCLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFnQnJDLHFDQUFxQztBQUNyQyxzQkFBc0I7QUFDdEIsa0JBQWtCO0FBRWxCLElBQUksT0FBTyxHQUFHO0lBQ2IsWUFBWSxFQUFFO1FBQ2IsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtTQUNWO0tBQ0QsRUFBRSxPQUFPO0lBQ1YsUUFBUSxFQUFFO1FBQ1QsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLGVBQWUsRUFBRSxJQUFJO1lBQ3JCLGNBQWMsRUFBRSxJQUFJO1NBQ3BCO0tBQ0QsRUFBRSxNQUFNO0NBQ1QsQ0FBQztBQUVGLFNBQWdCLDRCQUE0QixDQUFDLFlBQXVDO0lBQ25GLElBQUksWUFBWSxFQUFFLENBQUM7UUFDbEIsWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQTBCLEVBQUUsRUFBRTtZQUMvQyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLFdBQVc7cUJBQ2xCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRSxFQUFFO29CQUNyQixJQUFJLFdBQVc7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxXQUFXLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNwRyxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2xFLENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFsQkQsb0VBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUMxQyxLQUEyQyxFQUMzQyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsTUFBTSxDQUFDO1FBQ2pELElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxXQUFXLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDeEYsSUFBQSxxQ0FBNkIsRUFBQyxDQUFDLFdBQVcsQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDO0lBQzNELENBQUM7SUFDRCxPQUFPLFdBQVcsQ0FBQztBQUNwQixDQUFDO0FBZEQsc0RBY0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUseUJBQXlCLENBQzlDLEtBQStDLEVBQy9DLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDM0MsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFDLElBQUksQ0FBQztJQUM1QixJQUFJLFlBQVksR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsUUFBUSxDQUFDO1FBQ3BELEtBQUssRUFBRSxLQUFLO1FBQ1osT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLFdBQVcsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUN0QyxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7WUFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxXQUFXLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDeEYsSUFBQSxxQ0FBNkIsRUFBQyxDQUFDLFdBQVcsQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDO1FBQzNELENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxZQUFZLENBQUM7QUFDckIsQ0FBQztBQWxCRCw4REFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQzFDLEtBQTJDLEVBQzNDLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksV0FBVyxHQUFHLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxNQUFNLENBQUM7UUFDakQsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztRQUNqQixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLFdBQVcsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDdEUsSUFBQSxxQ0FBNkIsRUFBQyxDQUFDLFdBQVcsQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDO0lBQzNELENBQUM7SUFDRCxPQUFPLFdBQVcsQ0FBQztBQUNwQixDQUFDO0FBZEQsc0RBY0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUseUJBQXlCLENBQzlDLEtBQStDLEVBQy9DLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksWUFBWSxHQUFHLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxRQUFRLENBQUM7UUFDcEQsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDM0MsS0FBSyxJQUFJLFdBQVcsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUN0QyxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7WUFDakIsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxXQUFXLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ3RFLElBQUEscUNBQTZCLEVBQUMsQ0FBQyxXQUFXLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQztRQUMzRCxDQUFDO0lBQ0YsQ0FBQztJQUNELE9BQU8sWUFBWSxDQUFDO0FBQ3JCLENBQUM7QUFqQkQsOERBaUJDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxLQUErQyxFQUMvQyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDbkQsQ0FBQztBQU5ELGtEQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUFDLEVBQVUsRUFBRSxVQUFzQztJQUMvRixJQUFJLEVBQUUsRUFBRSxDQUFDO1FBQ1IsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7UUFDaEQsSUFBSSxXQUFXLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUVyRixJQUFJLENBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDckIsV0FBVyxHQUFHLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxVQUFVLENBQUM7Z0JBQ2pELEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsRUFBRTtpQkFDTjtnQkFDRCxPQUFPLEVBQUUsT0FBTzthQUNoQixDQUFDLENBQUM7WUFFSCxJQUFJLFdBQVcsRUFBRSxDQUFDO2dCQUNqQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQzdFLENBQUM7WUFFRCxPQUFPLFdBQVcsQ0FBQztRQUNwQixDQUFDO2FBQU0sQ0FBQztZQUNQLElBQUksV0FBVyxDQUFDLENBQUMsQ0FBQyxFQUFFLFlBQVksRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDdEMsV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksR0FBRyxNQUFNLElBQUEsZ0NBQXdCLEVBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQyxFQUFFLFlBQVksRUFBRSxFQUFFLENBQUMsQ0FBQztnQkFDL0YsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDLFFBQVEsQ0FBQztnQkFDNUMsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDLFFBQVEsQ0FBQztnQkFDNUMsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDLE9BQU8sQ0FBQztnQkFDM0MsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDLEtBQUssQ0FBQztnQkFDekMsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDLFlBQVksQ0FBQztZQUNqRCxDQUFDO1lBRUQsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDdkIsQ0FBQztJQUNGLENBQUM7U0FBTSxDQUFDO1FBQ1AsT0FBTyxJQUFJLENBQUM7SUFDYixDQUFDO0FBQ0YsQ0FBQztBQWpDRCwwREFpQ0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsMkJBQTJCLENBQUMsR0FBYSxFQUFFLFVBQXNDO0lBQ3RHLElBQUksR0FBRyxJQUFJLEdBQUcsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7UUFDM0IsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7UUFDaEQsSUFBSSxZQUFZLEdBQVEsRUFBRSxDQUFDO1FBQzNCLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FDaEIsR0FBRyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUU7WUFDcEIsSUFBSSxFQUFFLEVBQUUsQ0FBQztnQkFDUixJQUFJLFdBQVcsR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxjQUFjLEdBQUcsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNyRixJQUFJLENBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7b0JBQ3JCLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsVUFBVSxDQUFDO3dCQUNqRCxLQUFLLEVBQUU7NEJBQ04sRUFBRSxFQUFFLEVBQUU7eUJBQ047d0JBQ0QsT0FBTyxFQUFFLE9BQU87cUJBQ2hCLENBQUMsQ0FBQztvQkFDSCxJQUFJLFdBQVcsRUFBRSxDQUFDO3dCQUNqQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDO29CQUM3RSxDQUFDO29CQUNELFlBQVksQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDLENBQUM7Z0JBQ2hDLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxJQUFJLFdBQVcsQ0FBQyxDQUFDLENBQUMsRUFBRSxZQUFZLEVBQUUsRUFBRSxFQUFFLENBQUM7d0JBQ3RDLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxZQUFZLEdBQUcsTUFBTSxJQUFBLGdDQUF3QixFQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsRUFBRSxZQUFZLEVBQUUsRUFBRSxDQUFDLENBQUM7d0JBQy9GLE9BQU8sV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxRQUFRLENBQUM7d0JBQzVDLE9BQU8sV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxRQUFRLENBQUM7d0JBQzVDLE9BQU8sV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxPQUFPLENBQUM7d0JBQzNDLE9BQU8sV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxLQUFLLENBQUM7d0JBQ3pDLE9BQU8sV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxZQUFZLENBQUM7b0JBQ2pELENBQUM7b0JBQ0QsWUFBWSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDbkMsQ0FBQztZQUNGLENBQUM7aUJBQU0sQ0FBQztnQkFDUCxZQUFZLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3pCLENBQUM7UUFDRixDQUFDLENBQUMsQ0FDRixDQUFDO1FBQ0YsT0FBTyxZQUFZLENBQUM7SUFDckIsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDZixDQUFDO0FBQ0YsQ0FBQztBQXZDRCxrRUF1Q0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsd0JBQXdCLENBQzdDLEtBQThDLEVBQzlDLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNsRCxDQUFDO0FBTkQsNERBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsK0JBQStCLENBQ3BELEtBQXFELEVBQ3JELFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLGdCQUFnQixDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ3pELENBQUM7QUFORCwwRUFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FDNUMsS0FBNkMsRUFDN0MsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ2pELENBQUM7QUFORCwwREFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FDMUMsS0FBMkMsRUFDM0MsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxXQUFXLEdBQUcsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLE1BQU0sQ0FBQztRQUNqRCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztRQUNqQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLFdBQVcsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUN4RixJQUFBLHFDQUE2QixFQUFDLENBQUMsV0FBVyxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUM7SUFDM0QsQ0FBQztJQUNELE9BQU8sV0FBVyxDQUFDO0FBQ3BCLENBQUM7QUFmRCxzREFlQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx5QkFBeUIsQ0FDOUMsS0FBK0MsRUFDL0MsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUMzQyxJQUFJLFlBQVksR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsUUFBUSxDQUFDO1FBQ3BELEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFLLElBQUksV0FBVyxJQUFJLFlBQVksRUFBRSxDQUFDO1FBQ3RDLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNqQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsY0FBYyxHQUFHLFdBQVcsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUN4RixJQUFBLHFDQUE2QixFQUFDLENBQUMsV0FBVyxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUM7UUFDM0QsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLFlBQVksQ0FBQztBQUNyQixDQUFDO0FBakJELDhEQWlCQyJ9