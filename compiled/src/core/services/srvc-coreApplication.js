"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcCoreApplicationUpdateMany = exports.srvcCoreApplicationUpdate = exports.srvcCoreApplicationReadMany = exports.srvcCoreApplicationReadFirstorThrow = exports.srvcCoreApplicationReadFirst = exports.srvcCoreApplicationReadManyById = exports.srvcCoreApplicationReadById = exports.srvcCoreApplicationRead = exports.srvcCoreApplicationDeleteMany = exports.srvcCoreApplicationDelete = exports.srvcCoreApplicationCreateMany = exports.srvcCoreApplicationCreate = exports.srvcCoreApplicationCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Organization: true,
    Nodes: true,
};
function srvcCoreApplicationCacheByObject(coreApplications) {
    if (coreApplications) {
        coreApplications.map((e) => {
            if (e?.id) {
                prisma_1.postgres.coreApplication
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((coreApplication) => {
                    if (coreApplication)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "coreApplication_" + coreApplication.id, data: coreApplication }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "coreApplication_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcCoreApplicationCacheByObject = srvcCoreApplicationCacheByObject;
/**
 * Creates an coreApplication and an associated account in a database.
 *
 * @param {postgresPrisma.CoreApplicationCreateArgs} query - An object containing coreApplication and account data.
 * @returns {Promise<srvcCoreApplicationCreateType>} - A Promise that resolves to the created coreApplication.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcCoreApplicationCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let coreApplication = await client.coreApplication.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "coreApplication_" + coreApplication.id, data: coreApplication }]);
        (0, index_1.srvcOrganizationCacheByObject)([coreApplication.Organization]);
    }
    return coreApplication;
}
exports.srvcCoreApplicationCreate = srvcCoreApplicationCreate;
/**
 * Creates an coreApplication and an associated account in a database.
 *
 * @param {postgresPrisma.CoreApplicationCreateManyArgs} query - An object containing coreApplication and account data.
 * @returns {Promise<srvcCoreApplicationCreateManyType>} - A Promise that resolves to the created coreApplication.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcCoreApplicationCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.coreApplication.createMany(query);
    let where = query.data;
    let coreApplications = await client.coreApplication.findMany({
        where: where,
        include: include,
    });
    if (!postgresTx) {
        coreApplications.map((coreApplication) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "coreApplication_" + coreApplication.id, data: coreApplication }]);
            (0, index_1.srvcOrganizationCacheByObject)([coreApplication.Organization]);
        });
    }
    return coreApplications;
}
exports.srvcCoreApplicationCreateMany = srvcCoreApplicationCreateMany;
/**
 * Deletes an coreApplication, its associated accounts, coreApplications, and projects from the database.
 *
 * @param {postgresPrisma.CoreApplicationDeleteArgs} query - An object containing information related to the coreApplication to be deleted.
 * @returns {Promise<srvcCoreApplicationDeleteType>} - A Promise that resolves to the deleted coreApplication if successful.
 * @throws {Error} - If the coreApplication or associated entities are not found or the operation is not valid.
 */
async function srvcCoreApplicationDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let coreApplication = await client.coreApplication.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "coreApplication_" + coreApplication.id }]);
        (0, index_1.srvcOrganizationCacheByObject)([coreApplication.Organization]);
    }
    return coreApplication;
}
exports.srvcCoreApplicationDelete = srvcCoreApplicationDelete;
/**
 * Deletes an coreApplication, its associated accounts, coreApplications, and projects from the database.
 *
 * @param {postgresPrisma.CoreApplicationDeleteManyArgs} query - An object containing information related to the coreApplication to be deleted.
 * @returns {Promise<srvcCoreApplicationDeleteManyType>} - A Promise that resolves to the deleted coreApplication if successful.
 * @throws {Error} - If the coreApplication or associated entities are not found or the operation is not valid.
 */
async function srvcCoreApplicationDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let coreApplications = await client.coreApplication.findMany({
        where: query.where,
        include: include,
    });
    await client.coreApplication.deleteMany(query);
    if (!postgresTx) {
        coreApplications.map((coreApplication) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "coreApplication_" + coreApplication.id }]);
            (0, index_1.srvcOrganizationCacheByObject)([coreApplication.Organization]);
        });
    }
    return coreApplications;
}
exports.srvcCoreApplicationDeleteMany = srvcCoreApplicationDeleteMany;
/**
 * Finds and retrieves an coreApplication from a database based on specified criteria.
 *
 * @param {postgresPrisma.CoreApplicationFindUniqueArgs} query - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCoreApplicationRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.coreApplication.findUnique(query);
}
exports.srvcCoreApplicationRead = srvcCoreApplicationRead;
/**
 * Finds and retrieves an coreApplication from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadByIdType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCoreApplicationReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let coreApplication = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "coreApplication_" + id }]);
        if (!coreApplication[0]) {
            coreApplication = await client.coreApplication.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (coreApplication) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "coreApplication_" + id, data: coreApplication }]);
                (0, index_1.srvcOrganizationCacheByObject)([coreApplication.Organization]);
            }
            return coreApplication;
        }
        else {
            return coreApplication[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcCoreApplicationReadById = srvcCoreApplicationReadById;
/**
 * Finds and retrieves coreApplications from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadManyByIdType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCoreApplicationReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let coreApplications = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let coreApplication = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "coreApplication_" + id }]);
                if (!coreApplication[0]) {
                    coreApplication = await client.coreApplication.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (coreApplication) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "coreApplication_" + id, data: coreApplication }]);
                        (0, index_1.srvcOrganizationCacheByObject)([coreApplication.Organization]);
                    }
                    coreApplications.push(coreApplication);
                }
                else {
                    coreApplications.push(coreApplication[0]);
                }
            }
            else {
                coreApplications.push(null);
            }
        }));
        return coreApplications;
    }
    else {
        return [null];
    }
}
exports.srvcCoreApplicationReadManyById = srvcCoreApplicationReadManyById;
/**
 * Finds and retrieves first coreApplication from a database based on specified criteria.
 *
 * @param {postgresPrisma.CoreApplicationFindFirstArgs} query - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadFirstType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCoreApplicationReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.coreApplication.findFirst(query);
}
exports.srvcCoreApplicationReadFirst = srvcCoreApplicationReadFirst;
/**
 * Finds and retrieves first coreApplication from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.CoreApplicationFindFirstOrThrowArgs} query - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadFirstorThrowType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCoreApplicationReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.coreApplication.findFirstOrThrow(query);
}
exports.srvcCoreApplicationReadFirstorThrow = srvcCoreApplicationReadFirstorThrow;
/**
 * Finds and retrieves coreApplications from a database based on specified criteria.
 *
 * @param {postgresPrisma.CoreApplicationFindManyArgs} query - An object containing search criteria and options for coreApplication retrieval.
 * @returns {Promise<srvcCoreApplicationReadManyType>} - A Promise that resolves to an array of coreApplications that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcCoreApplicationReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.coreApplication.findMany(query);
}
exports.srvcCoreApplicationReadMany = srvcCoreApplicationReadMany;
/**
 * Updates a coreApplication in a database based on the provided data.
 *
 * @param {postgresPrisma.CoreApplicationUpdateArgs} query - An object containing information for updating the coreApplication.
 * @returns {Promise<srvcCoreApplicationUpdateType>} - A Promise that resolves to the updated coreApplication if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcCoreApplicationUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let coreApplication = await client.coreApplication.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "coreApplication_" + coreApplication.id, data: coreApplication }]);
        (0, index_1.srvcOrganizationCacheByObject)([coreApplication.Organization]);
    }
    return coreApplication;
}
exports.srvcCoreApplicationUpdate = srvcCoreApplicationUpdate;
/**
 * Updates coreApplications in a database based on the provided data.
 *
 * @param {postgresPrisma.CoreApplicationUpdateManyArgs} query - An object containing information for updating the coreApplication.
 * @returns {Promise<srvcCoreApplicationUpdateManyType>} - A Promise that resolves to the updated coreApplication if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcCoreApplicationUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.coreApplication.updateMany(query);
    let coreApplications = await client.coreApplication.findMany({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        coreApplications.map((coreApplication) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "coreApplication_" + coreApplication.id, data: coreApplication }]);
            (0, index_1.srvcOrganizationCacheByObject)([coreApplication.Organization]);
        });
    }
    return coreApplications;
}
exports.srvcCoreApplicationUpdateMany = srvcCoreApplicationUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb3JlQXBwbGljYXRpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvY29yZS9zZXJ2aWNlcy9zcnZjLWNvcmVBcHBsaWNhdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFFQSxtQ0FBNkc7QUFDN0csa0RBQXNEO0FBQ3RELHNDQUFxQztBQWVyQyxJQUFJLE9BQU8sR0FBRztJQUNiLFlBQVksRUFBRSxJQUFJO0lBQ2xCLEtBQUssRUFBRSxJQUFJO0NBQ1gsQ0FBQztBQUVGLFNBQWdCLGdDQUFnQyxDQUFDLGdCQUF1QjtJQUN2RSxJQUFJLGdCQUFnQixFQUFFLENBQUM7UUFDdEIsZ0JBQWdCLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDL0IsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxlQUFlO3FCQUN0QixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxlQUFlLEVBQUUsRUFBRTtvQkFDekIsSUFBSSxlQUFlO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxrQkFBa0IsR0FBRyxlQUFlLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxlQUFlLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNwSCxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsa0JBQWtCLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDdEUsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCw0RUFrQkM7QUFFRDs7Ozs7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