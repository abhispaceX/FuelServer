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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvbkFjY2Vzc0NvbnRleHQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFwcGxpY2F0aW9uQWNjZXNzQ29udGV4dC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBeUk7QUFDekksa0RBQXNEO0FBQ3RELHNDQUFxQztBQXFCckMscURBQXFEO0FBQ3JELGlCQUFpQjtBQUNqQixjQUFjO0FBQ2QsY0FBYztBQUNkLGNBQWM7QUFDZCxjQUFjO0FBRWQsSUFBSSxPQUFPLEdBQUc7SUFDVixPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDdEIsR0FBRyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ2xCLEdBQUcsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUNsQixHQUFHLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDbEIsR0FBRyxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ3JCLENBQUE7QUFFRCxTQUFnQix5Q0FBeUMsQ0FBQyx5QkFBaUU7SUFDMUgsSUFBSSx5QkFBeUIsRUFBRSxDQUFDO1FBQy9CLHlCQUF5QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXVDLEVBQUUsRUFBRTtZQUN6RSxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLHdCQUF3QjtxQkFDL0IsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsd0JBQXdCLEVBQUUsRUFBRTtvQkFDbEMsSUFBSSx3QkFBd0I7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLHdCQUF3QixDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsd0JBQXdCLEVBQUUsQ0FBQyxDQUFDLENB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