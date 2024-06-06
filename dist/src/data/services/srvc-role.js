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
    AccessContext: true, //{cud}
    FUSApplicationRoleContexts: true, //none
    HLOApplicationRoleContexts: true, //none
    LHTApplicationRoleContexts: true, //none
    PSMApplicationRoleContexts: true, //none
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1yb2xlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1yb2xlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQU9pQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBb0RyQyxpQ0FBaUM7QUFDakMsd0JBQXdCO0FBQ3hCLG9DQUFvQztBQUNwQyxvQ0FBb0M7QUFDcEMsb0NBQW9DO0FBQ3BDLG9DQUFvQztBQUNwQyx1QkFBdUI7QUFFdkIsSUFBSSxPQUFPLEdBQUc7SUFDYixhQUFhLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDNUIsMEJBQTBCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDeEMsMEJBQTBCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDeEMsMEJBQTBCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDeEMsMEJBQTBCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDeEMsWUFBWSxFQUFFO1FBQ2IsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtTQUNWO0tBQ0QsRUFBRSxPQUFPO0NBQ1YsQ0FBQztBQUVGLFNBQWdCLHFCQUFxQixDQUFDLEtBQXlCO0lBQzlELElBQUksS0FBSyxFQUFFLENBQUM7UUFDWCxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBbUIsRUFBRSxFQUFFO1lBQ2pDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsSUFBSTtxQkFDWCxVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxJQUFJLEVBQUUsRUFBRTtvQkFDZCxJQUFJLElBQUk7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVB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