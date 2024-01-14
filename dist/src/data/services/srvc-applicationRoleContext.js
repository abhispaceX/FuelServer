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
    Accounts: true,
    FUS: true,
    HLO: true,
    LHT: true,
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: applicationRoleContext.id, data: applicationRoleContext }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: applicationRoleContext.id, data: applicationRoleContext }]);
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
        include: include
    });
    for (let applicationRoleContext of applicationRoleContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: applicationRoleContext.id, data: applicationRoleContext }]);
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
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: applicationRoleContext.id }]);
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
        include: include
    });
    await client.applicationRoleContext.deleteMany(query);
    for (let applicationRoleContext of applicationRoleContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: applicationRoleContext.id }]);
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationRoleContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!applicationRoleContext[0]) {
        applicationRoleContext = await client.applicationRoleContext.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (applicationRoleContext) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: applicationRoleContext }]);
        }
        return applicationRoleContext;
    }
    else {
        applicationRoleContext[0].PSM = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.PSM?.id);
        applicationRoleContext[0].LHT = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.LHT?.id);
        applicationRoleContext[0].HLO = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.HLO?.id);
        applicationRoleContext[0].FUS = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.FUS?.id);
        return applicationRoleContext[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationRoleContexts = [];
    await Promise.all(ids.map(async (id) => {
        let applicationRoleContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!applicationRoleContext[0]) {
            applicationRoleContext = await client.applicationRoleContext.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (applicationRoleContext) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: applicationRoleContext }]);
            }
            applicationRoleContexts.push(applicationRoleContext);
        }
        else {
            applicationRoleContext[0].PSM = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.PSM?.id);
            applicationRoleContext[0].LHT = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.LHT?.id);
            applicationRoleContext[0].HLO = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.HLO?.id);
            applicationRoleContext[0].FUS = await (0, index_1.srvcRoleReadById)(applicationRoleContext[0]?.FUS?.id);
            applicationRoleContexts.push(applicationRoleContext[0]);
        }
    }));
    return applicationRoleContexts;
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
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: applicationRoleContext.id, data: applicationRoleContext }]);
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
        include: include
    });
    for (let applicationRoleContext of applicationRoleContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: applicationRoleContext.id, data: applicationRoleContext }]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.FUS]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.PSM]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.LHT]);
            (0, index_1.srvcRoleCacheByObject)([applicationRoleContext.HLO]);
        }
    }
    return applicationRoleContexts;
}
exports.srvcApplicationRoleContextUpdateMany = srvcApplicationRoleContextUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvblJvbGVDb250ZXh0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hcHBsaWNhdGlvblJvbGVDb250ZXh0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUF1SDtBQUN2SCxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBcUJyQyxtREFBbUQ7QUFDbkQsaUJBQWlCO0FBQ2pCLGNBQWM7QUFDZCxjQUFjO0FBQ2QsY0FBYztBQUNkLGNBQWM7QUFFZCxJQUFJLE9BQU8sR0FBRztJQUNiLFFBQVEsRUFBRSxJQUFJO0lBQ2QsR0FBRyxFQUFFLElBQUk7SUFDVCxHQUFHLEVBQUUsSUFBSTtJQUNULEdBQUcsRUFBRSxJQUFJO0lBQ1QsR0FBRyxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ2xCLENBQUE7QUFFRCxTQUFnQix1Q0FBdUMsQ0FBQyx1QkFBNkQ7SUFDcEgsSUFBSSx1QkFBdUIsRUFBRTtRQUM1Qix1QkFBdUIsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFxQyxFQUFFLEVBQUU7WUFDckUsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFO2dCQUNWLGlCQUFRLENBQUMsc0JBQXNCO3FCQUM3QixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxzQkFBc0IsRUFBRSxFQUFFO29CQUNoQyxJQUFJLHNCQUFzQjt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsc0JBQXNCLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxzQkFBc0IsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3BILElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxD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