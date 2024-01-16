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
    Organization: true, //{cud}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: role.id, data: role }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: role.id, data: role }]);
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
        include: include
    });
    for (let role of roles) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: role.id, data: role }]);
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
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: role.id }]);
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
        include: include
    });
    await client.role.deleteMany(query);
    for (let role of roles) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: role.id }]);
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let role = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!role[0]) {
        role = await client.role.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (role) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: role }]);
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
exports.srvcRoleReadById = srvcRoleReadById;
/**
 * Finds and retrieves roles from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for role retrieval.
 * @returns {Promise<srvcRoleReadManyByIdType>} - A Promise that resolves to an array of roles that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcRoleReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let roles = [];
    await Promise.all(ids.map(async (id) => {
        let role = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!role[0]) {
            role = await client.role.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (role) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: role }]);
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
    }));
    return roles;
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
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: role.id, data: role }]);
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
        include: include
    });
    for (let role of roles) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: role.id, data: role }]);
            (0, index_1.srvcAccessContextCacheByObject)([role.AccessContext]);
            (0, index_1.srvcOrganizationCacheByObject)([role.Organization]);
        }
    }
    return roles;
}
exports.srvcRoleUpdateMany = srvcRoleUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1yb2xlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1yb2xlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUF3SztBQUN4SyxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBcUJyQyxpQ0FBaUM7QUFDakMsd0JBQXdCO0FBQ3hCLG9DQUFvQztBQUNwQyxvQ0FBb0M7QUFDcEMsb0NBQW9DO0FBQ3BDLG9DQUFvQztBQUNwQyx1QkFBdUI7QUFFdkIsSUFBSSxPQUFPLEdBQUc7SUFDYixhQUFhLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDNUIsMEJBQTBCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDeEMsMEJBQTBCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDeEMsMEJBQTBCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDeEMsMEJBQTBCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDeEMsWUFBWSxFQUFFLElBQUksRUFBRSxPQUFPO0NBQzNCLENBQUE7QUFFRCxTQUFnQixxQkFBcUIsQ0FBQyxLQUF5QjtJQUM5RCxJQUFJLEtBQUssRUFBRSxDQUFDO1FBQ1gsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQW1CLEVBQUUsRUFBRTtZQUNqQyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLElBQUk7cUJBQ1gsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsSUFBSSxFQUFFLEVBQUU7b0JBQ2QsSUFBSSxJQUFJO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxJQUFJLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxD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