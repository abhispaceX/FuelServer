"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcApplicationRoleContextUpdateMany = exports.srvcApplicationRoleContextUpdate = exports.srvcApplicationRoleContextReadMany = exports.srvcApplicationRoleContextReadFirstorThrow = exports.srvcApplicationRoleContextReadFirst = exports.srvcApplicationRoleContextReadManyById = exports.srvcApplicationRoleContextReadById = exports.srvcApplicationRoleContextRead = exports.srvcApplicationRoleContextDeleteMany = exports.srvcApplicationRoleContextDelete = exports.srvcApplicationRoleContextCreateMany = exports.srvcApplicationRoleContextCreate = exports.srvcApplicationRoleContextCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//ApplicationRoleContext will have accurate data of
// Account: true,
// FUS: false,
// HLO: false,
// LHT: false,
// PSM: false,
let include = {
    Accounts: {
        select: {
            id: true,
            email: true,
            phoneNumber: true,
            organizationId: true,
            userId: true,
            accessContextId: true,
            roleId: true,
            provider: true,
            providerAccountId: true,
        },
    }, //none
    FUS: true, //{cud}
    HLO: true, //{cud}
    LHT: true, //{cud}
    PSM: true, //{cud}
};
function srvcApplicationRoleContextCacheByObject(applicationRoleContexts) {
    if (applicationRoleContexts) {
        applicationRoleContexts.map((e) => {
            if (e?.id) {
                prisma_1.postgres.applicationRoleContext
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((applicationRoleContext) => {
                    if (applicationRoleContext)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationRoleContext_" + applicationRoleContext.id, data: applicationRoleContext }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "applicationRoleContext_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcApplicationRoleContextCacheByObject = srvcApplicationRoleContextCacheByObject;
/**
 * Creates an applicationRoleContext and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationRoleContextCreateArgs} query - An object containing applicationRoleContext and account data.
 * @returns {Promise<srvcApplicationRoleContextCreateType>} - A Promise that resolves to the created applicationRoleContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcApplicationRoleContextCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationRoleContext = await client.applicationRoleContext.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationRoleContext_" + applicationRoleContext.id, data: applicationRoleContext }]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.FUS]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.PSM]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.LHT]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.HLO]);
    }
    return applicationRoleContext;
}
exports.srvcApplicationRoleContextCreate = srvcApplicationRoleContextCreate;
/**
 * Creates an applicationRoleContext and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationRoleContextCreateManyArgs} query - An object containing applicationRoleContext and account data.
 * @returns {Promise<srvcApplicationRoleContextCreateManyType>} - A Promise that resolves to the created applicationRoleContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcApplicationRoleContextCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.applicationRoleContext.createMany(query);
    let where = query.data;
    let applicationRoleContexts = await client.applicationRoleContext.findMany({
        where: where,
        include: include,
    });
    for (let applicationRoleContext of applicationRoleContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationRoleContext_" + applicationRoleContext.id, data: applicationRoleContext }]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.FUS]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.PSM]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.LHT]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.HLO]);
        }
    }
    return applicationRoleContexts;
}
exports.srvcApplicationRoleContextCreateMany = srvcApplicationRoleContextCreateMany;
/**
 * Deletes an applicationRoleContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationRoleContextDeleteArgs} query - An object containing information related to the applicationRoleContext to be deleted.
 * @returns {Promise<srvcApplicationRoleContextDeleteType>} - A Promise that resolves to the deleted applicationRoleContext if successful.
 * @throws {Error} - If the applicationRoleContext or associated entities are not found or the operation is not valid.
 */
async function srvcApplicationRoleContextDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationRoleContext = await client.applicationRoleContext.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "applicationRoleContext_" + applicationRoleContext.id }]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.FUS]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.PSM]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.LHT]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.HLO]);
    }
    return applicationRoleContext;
}
exports.srvcApplicationRoleContextDelete = srvcApplicationRoleContextDelete;
/**
 * Deletes an applicationRoleContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationRoleContextDeleteManyArgs} query - An object containing information related to the applicationRoleContext to be deleted.
 * @returns {Promise<srvcApplicationRoleContextDeleteManyType>} - A Promise that resolves to the deleted applicationRoleContext if successful.
 * @throws {Error} - If the applicationRoleContext or associated entities are not found or the operation is not valid.
 */
async function srvcApplicationRoleContextDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationRoleContexts = await client.applicationRoleContext.findMany({
        where: query.where,
        include: include,
    });
    await client.applicationRoleContext.deleteMany(query);
    for (let applicationRoleContext of applicationRoleContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "applicationRoleContext_" + applicationRoleContext.id }]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.FUS]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.PSM]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.LHT]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.HLO]);
        }
    }
    return applicationRoleContexts;
}
exports.srvcApplicationRoleContextDeleteMany = srvcApplicationRoleContextDeleteMany;
/**
 * Finds and retrieves an applicationRoleContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationRoleContextFindUniqueArgs} query - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationRoleContextRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.applicationRoleContext.findUnique(query);
}
exports.srvcApplicationRoleContextRead = srvcApplicationRoleContextRead;
/**
 * Finds and retrieves an applicationRoleContext from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadByIdType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationRoleContextReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let applicationRoleContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "applicationRoleContext_" + id }]);
        if (!applicationRoleContext[0]) {
            applicationRoleContext = await client.applicationRoleContext.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (applicationRoleContext) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationRoleContext_" + id, data: applicationRoleContext }]);
            }
            return applicationRoleContext;
        }
        else {
            if (applicationRoleContext[0]?.PSM?.id) {
                applicationRoleContext[0].PSM = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.PSM?.id);
            }
            if (applicationRoleContext[0]?.LHT?.id) {
                applicationRoleContext[0].LHT = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.LHT?.id);
            }
            if (applicationRoleContext[0]?.HLO?.id) {
                applicationRoleContext[0].HLO = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.HLO?.id);
            }
            if (applicationRoleContext[0]?.FUS?.id) {
                applicationRoleContext[0].FUS = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.FUS?.id);
            }
            return applicationRoleContext[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcApplicationRoleContextReadById = srvcApplicationRoleContextReadById;
/**
 * Finds and retrieves applicationRoleContexts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadManyByIdType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationRoleContextReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let applicationRoleContexts = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let applicationRoleContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "applicationRoleContext_" + id }]);
                if (!applicationRoleContext[0]) {
                    applicationRoleContext = await client.applicationRoleContext.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (applicationRoleContext) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationRoleContext_" + id, data: applicationRoleContext }]);
                    }
                    applicationRoleContexts.push(applicationRoleContext);
                }
                else {
                    if (applicationRoleContext[0]?.PSM?.id) {
                        applicationRoleContext[0].PSM = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.PSM?.id);
                    }
                    if (applicationRoleContext[0]?.LHT?.id) {
                        applicationRoleContext[0].LHT = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.LHT?.id);
                    }
                    if (applicationRoleContext[0]?.HLO?.id) {
                        applicationRoleContext[0].HLO = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.HLO?.id);
                    }
                    if (applicationRoleContext[0]?.FUS?.id) {
                        applicationRoleContext[0].FUS = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.FUS?.id);
                    }
                    applicationRoleContexts.push(applicationRoleContext[0]);
                }
            }
            else {
                applicationRoleContexts.push(null);
            }
        }));
        return applicationRoleContexts;
    }
    else {
        return [null];
    }
}
exports.srvcApplicationRoleContextReadManyById = srvcApplicationRoleContextReadManyById;
/**
 * Finds and retrieves first applicationRoleContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationRoleContextFindFirstArgs} query - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadFirstType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationRoleContextReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.applicationRoleContext.findFirst(query);
}
exports.srvcApplicationRoleContextReadFirst = srvcApplicationRoleContextReadFirst;
/**
 * Finds and retrieves first applicationRoleContext from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ApplicationRoleContextFindFirstOrThrowArgs} query - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadFirstorThrowType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationRoleContextReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.applicationRoleContext.findFirstOrThrow(query);
}
exports.srvcApplicationRoleContextReadFirstorThrow = srvcApplicationRoleContextReadFirstorThrow;
/**
 * Finds and retrieves applicationRoleContexts from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationRoleContextFindManyArgs} query - An object containing search criteria and options for applicationRoleContext retrieval.
 * @returns {Promise<srvcApplicationRoleContextReadManyType>} - A Promise that resolves to an array of applicationRoleContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationRoleContextReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.applicationRoleContext.findMany(query);
}
exports.srvcApplicationRoleContextReadMany = srvcApplicationRoleContextReadMany;
/**
 * Updates a applicationRoleContext in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationRoleContextUpdateArgs} query - An object containing information for updating the applicationRoleContext.
 * @returns {Promise<srvcApplicationRoleContextUpdateType>} - A Promise that resolves to the updated applicationRoleContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcApplicationRoleContextUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationRoleContext = await client.applicationRoleContext.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationRoleContext_" + applicationRoleContext.id, data: applicationRoleContext }]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.FUS]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.PSM]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.LHT]);
        (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.HLO]);
    }
    return applicationRoleContext;
}
exports.srvcApplicationRoleContextUpdate = srvcApplicationRoleContextUpdate;
/**
 * Updates applicationRoleContexts in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationRoleContextUpdateManyArgs} query - An object containing information for updating the applicationRoleContext.
 * @returns {Promise<srvcApplicationRoleContextUpdateManyType>} - A Promise that resolves to the updated applicationRoleContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcApplicationRoleContextUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.applicationRoleContext.updateMany(query);
    let applicationRoleContexts = await client.applicationRoleContext.findMany({
        where: query.where,
        include: include,
    });
    for (let applicationRoleContext of applicationRoleContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationRoleContext_" + applicationRoleContext.id, data: applicationRoleContext }]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.FUS]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.PSM]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.LHT]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.HLO]);
        }
    }
    return applicationRoleContexts;
}
exports.srvcApplicationRoleContextUpdateMany = srvcApplicationRoleContextUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvblJvbGVDb250ZXh0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hcHBsaWNhdGlvblJvbGVDb250ZXh0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUE4RztBQUM5RyxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBeUNyQyxtREFBbUQ7QUFDbkQsaUJBQWlCO0FBQ2pCLGNBQWM7QUFDZCxjQUFjO0FBQ2QsY0FBYztBQUNkLGNBQWM7QUFFZCxJQUFJLE9BQU8sR0FBRztJQUNiLFFBQVEsRUFBRTtRQUNULE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsS0FBSyxFQUFFLElBQUk7WUFDWCxXQUFXLEVBQUUsSUFBSTtZQUNqQixjQUFjLEVBQUUsSUFBSTtZQUNwQixNQUFNLEVBQUUsSUFBSTtZQUNaLGVBQWUsRUFBRSxJQUFJO1lBQ3JCLE1BQU0sRUFBRSxJQUFJO1lBQ1osUUFBUSxFQUFFLElBQUk7WUFDZCxpQkFBaUIsRUFBRSxJQUFJO1NBQ3ZCO0tBQ0QsRUFBRSxNQUFNO0lBQ1QsR0FBRyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ2xCLEdBQUcsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUNsQixHQUFHLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDbEIsR0FBRyxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ2xCLENBQUM7QUFFRixTQUFnQix1Q0FBdUMsQ0FBQyx1QkFBOEI7SUFDckYsSUFBSSx1QkFBdUIsRUFBRSxDQUFDO1FBQzdCLHVCQUF1QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ3RDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsc0JBQXNCO3FCQUM3QixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFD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