"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcApplicationAccessContextUpdateMany = exports.srvcApplicationAccessContextUpdate = exports.srvcApplicationAccessContextReadMany = exports.srvcApplicationAccessContextReadFirstorThrow = exports.srvcApplicationAccessContextReadFirst = exports.srvcApplicationAccessContextReadManyById = exports.srvcApplicationAccessContextReadById = exports.srvcApplicationAccessContextRead = exports.srvcApplicationAccessContextDeleteMany = exports.srvcApplicationAccessContextDelete = exports.srvcApplicationAccessContextCreateMany = exports.srvcApplicationAccessContextCreate = exports.srvcApplicationAccessContextCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//ApplicationAccessContext will have accurate data of
// Account: true,
// FUS: false,
// HLO: false,
// LHT: false,
// PSM: false,
let include = {
    Account: true,
    FUS: true,
    HLO: true,
    LHT: true,
    PSM: true, //{cud}
};
function srvcApplicationAccessContextCacheByObject(applicationAccessContexts) {
    if (applicationAccessContexts) {
        applicationAccessContexts.map((e) => {
            if (e?.id) {
                prisma_1.postgres.applicationAccessContext
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((applicationAccessContext) => {
                    if (applicationAccessContext)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: applicationAccessContext.id, data: applicationAccessContext }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcApplicationAccessContextCacheByObject = srvcApplicationAccessContextCacheByObject;
/**
 * Creates an applicationAccessContext and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationAccessContextCreateArgs} query - An object containing applicationAccessContext and account data.
 * @returns {Promise<srvcApplicationAccessContextCreateType>} - A Promise that resolves to the created applicationAccessContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcApplicationAccessContextCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationAccessContext = await client.applicationAccessContext.create({
        data: query.data,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: applicationAccessContext.id, data: applicationAccessContext }]);
        (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.HLO]);
    }
    return applicationAccessContext;
}
exports.srvcApplicationAccessContextCreate = srvcApplicationAccessContextCreate;
/**
 * Creates an applicationAccessContext and an associated account in a database.
 *
 * @param {postgresPrisma.ApplicationAccessContextCreateManyArgs} query - An object containing applicationAccessContext and account data.
 * @returns {Promise<srvcApplicationAccessContextCreateManyType>} - A Promise that resolves to the created applicationAccessContext.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcApplicationAccessContextCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.applicationAccessContext.createMany(query);
    let where = query.data;
    let applicationAccessContexts = await client.applicationAccessContext.findMany({
        where: where,
        include: include
    });
    for (let applicationAccessContext of applicationAccessContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: applicationAccessContext.id, data: applicationAccessContext }]);
            (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.HLO]);
        }
    }
    return applicationAccessContexts;
}
exports.srvcApplicationAccessContextCreateMany = srvcApplicationAccessContextCreateMany;
/**
 * Deletes an applicationAccessContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationAccessContextDeleteArgs} query - An object containing information related to the applicationAccessContext to be deleted.
 * @returns {Promise<srvcApplicationAccessContextDeleteType>} - A Promise that resolves to the deleted applicationAccessContext if successful.
 * @throws {Error} - If the applicationAccessContext or associated entities are not found or the operation is not valid.
 */
async function srvcApplicationAccessContextDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationAccessContext = await client.applicationAccessContext.delete({
        where: query.where,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: applicationAccessContext.id }]);
        (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.HLO]);
    }
    return applicationAccessContext;
}
exports.srvcApplicationAccessContextDelete = srvcApplicationAccessContextDelete;
/**
 * Deletes an applicationAccessContext, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ApplicationAccessContextDeleteManyArgs} query - An object containing information related to the applicationAccessContext to be deleted.
 * @returns {Promise<srvcApplicationAccessContextDeleteManyType>} - A Promise that resolves to the deleted applicationAccessContext if successful.
 * @throws {Error} - If the applicationAccessContext or associated entities are not found or the operation is not valid.
 */
async function srvcApplicationAccessContextDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationAccessContexts = await client.applicationAccessContext.findMany({
        where: query.where,
        include: include
    });
    await client.applicationAccessContext.deleteMany(query);
    for (let applicationAccessContext of applicationAccessContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: applicationAccessContext.id }]);
            (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.HLO]);
        }
    }
    return applicationAccessContexts;
}
exports.srvcApplicationAccessContextDeleteMany = srvcApplicationAccessContextDeleteMany;
/**
 * Finds and retrieves an applicationAccessContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationAccessContextFindUniqueArgs} query - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationAccessContextRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.applicationAccessContext.findUnique(query);
}
exports.srvcApplicationAccessContextRead = srvcApplicationAccessContextRead;
/**
 * Finds and retrieves an applicationAccessContext from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadByIdType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationAccessContextReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationAccessContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!applicationAccessContext[0]) {
        applicationAccessContext = await client.applicationAccessContext.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (applicationAccessContext) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: applicationAccessContext }]);
        }
        return applicationAccessContext;
    }
    else {
        applicationAccessContext[0].PSM = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.PSM?.id);
        applicationAccessContext[0].LHT = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.LHT?.id);
        applicationAccessContext[0].HLO = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.HLO?.id);
        applicationAccessContext[0].FUS = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.FUS?.id);
        return applicationAccessContext[0];
    }
}
exports.srvcApplicationAccessContextReadById = srvcApplicationAccessContextReadById;
/**
 * Finds and retrieves applicationAccessContexts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadManyByIdType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationAccessContextReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationAccessContexts = [];
    await Promise.all(ids.map(async (id) => {
        let applicationAccessContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!applicationAccessContext[0]) {
            applicationAccessContext = await client.applicationAccessContext.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (applicationAccessContext) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: applicationAccessContext }]);
            }
            applicationAccessContexts.push(applicationAccessContext);
        }
        else {
            applicationAccessContext[0].PSM = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.PSM?.id);
            applicationAccessContext[0].LHT = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.LHT?.id);
            applicationAccessContext[0].HLO = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.HLO?.id);
            applicationAccessContext[0].FUS = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.FUS?.id);
            applicationAccessContexts.push(applicationAccessContext[0]);
        }
    }));
    return applicationAccessContexts;
}
exports.srvcApplicationAccessContextReadManyById = srvcApplicationAccessContextReadManyById;
/**
 * Finds and retrieves first applicationAccessContext from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationAccessContextFindFirstArgs} query - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadFirstType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationAccessContextReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.applicationAccessContext.findFirst(query);
}
exports.srvcApplicationAccessContextReadFirst = srvcApplicationAccessContextReadFirst;
/**
 * Finds and retrieves first applicationAccessContext from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ApplicationAccessContextFindFirstOrThrowArgs} query - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadFirstorThrowType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationAccessContextReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.applicationAccessContext.findFirstOrThrow(query);
}
exports.srvcApplicationAccessContextReadFirstorThrow = srvcApplicationAccessContextReadFirstorThrow;
/**
 * Finds and retrieves applicationAccessContexts from a database based on specified criteria.
 *
 * @param {postgresPrisma.ApplicationAccessContextFindManyArgs} query - An object containing search criteria and options for applicationAccessContext retrieval.
 * @returns {Promise<srvcApplicationAccessContextReadManyType>} - A Promise that resolves to an array of applicationAccessContexts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcApplicationAccessContextReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.applicationAccessContext.findMany(query);
}
exports.srvcApplicationAccessContextReadMany = srvcApplicationAccessContextReadMany;
/**
 * Updates a applicationAccessContext in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationAccessContextUpdateArgs} query - An object containing information for updating the applicationAccessContext.
 * @returns {Promise<srvcApplicationAccessContextUpdateType>} - A Promise that resolves to the updated applicationAccessContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcApplicationAccessContextUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let applicationAccessContext = await client.applicationAccessContext.update({
        where: query.where,
        data: query.data,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: applicationAccessContext.id, data: applicationAccessContext }]);
        (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
        (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.HLO]);
    }
    return applicationAccessContext;
}
exports.srvcApplicationAccessContextUpdate = srvcApplicationAccessContextUpdate;
/**
 * Updates applicationAccessContexts in a database based on the provided data.
 *
 * @param {postgresPrisma.ApplicationAccessContextUpdateManyArgs} query - An object containing information for updating the applicationAccessContext.
 * @returns {Promise<srvcApplicationAccessContextUpdateManyType>} - A Promise that resolves to the updated applicationAccessContext if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcApplicationAccessContextUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.applicationAccessContext.updateMany(query);
    let applicationAccessContexts = await client.applicationAccessContext.findMany({
        where: query.where,
        include: include
    });
    for (let applicationAccessContext of applicationAccessContexts) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: applicationAccessContext.id, data: applicationAccessContext }]);
            (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.HLO]);
        }
    }
    return applicationAccessContexts;
}
exports.srvcApplicationAccessContextUpdateMany = srvcApplicationAccessContextUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvbkFjY2Vzc0NvbnRleHQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFwcGxpY2F0aW9uQWNjZXNzQ29udGV4dC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBeUk7QUFDekksa0RBQXNEO0FBQ3RELHNDQUFxQztBQXFCckMscURBQXFEO0FBQ3JELGlCQUFpQjtBQUNqQixjQUFjO0FBQ2QsY0FBYztBQUNkLGNBQWM7QUFDZCxjQUFjO0FBRWQsSUFBSSxPQUFPLEdBQUc7SUFDVixPQUFPLEVBQUUsSUFBSTtJQUNiLEdBQUcsRUFBRSxJQUFJO0lBQ1QsR0FBRyxFQUFFLElBQUk7SUFDVCxHQUFHLEVBQUUsSUFBSTtJQUNULEdBQUcsRUFBRSxJQUFJLEVBQUUsT0FBTztDQUNyQixDQUFBO0FBRUQsU0FBZ0IseUNBQXlDLENBQUMseUJBQWlFO0lBQzFILElBQUkseUJBQXlCLEVBQUU7UUFDOUIseUJBQXlCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBdUMsRUFBRSxFQUFFO1lBQ3pFLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRTtnQkFDVixpQkFBUSxDQUFDLHdCQUF3QjtxQkFDL0IsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsd0JBQXdCLEVBQUUsRUFBRTtvQkFDbEMsSUFBSSx3QkFBd0I7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLHdCQUF3QixDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsd0JBQXdCLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUMxSCxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVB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