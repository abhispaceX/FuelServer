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
    Account: {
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
    }, //{cud}
    FUS: {
        select: {
            id: true,
        },
    }, //{cud}
    HLO: {
        select: {
            id: true,
        },
    }, //{cud}
    LHT: {
        select: {
            id: true,
        },
    }, //{cud}
    PSM: {
        select: {
            id: true,
        },
    }, //{cud}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationAccessContext_" + applicationAccessContext.id, data: applicationAccessContext }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "applicationAccessContext_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationAccessContext_" + applicationAccessContext.id, data: applicationAccessContext }]);
        if (applicationAccessContext.Account)
            (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
        if (applicationAccessContext.FUS)
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
        if (applicationAccessContext.PSM)
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
        if (applicationAccessContext.LHT)
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
        if (applicationAccessContext.HLO)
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationAccessContext_" + applicationAccessContext.id, data: applicationAccessContext }]);
            if (applicationAccessContext.Account)
                (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
            if (applicationAccessContext.FUS)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
            if (applicationAccessContext.PSM)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
            if (applicationAccessContext.LHT)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
            if (applicationAccessContext.HLO)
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "applicationAccessContext_" + applicationAccessContext.id }]);
        if (applicationAccessContext.Account)
            (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
        if (applicationAccessContext.FUS)
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
        if (applicationAccessContext.PSM)
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
        if (applicationAccessContext.LHT)
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
        if (applicationAccessContext.HLO)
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "applicationAccessContext_" + applicationAccessContext.id }]);
            if (applicationAccessContext.Account)
                (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
            if (applicationAccessContext.FUS)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
            if (applicationAccessContext.PSM)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
            if (applicationAccessContext.LHT)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
            if (applicationAccessContext.HLO)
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
        let applicationAccessContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "applicationAccessContext_" + id }]);
        if (!applicationAccessContext[0]) {
            applicationAccessContext = await client.applicationAccessContext.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (applicationAccessContext) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationAccessContext_" + id, data: applicationAccessContext }]);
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
                let applicationAccessContext = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "applicationAccessContext_" + id }]);
                if (!applicationAccessContext[0]) {
                    applicationAccessContext = await client.applicationAccessContext.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (applicationAccessContext) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationAccessContext_" + id, data: applicationAccessContext }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationAccessContext_" + applicationAccessContext.id, data: applicationAccessContext }]);
        if (applicationAccessContext.Account)
            (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
        if (applicationAccessContext.FUS)
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
        if (applicationAccessContext.PSM)
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
        if (applicationAccessContext.LHT)
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
        if (applicationAccessContext.HLO)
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "applicationAccessContext_" + applicationAccessContext.id, data: applicationAccessContext }]);
            if (applicationAccessContext.Account)
                (0, index_1.srvcAccountCacheByObject)([applicationAccessContext.Account]);
            if (applicationAccessContext.FUS)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.FUS]);
            if (applicationAccessContext.PSM)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.PSM]);
            if (applicationAccessContext.LHT)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.LHT]);
            if (applicationAccessContext.HLO)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.HLO]);
        }
    }
    return applicationAccessContexts;
}
exports.srvcApplicationAccessContextUpdateMany = srvcApplicationAccessContextUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvbkFjY2Vzc0NvbnRleHQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFwcGxpY2F0aW9uQWNjZXNzQ29udGV4dC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FPaUI7QUFDakIsa0RBQXNEO0FBQ3RELHNDQUFxQztBQThDckMscURBQXFEO0FBQ3JELGlCQUFpQjtBQUNqQixjQUFjO0FBQ2QsY0FBYztBQUNkLGNBQWM7QUFDZCxjQUFjO0FBRWQsSUFBSSxPQUFPLEdBQUc7SUFDYixPQUFPLEVBQUU7UUFDUixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLEtBQUssRUFBRSxJQUFJO1lBQ1gsV0FBVyxFQUFFLElBQUk7WUFDakIsY0FBYyxFQUFFLElBQUk7WUFDcEIsTUFBTSxFQUFFLElBQUk7WUFDWixlQUFlLEVBQUUsSUFBSTtZQUNyQixNQUFNLEVBQUUsSUFBSTtZQUNaLFFBQVEsRUFBRSxJQUFJO1lBQ2QsaUJBQWlCLEVBQUUsSUFBSTtTQUN2QjtLQUNELEVBQUUsT0FBTztJQUNWLEdBQUcsRUFBRTtRQUNKLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1NBQ1I7S0FDRCxFQUFFLE9BQU87SUFDVixHQUFHLEVBQUU7UUFDSixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtTQUNSO0tBQ0QsRUFBRSxPQUFPO0lBQ1YsR0FBRyxFQUFFO1FBQ0osTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7U0FDUjtLQUNELEVBQUUsT0FBTztJQUNWLEdBQUcsRUFBRTtRQUNKLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1NBQ1I7S0FDRCxFQUFFLE9BQU87Q0FDVixDQUFDO0FBRUYsU0FBZ0IseUNBQXlDLENBQUMseUJBQWdDO0lBQ3pGLElBQUkseUJBQXlCLEVBQUUsQ0FBQztRQUMvQix5QkFBeUIsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN4QyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLHdCQUF3QjtxQkFDL0IsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsd0JBQXdCLEVBQUUsRUFBRTtvQkFDbEMsSUFBSSx3QkFBd0I7d0JBQzNCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSwyQkFBMkIsR0FBRyx3QkFBd0IsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLHdCQUF3QixFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDM0gsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLDJCQUEyQixHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQy9FLENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFuQkQsOEZBbUJDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGtDQUFrQyxDQUN2RCxLQUF3RCxFQUN4RCxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLHdCQUF3QixHQUFHLE1BQU0sTUFBTSxDQUFDLHdCQUF3QixDQUFDLE1BQU0sQ0FBQztRQUMzRSxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDO1FBQ2pCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSwyQkFBMkIsR0FBRyx3QkFBd0IsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLHdCQUF3QixFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQy9ILElBQUksd0JBQXdCLENBQUMsT0FBTztZQUFFLElBQUEsZ0NBQXdCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDO1FBQ25HLElBQUksd0JBQXdCLENBQUMsR0FBRztZQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1FBQ2pHLElBQUksd0JBQXdCLENBQUMsR0FBRztZQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1FBQ2pHLElBQUksd0JBQXdCLENBQUMsR0FBRztZQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1FBQ2pHLElBQUksd0JBQXdCLENBQUMsR0FBRztZQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO0lBQ2xHLENBQUM7SUFDRCxPQUFPLHdCQUF3QixDQUFDO0FBQ2pDLENBQUM7QUFsQkQsZ0ZBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHNDQUFzQyxDQUMzRCxLQUE0RCxFQUM1RCxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxNQUFNLE1BQU0sQ0FBQyx3QkFBd0IsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDeEQsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFDLElBQUksQ0FBQztJQUM1QixJQUFJLHlCQUF5QixHQUFHLE1BQU0sTUFBTSxDQUFDLHdCQUF3QixDQUFDLFFBQVEsQ0FBQztRQUM5RSxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILEtBQUssSUFBSSx3QkFBd0IsSUFBSSx5QkFBeUIsRUFBRSxDQUFDO1FBQ2hFLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNqQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsMkJBQTJCLEdBQUcsd0JBQXdCLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSx3QkFBd0IsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUMvSCxJQUFJLHdCQUF3QixDQUFDLE9BQU87Z0JBQUUsSUFBQSxnQ0FBd0IsRUFBQyxDQUFDLHdCQUF3QixDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUM7WUFDbkcsSUFBSSx3QkFBd0IsQ0FBQyxHQUFHO2dCQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1lBQ2pHLElBQUksd0JBQXdCLENBQUMsR0FBRztnQkFBRSxJQUFBLHNDQUE4QixFQUFDLENBQUMsd0JBQXdCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQztZQUNqRyxJQUFJLHdCQUF3QixDQUFDLEdBQUc7Z0JBQUUsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7WUFDakcsSUFBSSx3QkFBd0IsQ0FBQyxHQUFHO2dCQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1FBQ2xHLENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyx5QkFBeUIsQ0FBQztBQUNsQyxDQUFDO0FBdEJELHdGQXNCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxrQ0FBa0MsQ0FDdkQsS0FBd0QsRUFDeEQsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSx3QkFBd0IsR0FBRyxNQUFNLE1BQU0sQ0FBQyx3QkFBd0IsQ0FBQyxNQUFNLENBQUM7UUFDM0UsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztRQUNqQixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsMkJBQTJCLEdBQUcsd0JBQXdCLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQ2hHLElBQUksd0JBQXdCLENBQUMsT0FBTztZQUFFLElBQUEsZ0NBQXdCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDO1FBQ25HLElBQUksd0JBQXdCLENBQUMsR0FBRztZQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1FBQ2pHLElBQUksd0JBQXdCLENBQUMsR0FBRztZQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1FBQ2pHLElBQUksd0JBQXdCLENBQUMsR0FBRztZQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1FBQ2pHLElBQUksd0JBQXdCLENBQUMsR0FBRztZQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO0lBQ2xHLENBQUM7SUFDRCxPQUFPLHdCQUF3QixDQUFDO0FBQ2pDLENBQUM7QUFsQkQsZ0ZBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHNDQUFzQyxDQUMzRCxLQUE0RCxFQUM1RCxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLHlCQUF5QixHQUFHLE1BQU0sTUFBTSxDQUFDLHdCQUF3QixDQUFDLFFBQVEsQ0FBQztRQUM5RSxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsTUFBTSxNQUFNLENBQUMsd0JBQXdCLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3hELEtBQUssSUFBSSx3QkFBd0IsSUFBSSx5QkFBeUIsRUFBRSxDQUFDO1FBQ2hFLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNqQixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsMkJBQTJCLEdBQUcsd0JBQXdCLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ2hHLElBQUksd0JBQXdCLENBQUMsT0FBTztnQkFBRSxJQUFBLGdDQUF3QixFQUFDLENBQUMsd0JBQXdCLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztZQUNuRyxJQUFJLHdCQUF3QixDQUFDLEdBQUc7Z0JBQUUsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7WUFDakcsSUFBSSx3QkFBd0IsQ0FBQyxHQUFHO2dCQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1lBQ2pHLElBQUksd0JBQXdCLENBQUMsR0FBRztnQkFBRSxJQUFBLHNDQUE4QixFQUFDLENBQUMsd0JBQXdCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQztZQUNqRyxJQUFJLHdCQUF3QixDQUFDLEdBQUc7Z0JBQUUsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7UUFDbEcsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLHlCQUF5QixDQUFDO0FBQ2xDLENBQUM7QUFyQkQsd0ZBcUJDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGdDQUFnQyxDQUNyRCxLQUE0RCxFQUM1RCxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLHdCQUF3QixDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNoRSxDQUFDO0FBTkQsNEVBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsb0NBQW9DLENBQ3pELEVBQVUsRUFDVixVQUFzQztJQUV0QyxJQUFJLEVBQUUsRUFBRSxDQUFDO1FBQ1IsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7UUFDaEQsSUFBSSx3QkFBd0IsR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSwyQkFBMkIsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDL0csSUFBSSxDQUFDLHdCQUF3QixDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDbEMsd0JBQXdCLEdBQUcsTUFBTSxNQUFNLENBQUMsd0JBQXdCLENBQUMsVUFBVSxDQUFDO2dCQUMzRSxLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLEVBQUU7aUJBQ047Z0JBQ0QsT0FBTyxFQUFFLE9BQU87YUFDaEIsQ0FBQyxDQUFDO1lBQ0gsSUFBSSx3QkFBd0IsRUFBRSxDQUFDO2dCQUM5QixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsMkJBQTJCLEdBQUcsRUFBRSxFQUFFLElBQUksRUFBRSx3QkFBd0IsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUN2RyxDQUFDO1lBQ0QsT0FBTyx3QkFBd0IsQ0FBQztRQUNqQyxDQUFDO2FBQU0sQ0FBQztZQUNQLElBQUksd0JBQXdCLENBQUMsQ0FBQyxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUMxQyx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLEdBQUcsTUFBTSxJQUFBLGlDQUF5QixFQUFDLHdCQUF3QixDQUFDLENBQUMsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLENBQUMsQ0FBQztZQUN6RyxDQUFDO1lBQ0QsSUFBSSx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQzFDLHdCQUF3QixDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsR0FBRyxNQUFNLElBQUEsaUNBQXlCLEVBQUMsd0JBQXdCLENBQUMsQ0FBQyxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQ3pHLENBQUM7WUFDRCxJQUFJLHdCQUF3QixDQUFDLENBQUMsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDMUMsd0JBQXdCLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxHQUFHLE1BQU0sSUFBQSxpQ0FBeUIsRUFBQyx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUM7WUFDekcsQ0FBQztZQUNELElBQUksd0JBQXdCLENBQUMsQ0FBQyxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUMxQyx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLEdBQUcsTUFBTSxJQUFBLGlDQUF5QixFQUFDLHdCQUF3QixDQUFDLENBQUMsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLENBQUMsQ0FBQztZQUN6RyxDQUFDO1lBQ0QsT0FBTyx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNwQyxDQUFDO0lBQ0YsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLElBQUksQ0FBQztJQUNiLENBQUM7QUFDRixDQUFDO0FBcENELG9GQW9DQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx3Q0FBd0MsQ0FDN0QsR0FBYSxFQUNiLFVBQXNDO0lBRXRDLElBQUksR0FBRyxJQUFJLEdBQUcsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7UUFDM0IsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7UUFDaEQsSUFBSSx5QkFBeUIsR0FBUSxFQUFFLENBQUM7UUFDeEMsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUNoQixHQUFHLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRTtZQUNwQixJQUFJLEVBQUUsRUFBRSxDQUFDO2dCQUNSLElBQUksd0JBQXdCLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsMkJBQTJCLEdBQUcsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUMvRyxJQUFJLENBQUMsd0JBQXdCLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDbEMsd0JBQXdCLEdBQUcsTUFBTSxNQUFNLENBQUMsd0JBQXdCLENBQUMsVUFBVSxDQUFDO3dCQUMzRSxLQUFLLEVBQUU7NEJBQ04sRUFBRSxFQUFFLEVBQUU7eUJBQ047d0JBQ0QsT0FBTyxFQUFFLE9BQU87cUJBQ2hCLENBQUMsQ0FBQztvQkFDSCxJQUFJLHdCQUF3QixFQUFFLENBQUM7d0JBQzlCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSwyQkFBMkIsR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLHdCQUF3QixFQUFFLENBQUMsQ0FBQyxDQUFDO29CQUN2RyxDQUFDO29CQUNELHlCQUF5QixDQUFDLElBQUksQ0FBQyx3QkFBd0IsQ0FBQyxDQUFDO2dCQUMxRCxDQUFDO3FCQUFNLENBQUM7b0JBQ1AsSUFBSSx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUFFLENBQUM7d0JBQzFDLHdCQUF3QixDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsR0FBRyxNQUFNLElBQUEsaUNBQXlCLEVBQUMsd0JBQXdCLENBQUMsQ0FBQyxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDO29CQUN6RyxDQUFDO29CQUNELElBQUksd0JBQXdCLENBQUMsQ0FBQyxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxDQUFDO3dCQUMxQyx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLEdBQUcsTUFBTSxJQUFBLGlDQUF5QixFQUFDLHdCQUF3QixDQUFDLENBQUMsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLENBQUMsQ0FBQztvQkFDekcsQ0FBQztvQkFDRCxJQUFJLHdCQUF3QixDQUFDLENBQUMsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQUUsQ0FBQzt3QkFDMUMsd0JBQXdCLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxHQUFHLE1BQU0sSUFBQSxpQ0FBeUIsRUFBQyx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUM7b0JBQ3pHLENBQUM7b0JBQ0QsSUFBSSx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsRUFBRSxHQUFHLEVBQUUsRUFBRSxFQUFFLENBQUM7d0JBQzFDLHdCQUF3QixDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsR0FBRyxNQUFNLElBQUEsaUNBQXlCLEVBQUMsd0JBQXdCLENBQUMsQ0FBQyxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDO29CQUN6RyxDQUFDO29CQUNELHlCQUF5QixDQUFDLElBQUksQ0FBQyx3QkFBd0IsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUM3RCxDQUFDO1lBQ0YsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLHlCQUF5QixDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUN0QyxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQ0YsQ0FBQztRQUNGLE9BQU8seUJBQXlCLENBQUM7SUFDbEMsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDZixDQUFDO0FBQ0YsQ0FBQztBQTlDRCw0RkE4Q0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUNBQXFDLENBQzFELEtBQTJELEVBQzNELFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsd0JBQXdCLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQy9ELENBQUM7QUFORCxzRkFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSw0Q0FBNEMsQ0FDakUsS0FBa0UsRUFDbEUsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyx3QkFBd0IsQ0FBQyxnQkFBZ0IsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUN0RSxDQUFDO0FBTkQsb0dBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsb0NBQW9DLENBQ3pELEtBQTBELEVBQzFELFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsd0JBQXdCLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzlELENBQUM7QUFORCxvRkFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxrQ0FBa0MsQ0FDdkQsS0FBd0QsRUFDeEQsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSx3QkFBd0IsR0FBRyxNQUFNLE1BQU0sQ0FBQyx3QkFBd0IsQ0FBQyxNQUFNLENBQUM7UUFDM0UsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLDJCQUEyQixHQUFHLHdCQUF3QixDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsd0JBQXdCLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDL0gsSUFBSSx3QkFBd0IsQ0FBQyxPQUFPO1lBQUUsSUFBQSxnQ0FBd0IsRUFBQyxDQUFDLHdCQUF3QixDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUM7UUFDbkcsSUFBSSx3QkFBd0IsQ0FBQyxHQUFHO1lBQUUsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7UUFDakcsSUFBSSx3QkFBd0IsQ0FBQyxHQUFHO1lBQUUsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7UUFDakcsSUFBSSx3QkFBd0IsQ0FBQyxHQUFHO1lBQUUsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7UUFDakcsSUFBSSx3QkFBd0IsQ0FBQyxHQUFHO1lBQUUsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7SUFDbEcsQ0FBQztJQUNELE9BQU8sd0JBQXdCLENBQUM7QUFDakMsQ0FBQztBQW5CRCxnRkFtQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsc0NBQXNDLENBQzNELEtBQTRELEVBQzVELFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLHdCQUF3QixDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN4RCxJQUFJLHlCQUF5QixHQUFHLE1BQU0sTUFBTSxDQUFDLHdCQUF3QixDQUFDLFFBQVEsQ0FBQztRQUM5RSxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLHdCQUF3QixJQUFJLHlCQUF5QixFQUFFLENBQUM7UUFDaEUsSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDO1lBQ2pCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSwyQkFBMkIsR0FBRyx3QkFBd0IsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLHdCQUF3QixFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQy9ILElBQUksd0JBQXdCLENBQUMsT0FBTztnQkFBRSxJQUFBLGdDQUF3QixFQUFDLENBQUMsd0JBQXdCLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztZQUNuRyxJQUFJLHdCQUF3QixDQUFDLEdBQUc7Z0JBQUUsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7WUFDakcsSUFBSSx3QkFBd0IsQ0FBQyxHQUFHO2dCQUFFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyx3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDO1lBQ2pHLElBQUksd0JBQXdCLENBQUMsR0FBRztnQkFBRSxJQUFBLHNDQUE4QixFQUFDLENBQUMsd0JBQXdCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQztZQUNqRyxJQUFJLHdCQUF3QixDQUFDLEdBQUc7Z0JBQUUsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7UUFDbEcsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLHlCQUF5QixDQUFDO0FBQ2xDLENBQUM7QUFyQkQsd0ZBcUJDIn0=