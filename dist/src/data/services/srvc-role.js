"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcRoleUpdateMany = exports.srvcRoleUpdate = exports.srvcRoleReadMany = exports.srvcRoleReadFirstorThrow = exports.srvcRoleReadFirst = exports.srvcRoleReadManyById = exports.srvcRoleReadById = exports.srvcRoleRead = exports.srvcRoleDeleteMany = exports.srvcRoleDelete = exports.srvcRoleCreateMany = exports.srvcRoleCreate = exports.srvcRoleCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//Role will have accurate data of
// AccessContext: false,
// FUSApplicationRoleContexts: true,
// HLOApplicationRoleContexts: true,
// LHTApplicationRoleContexts: true,
// PSMApplicationRoleContexts: true,
// Organization: false,
let include = {
    AccessContext: {
        select: {
            id: true,
        },
    }, //{cud}
    FUSApplicationRoleContexts: {
        select: {
            id: true,
        },
    }, //none
    HLOApplicationRoleContexts: {
        select: {
            id: true,
        },
    }, //none
    LHTApplicationRoleContexts: {
        select: {
            id: true,
        },
    }, //none
    PSMApplicationRoleContexts: {
        select: {
            id: true,
        },
    }, //none
    Organization: {
        select: {
            id: true,
            name: true,
        },
    }, //{cud}
};
function srvcRoleCacheByObject(roles) {
    if (roles) {
        roles.map((e) => {
            if (e?.id) {
                prisma_1.postgres.role
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((role) => {
                    if (role)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "role_" + role.id, data: role }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "role_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcRoleCacheByObject = srvcRoleCacheByObject;
/**
 * Creates an role and an associated account in a database.
 *
 * @param {postgresPrisma.RoleCreateArgs} query - An object containing role and account data.
 * @returns {Promise<srvcRoleCreateType>} - A Promise that resolves to the created role.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcRoleCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let role = await client.role.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "role_" + role.id, data: role }]);
        (0, index_1.srvcAccessContextCacheByObject)([role.AccessContext]);
        (0, index_1.srvcOrganizationCacheByObject)([role.Organization]);
    }
    return role;
}
exports.srvcRoleCreate = srvcRoleCreate;
/**
 * Creates an role and an associated account in a database.
 *
 * @param {postgresPrisma.RoleCreateManyArgs} query - An object containing role and account data.
 * @returns {Promise<srvcRoleCreateManyType>} - A Promise that resolves to the created role.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcRoleCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.role.createMany(query);
    let where = query.data;
    let roles = await client.role.findMany({
        where: where,
        include: include,
    });
    for (let role of roles) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "role_" + role.id, data: role }]);
            (0, index_1.srvcAccessContextCacheByObject)([role.AccessContext]);
            (0, index_1.srvcOrganizationCacheByObject)([role.Organization]);
        }
    }
    return roles;
}
exports.srvcRoleCreateMany = srvcRoleCreateMany;
/**
 * Deletes an role, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.RoleDeleteArgs} query - An object containing information related to the role to be deleted.
 * @returns {Promise<srvcRoleDeleteType>} - A Promise that resolves to the deleted role if successful.
 * @throws {Error} - If the role or associated entities are not found or the operation is not valid.
 */
async function srvcRoleDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let role = await client.role.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "role_" + role.id }]);
        (0, index_1.srvcAccessContextCacheByObject)([role.AccessContext]);
        (0, index_1.srvcOrganizationCacheByObject)([role.Organization]);
    }
    return role;
}
exports.srvcRoleDelete = srvcRoleDelete;
/**
 * Deletes an role, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.RoleDeleteManyArgs} query - An object containing information related to the role to be deleted.
 * @returns {Promise<srvcRoleDeleteManyType>} - A Promise that resolves to the deleted role if successful.
 * @throws {Error} - If the role or associated entities are not found or the operation is not valid.
 */
async function srvcRoleDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let roles = await client.role.findMany({
        where: query.where,
        include: include,
    });
    await client.role.deleteMany(query);
    for (let role of roles) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "role_" + role.id }]);
            (0, index_1.srvcAccessContextCacheByObject)([role.AccessContext]);
            (0, index_1.srvcOrganizationCacheByObject)([role.Organization]);
        }
    }
    return roles;
}
exports.srvcRoleDeleteMany = srvcRoleDeleteMany;
/**
 * Finds and retrieves an role from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoleFindUniqueArgs} query - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoleRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.role.findUnique(query);
}
exports.srvcRoleRead = srvcRoleRead;
/**
 * Finds and retrieves an role from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadByIdType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoleReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let role = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "role_" + id }]);
        if (!role[0]) {
            role = await client.role.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (role) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "role_" + id, data: role }]);
            }
            return role;
        }
        else {
            if (role[0]?.AccessContext?.id) {
                role[0].AccessContext = await (0, index_1.srvcAccessContextReadById)(role[0]?.AccessContext?.id);
                delete role[0].AccessContext.FUSApplicationAccessContexts;
                delete role[0].AccessContext.PSMApplicationAccessContexts;
                delete role[0].AccessContext.LHTApplicationAccessContexts;
                delete role[0].AccessContext.Roles;
                delete role[0].AccessContext.HLOApplicationAccessContexts;
            }
            if (role[0]?.Organization?.id) {
                role[0].Organization = await (0, index_1.srvcOrganizationReadById)(role[0]?.Organization?.id);
                delete role[0].Organization.Accounts;
                delete role[0].Organization.Projects;
                delete role[0].Organization.Vendors;
                delete role[0].Organization.Roles;
                delete role[0].Organization.ProjectTypes;
            }
            return role[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcRoleReadById = srvcRoleReadById;
/**
 * Finds and retrieves roles from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadManyByIdType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoleReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let roles = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let role = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "role_" + id }]);
                if (!role[0]) {
                    role = await client.role.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (role) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "role_" + id, data: role }]);
                    }
                    roles.push(role);
                }
                else {
                    if (role[0]?.AccessContext?.id) {
                        role[0].AccessContext = await (0, index_1.srvcAccessContextReadById)(role[0]?.AccessContext?.id);
                        delete role[0].AccessContext.FUSApplicationAccessContexts;
                        delete role[0].AccessContext.PSMApplicationAccessContexts;
                        delete role[0].AccessContext.LHTApplicationAccessContexts;
                        delete role[0].AccessContext.Roles;
                        delete role[0].AccessContext.HLOApplicationAccessContexts;
                    }
                    if (role[0]?.Organization?.id) {
                        role[0].Organization = await (0, index_1.srvcOrganizationReadById)(role[0]?.Organization?.id);
                        delete role[0].Organization.Accounts;
                        delete role[0].Organization.Projects;
                        delete role[0].Organization.Vendors;
                        delete role[0].Organization.Roles;
                        delete role[0].Organization.ProjectTypes;
                    }
                    roles.push(role[0]);
                }
            }
            else {
                roles.push(null);
            }
        }));
        return roles;
    }
    else {
        return [null];
    }
}
exports.srvcRoleReadManyById = srvcRoleReadManyById;
/**
 * Finds and retrieves first role from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoleFindFirstArgs} query - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadFirstType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoleReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.role.findFirst(query);
}
exports.srvcRoleReadFirst = srvcRoleReadFirst;
/**
 * Finds and retrieves first role from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.RoleFindFirstOrThrowArgs} query - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadFirstorThrowType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoleReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.role.findFirstOrThrow(query);
}
exports.srvcRoleReadFirstorThrow = srvcRoleReadFirstorThrow;
/**
 * Finds and retrieves roles from a database based on specified criteria.
 *
 * @param {postgresPrisma.RoleFindManyArgs} query - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadManyType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoleReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.role.findMany(query);
}
exports.srvcRoleReadMany = srvcRoleReadMany;
/**
 * Updates a role in a database based on the provided data.
 *
 * @param {postgresPrisma.RoleUpdateArgs} query - An object containing information for updating the role.
 * @returns {Promise<srvcRoleUpdateType>} - A Promise that resolves to the updated role if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcRoleUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let role = await client.role.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "role_" + role.id, data: role }]);
        (0, index_1.srvcAccessContextCacheByObject)([role.AccessContext]);
        (0, index_1.srvcOrganizationCacheByObject)([role.Organization]);
    }
    return role;
}
exports.srvcRoleUpdate = srvcRoleUpdate;
/**
 * Updates roles in a database based on the provided data.
 *
 * @param {postgresPrisma.RoleUpdateManyArgs} query - An object containing information for updating the role.
 * @returns {Promise<srvcRoleUpdateManyType>} - A Promise that resolves to the updated role if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcRoleUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.role.updateMany(query);
    let roles = await client.role.findMany({
        where: query.where,
        include: include,
    });
    for (let role of roles) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "role_" + role.id, data: role }]);
            (0, index_1.srvcAccessContextCacheByObject)([role.AccessContext]);
            (0, index_1.srvcOrganizationCacheByObject)([role.Organization]);
        }
    }
    return roles;
}
exports.srvcRoleUpdateMany = srvcRoleUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1yb2xlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1yb2xlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQVNpQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBb0RyQyxpQ0FBaUM7QUFDakMsd0JBQXdCO0FBQ3hCLG9DQUFvQztBQUNwQyxvQ0FBb0M7QUFDcEMsb0NBQW9DO0FBQ3BDLG9DQUFvQztBQUNwQyx1QkFBdUI7QUFFdkIsSUFBSSxPQUFPLEdBQUc7SUFDYixhQUFhLEVBQUU7UUFDZCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtTQUNSO0tBQ0QsRUFBRSxPQUFPO0lBQ1YsMEJBQTBCLEVBQUU7UUFDM0IsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7U0FDUjtLQUNELEVBQUUsTUFBTTtJQUNULDBCQUEwQixFQUFFO1FBQzNCLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1NBQ1I7S0FDRCxFQUFFLE1BQU07SUFDVCwwQkFBMEIsRUFBRTtRQUMzQixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtTQUNSO0tBQ0QsRUFBRSxNQUFNO0lBQ1QsMEJBQTBCLEVBQUU7UUFDM0IsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7U0FDUjtLQUNELEVBQUUsTUFBTTtJQUNULFlBQVksRUFBRTtRQUNiLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7U0FDVjtLQUNELEVBQUUsT0FBTztDQUNWLENBQUM7QUFFRixTQUFnQixxQkFBcUIsQ0FBQyxLQUF5QjtJQUM5RCxJQUFJLEtBQUssRUFBRSxDQUFDO1FBQ1gsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQW1CLEVBQUUsRUFBRTtZQUNqQyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFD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