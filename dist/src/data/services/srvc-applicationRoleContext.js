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
    Accounts: true, //none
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvblJvbGVDb250ZXh0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hcHBsaWNhdGlvblJvbGVDb250ZXh0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUF1SDtBQUN2SCxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBcUJyQyxtREFBbUQ7QUFDbkQsaUJBQWlCO0FBQ2pCLGNBQWM7QUFDZCxjQUFjO0FBQ2QsY0FBYztBQUNkLGNBQWM7QUFFZCxJQUFJLE9BQU8sR0FBRztJQUNiLFFBQVEsRUFBRSxJQUFJLEVBQUUsTUFBTTtJQUN0QixHQUFHLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDbEIsR0FBRyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ2xCLEdBQUcsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUNsQixHQUFHLEVBQUUsSUFBSSxFQUFFLE9BQU87Q0FDbEIsQ0FBQTtBQUVELFNBQWdCLHVDQUF1QyxDQUFDLHVCQUE2RDtJQUNwSCxJQUFJLHVCQUF1QixFQUFFLENBQUM7UUFDN0IsdUJBQXVCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBcUMsRUFBRSxFQUFFO1lBQ3JFLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsc0JBQXNCO3FCQUM3QixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxzQkFBc0IsRUFBRSxFQUFFO29CQUNoQyxJQUFJLHNCQUFzQjt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsc0JBQXNCLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxzQkFBc0IsRUFBRSxDQUFDLENBQUMsQ0FBQzs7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