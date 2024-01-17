"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAccessContextUpdateMany = exports.srvcAccessContextUpdate = exports.srvcAccessContextReadMany = exports.srvcAccessContextReadFirstorThrow = exports.srvcAccessContextReadFirst = exports.srvcAccessContextReadManyById = exports.srvcAccessContextReadById = exports.srvcAccessContextRead = exports.srvcAccessContextDeleteMany = exports.srvcAccessContextDelete = exports.srvcAccessContextCreateMany = exports.srvcAccessContextCreate = exports.srvcAccessContextCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//ApplicationRoleContext will have accurate data of
// FUSApplicationAccessContexts: true,
// HLOApplicationAccessContexts: true,
// LHTApplicationAccessContexts: true,
// PSMApplicationAccessContexts: true,
// Roles: true,
let include = {
    FUSApplicationAccessContexts: true, //none
    HLOApplicationAccessContexts: true, //none
    LHTApplicationAccessContexts: true, //none
    PSMApplicationAccessContexts: true, //none
    Roles: true, //none
};
function srvcAccessContextCacheByObject(accessContexts) {
    if (accessContexts) {
        accessContexts.map((e) => {
            if (e?.id) {
                prisma_1.postgres.accessContext
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((accessContext) => {
                    if (accessContext)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: accessContext.id, data: accessContext }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcAccessContextCacheByObject = srvcAccessContextCacheByObject;
/**
 * Creates an accessContext and an associated account in a database.
 *
 * @param {postgresPrisma.AccessContextCreateArgs} query - An object containing accessContext and account data.
 * @returns {Promise<srvcAccessContextCreateType>} - A Promise that resolves to the created accessContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAccessContextCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let accessContext = await client.accessContext.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: accessContext.id, data: accessContext }]);
    }
    return accessContext;
}
exports.srvcAccessContextCreate = srvcAccessContextCreate;
/**
 * Creates an accessContext and an associated account in a database.
 *
 * @param {postgresPrisma.AccessContextCreateManyArgs} query - An object containing accessContext and account data.
 * @returns {Promise<srvcAccessContextCreateManyType>} - A Promise that resolves to the created accessContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAccessContextCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.accessContext.createMany(query);
    if (query.data instanceof Array) {
        let accessContexts = [];
        query.data.forEach(async (e) => {
            let accessContext = await client.accessContext.findFirst({
                where: e,
                include: include,
            });
            if (!postgresTx && accessContext?.id) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: accessContext?.id, data: accessContext }]);
            }
            accessContexts.push(accessContext);
        });
        return accessContexts;
    }
    else {
        let where = query.data;
        let accessContext = await client.accessContext.findFirst({
            where: where,
            include: include,
        });
        if (!postgresTx && accessContext?.id) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: accessContext?.id, data: accessContext }]);
        }
        if (accessContext) {
            return [accessContext];
        }
        else {
            return null;
        }
    }
}
exports.srvcAccessContextCreateMany = srvcAccessContextCreateMany;
/**
 * Deletes an accessContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AccessContextDeleteArgs} query - An object containing information related to the accessContext to be deleted.
 * @returns {Promise<srvcAccessContextDeleteType>} - A Promise that resolves to the deleted accessContext if successful.
 * @throws {Error} - If the accessContext or associated entities are not found or the operation is not valid.
 */
async function srvcAccessContextDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let accessContext = await client.accessContext.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: accessContext.id }]);
    }
    return accessContext;
}
exports.srvcAccessContextDelete = srvcAccessContextDelete;
/**
 * Deletes an accessContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AccessContextDeleteManyArgs} query - An object containing information related to the accessContext to be deleted.
 * @returns {Promise<srvcAccessContextDeleteManyType>} - A Promise that resolves to the deleted accessContext if successful.
 * @throws {Error} - If the accessContext or associated entities are not found or the operation is not valid.
 */
async function srvcAccessContextDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let accessContexts = await client.accessContext.findMany({
        where: query.where,
        include: include,
    });
    await client.accessContext.deleteMany(query);
    for (let accessContext of accessContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: accessContext.id }]);
        }
    }
    return accessContexts;
}
exports.srvcAccessContextDeleteMany = srvcAccessContextDeleteMany;
/**
 * Finds and retrieves an accessContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccessContextFindUniqueArgs} query - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessContextRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.accessContext.findUnique(query);
}
exports.srvcAccessContextRead = srvcAccessContextRead;
/**
 * Finds and retrieves an accessContext from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadByIdType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessContextReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let accessContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!accessContext[0]) {
            accessContext = await client.accessContext.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (accessContext) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: accessContext }]);
            }
            return accessContext;
        }
        else {
            return accessContext[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcAccessContextReadById = srvcAccessContextReadById;
/**
 * Finds and retrieves accessContexts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadManyByIdType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessContextReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let accessContexts = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let accessContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!accessContext[0]) {
                    accessContext = await client.accessContext.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (accessContext) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: accessContext }]);
                    }
                    accessContexts.push(accessContext);
                }
                else {
                    accessContexts.push(accessContext[0]);
                }
            }
            else {
                accessContexts.push(null);
            }
        }));
        return accessContexts;
    }
    else {
        return [null];
    }
}
exports.srvcAccessContextReadManyById = srvcAccessContextReadManyById;
/**
 * Finds and retrieves first accessContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccessContextFindFirstArgs} query - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadFirstType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessContextReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.accessContext.findFirst(query);
}
exports.srvcAccessContextReadFirst = srvcAccessContextReadFirst;
/**
 * Finds and retrieves first accessContext from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.AccessContextFindFirstOrThrowArgs} query - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadFirstorThrowType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessContextReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.accessContext.findFirstOrThrow(query);
}
exports.srvcAccessContextReadFirstorThrow = srvcAccessContextReadFirstorThrow;
/**
 * Finds and retrieves accessContexts from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccessContextFindManyArgs} query - An object containing search criteria and options for accessContext retrieval.
 * @returns {Promise<srvcAccessContextReadManyType>} - A Promise that resolves to an array of accessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccessContextReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.accessContext.findMany(query);
}
exports.srvcAccessContextReadMany = srvcAccessContextReadMany;
/**
 * Updates a accessContext in a database based on the provided data.
 *
 * @param {postgresPrisma.AccessContextUpdateArgs} query - An object containing information for updating the accessContext.
 * @returns {Promise<srvcAccessContextUpdateType>} - A Promise that resolves to the updated accessContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAccessContextUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let accessContext = await client.accessContext.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: accessContext.id, data: accessContext }]);
    }
    return accessContext;
}
exports.srvcAccessContextUpdate = srvcAccessContextUpdate;
/**
 * Updates accessContexts in a database based on the provided data.
 *
 * @param {postgresPrisma.AccessContextUpdateManyArgs} query - An object containing information for updating the accessContext.
 * @returns {Promise<srvcAccessContextUpdateManyType>} - A Promise that resolves to the updated accessContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAccessContextUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.accessContext.updateMany(query);
    let accessContexts = await client.accessContext.findMany({
        where: query.where,
        include: include,
    });
    for (let accessContext of accessContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: accessContext.id, data: accessContext }]);
        }
    }
    return accessContexts;
}
exports.srvcAccessContextUpdateMany = srvcAccessContextUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2Nlc3NDb250ZXh0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hY2Nlc3NDb250ZXh0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUF3Q3JDLG1EQUFtRDtBQUNuRCxzQ0FBc0M7QUFDdEMsc0NBQXNDO0FBQ3RDLHNDQUFzQztBQUN0QyxzQ0FBc0M7QUFDdEMsZUFBZTtBQUVmLElBQUksT0FBTyxHQUFHO0lBQ2IsNEJBQTRCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDMUMsNEJBQTRCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDMUMsNEJBQTRCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDMUMsNEJBQTRCLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDMUMsS0FBSyxFQUFFLElBQUksRUFBRSxNQUFNO0NBQ25CLENBQUM7QUFFRixTQUFnQiw4QkFBOEIsQ0FBQyxjQUEyQztJQUN6RixJQUFJLGNBQWMsRUFBRSxDQUFDO1FBQ3BCLGNBQWMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUE0QixFQUFFLEVBQUU7WUFDbkQsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxhQUFhO3FCQUNwQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxhQUFhLEVBQUUsRUFBRTtvQkFDdkIsSUFBSSxhQUFhO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxhQUFhLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxhQUFhLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUN6RixJQUFBLDBCQUFlLEVBQUMsUUFBUSxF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