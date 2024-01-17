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
    Account: true, //{cud}
    FUS: true, //{cud}
    HLO: true, //{cud}
    LHT: true, //{cud}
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
        include: include,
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
        include: include,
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
        include: include,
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
        include: include,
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let applicationAccessContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!applicationAccessContext[0]) {
            applicationAccessContext = await client.applicationAccessContext.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (applicationAccessContext) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: applicationAccessContext }]);
            }
            return applicationAccessContext;
        }
        else {
            if (applicationAccessContext[0]?.PSM?.id) {
                applicationAccessContext[0].PSM = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.PSM?.id);
            }
            if (applicationAccessContext[0]?.LHT?.id) {
                applicationAccessContext[0].LHT = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.LHT?.id);
            }
            if (applicationAccessContext[0]?.HLO?.id) {
                applicationAccessContext[0].HLO = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.HLO?.id);
            }
            if (applicationAccessContext[0]?.FUS?.id) {
                applicationAccessContext[0].FUS = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.FUS?.id);
            }
            return applicationAccessContext[0];
        }
    }
    else {
        return null;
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let applicationAccessContexts = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let applicationAccessContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!applicationAccessContext[0]) {
                    applicationAccessContext = await client.applicationAccessContext.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (applicationAccessContext) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: applicationAccessContext }]);
                    }
                    applicationAccessContexts.push(applicationAccessContext);
                }
                else {
                    if (applicationAccessContext[0]?.PSM?.id) {
                        applicationAccessContext[0].PSM = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.PSM?.id);
                    }
                    if (applicationAccessContext[0]?.LHT?.id) {
                        applicationAccessContext[0].LHT = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.LHT?.id);
                    }
                    if (applicationAccessContext[0]?.HLO?.id) {
                        applicationAccessContext[0].HLO = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.HLO?.id);
                    }
                    if (applicationAccessContext[0]?.FUS?.id) {
                        applicationAccessContext[0].FUS = await (0, index_1.srvcAccessContextReadById)(applicationAccessContext[0]?.FUS?.id);
                    }
                    applicationAccessContexts.push(applicationAccessContext[0]);
                }
            }
            else {
                applicationAccessContexts.push(null);
            }
        }));
        return applicationAccessContexts;
    }
    else {
        return [null];
    }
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
        include: include,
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
        include: include,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvbkFjY2Vzc0NvbnRleHQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFwcGxpY2F0aW9uQWNjZXNzQ29udGV4dC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBeUk7QUFDekksa0RBQXNEO0FBQ3RELHNDQUFxQztBQWtDckMscURBQXFEO0FBQ3JELGlCQUFpQjtBQUNqQixjQUFjO0FBQ2QsY0FBYztBQUNkLGNBQWM7QUFDZCxjQUFjO0FBRWQsSUFBSSxPQUFPLEdBQUc7SUFDYixPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDdEIsR0FBRyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ2xCLEdBQUcsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUNsQixHQUFHLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDbEIsR0FBRyxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ2xCLENBQUM7QUFFRixTQUFnQix5Q0FBeUMsQ0FBQyx5QkFBaUU7SUFDMUgsSUFBSSx5QkFBeUIsRUFBRSxDQUFDO1FBQy9CLHlCQUF5QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXVDLEVBQUUsRUFBRTtZQUN6RSxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLHdCQUF3QjtxQkFDL0IsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsd0JBQXdCLEVBQUUsRUFBRTtvQkFDbEMsSUFBSSx3QkFBd0I7d0JBQzNCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSx3QkFBd0IsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLHdCQUF3QixFQUFFLENBQUMsQ0FBQyxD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