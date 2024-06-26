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
            userId: true,
            applicationAccessContextId: true,
            provider: true,
            providerAccountId: true,
        },
    }, //{cud}
    AccessContexts: true, //{cud}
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
                        (0, mw_cache_1.handleCacheData)("Write", [
                            { key: "applicationAccessContext_" + applicationAccessContext.id, data: applicationAccessContext },
                        ]);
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
        if (applicationAccessContext.AccessContexts)
            (0, index_1.srvcAccessContextCacheByObject)(applicationAccessContext.AccessContexts);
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
            if (applicationAccessContext.AccessContexts)
                (0, index_1.srvcAccessContextCacheByObject)(applicationAccessContext.AccessContexts);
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
        if (applicationAccessContext.AccessContexts)
            (0, index_1.srvcAccessContextCacheByObject)(applicationAccessContext.AccessContexts);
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
            if (applicationAccessContext.AccessContexts)
                (0, index_1.srvcAccessContextCacheByObject)(applicationAccessContext.AccessContexts);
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
            if (applicationAccessContext[0]?.AccessContexts?.id) {
                let accessContexts = [];
                applicationAccessContext[0]?.AccessContexts.map(async (accessContext) => {
                    accessContext = await (0, index_1.srvcAccessContextReadById)(accessContext?.id);
                    accessContexts.push(accessContext);
                });
                applicationAccessContext[0].AccessContexts = accessContexts;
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
                    if (applicationAccessContext[0]?.AccessContexts?.id) {
                        let accessContexts = [];
                        applicationAccessContext[0]?.AccessContexts.map(async (accessContext) => {
                            accessContext = await (0, index_1.srvcAccessContextReadById)(accessContext?.id);
                            accessContexts.push(accessContext);
                        });
                        applicationAccessContext[0].AccessContexts = accessContexts;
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
        if (applicationAccessContext.AccessContexts)
            (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.AccessContexts]);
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
            if (applicationAccessContext.AccessContexts)
                (0, index_1.srvcAccessContextCacheByObject)([applicationAccessContext.AccessContexts]);
        }
    }
    return applicationAccessContexts;
}
exports.srvcApplicationAccessContextUpdateMany = srvcApplicationAccessContextUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvbkFjY2Vzc0NvbnRleHQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFwcGxpY2F0aW9uQWNjZXNzQ29udGV4dC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FNaUI7QUFDakIsa0RBQXNEO0FBQ3RELHNDQUFxQztBQThCckMscURBQXFEO0FBQ3JELGlCQUFpQjtBQUNqQixjQUFjO0FBQ2QsY0FBYztBQUNkLGNBQWM7QUFDZCxjQUFjO0FBRWQsSUFBSSxPQUFPLEdBQUc7SUFDYixPQUFPLEVBQUU7UUFDUixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLEtBQUssRUFBRSxJQUFJO1lBQ1gsV0FBVyxFQUFFLElBQUk7WUFDakIsTUFBTSxFQUFFLElBQUk7WUFDWiwwQkFBMEIsRUFBRSxJQUFJO1lBQ2hDLFFBQVEsRUFBRSxJQUFJO1lBQ2QsaUJBQWlCLEVBQUUsSUFBSTtTQUN2QjtLQUNELEVBQUUsT0FBTztJQUNWLGNBQWMsRUFBRSxJQUFJLEVBQUUsT0FBTztDQUM3QixDQUFDO0FBRUYsU0FBZ0IseUNBQXlDLENBQUMseUJBQWdDO0lBQ3pGLElBQUkseUJBQXlCLEVBQUUsQ0FBQztRQUMvQix5QkFBeUIsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN4QyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLHdCQUF3QjtxQkFDL0IsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsd0JBQXdCLEVBQUUsRUFBRTtvQkFDbEMsSUFBSSx3QkFBd0I7d0JBQzNCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUU7NEJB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