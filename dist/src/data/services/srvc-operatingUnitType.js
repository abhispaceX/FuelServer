"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcOperatingUnitTypeUpdateMany = exports.srvcOperatingUnitTypeUpdate = exports.srvcOperatingUnitTypeReadMany = exports.srvcOperatingUnitTypeReadFirstorThrow = exports.srvcOperatingUnitTypeReadFirst = exports.srvcOperatingUnitTypeReadManyById = exports.srvcOperatingUnitTypeReadById = exports.srvcOperatingUnitTypeRead = exports.srvcOperatingUnitTypeDeleteMany = exports.srvcOperatingUnitTypeDelete = exports.srvcOperatingUnitTypeCreateMany = exports.srvcOperatingUnitTypeCreate = exports.srvcOperatingUnitTypeCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// operatingUnitType will have accurate data of
// OperatingUnits: true,
// Project: false,
let include = {
    OperatingUnits: true, //none
    Project: true, //{cud}
};
function srvcOperatingUnitTypeCacheByObject(operatingUnitTypes) {
    if (operatingUnitTypes) {
        operatingUnitTypes.map((e) => {
            if (e?.id) {
                prisma_1.postgres.operatingUnitType
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((operatingUnitType) => {
                    if (operatingUnitType)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: operatingUnitType.id, data: operatingUnitType }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcOperatingUnitTypeCacheByObject = srvcOperatingUnitTypeCacheByObject;
/**
 * Creates an operatingUnitType and an associated account in a database.
 *
 * @param {postgresPrisma.OperatingUnitTypeCreateArgs} query - An object containing operatingUnitType and account data.
 * @returns {Promise<srvcOperatingUnitTypeCreateType>} - A Promise that resolves to the created operatingUnitType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcOperatingUnitTypeCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnitType = await client.operatingUnitType.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: operatingUnitType.id, data: operatingUnitType }]);
        (0, index_1.srvcProjectCacheByObject)([operatingUnitType.Project]);
    }
    return operatingUnitType;
}
exports.srvcOperatingUnitTypeCreate = srvcOperatingUnitTypeCreate;
/**
 * Creates an operatingUnitType and an associated account in a database.
 *
 * @param {postgresPrisma.OperatingUnitTypeCreateManyArgs} query - An object containing operatingUnitType and account data.
 * @returns {Promise<srvcOperatingUnitTypeCreateManyType>} - A Promise that resolves to the created operatingUnitType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcOperatingUnitTypeCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.operatingUnitType.createMany(query);
    let where = query.data;
    let operatingUnitTypes = await client.operatingUnitType.findMany({
        where: where,
        include: include,
    });
    for (let operatingUnitType of operatingUnitTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: operatingUnitType.id, data: operatingUnitType }]);
            (0, index_1.srvcProjectCacheByObject)([operatingUnitType.Project]);
        }
    }
    return operatingUnitTypes;
}
exports.srvcOperatingUnitTypeCreateMany = srvcOperatingUnitTypeCreateMany;
/**
 * Deletes an operatingUnitType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OperatingUnitTypeDeleteArgs} query - An object containing information related to the operatingUnitType to be deleted.
 * @returns {Promise<srvcOperatingUnitTypeDeleteType>} - A Promise that resolves to the deleted operatingUnitType if successful.
 * @throws {Error} - If the operatingUnitType or associated entities are not found or the operation is not valid.
 */
async function srvcOperatingUnitTypeDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnitType = await client.operatingUnitType.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: operatingUnitType.id }]);
        (0, index_1.srvcProjectCacheByObject)([operatingUnitType.Project]);
    }
    return operatingUnitType;
}
exports.srvcOperatingUnitTypeDelete = srvcOperatingUnitTypeDelete;
/**
 * Deletes an operatingUnitType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OperatingUnitTypeDeleteManyArgs} query - An object containing information related to the operatingUnitType to be deleted.
 * @returns {Promise<srvcOperatingUnitTypeDeleteManyType>} - A Promise that resolves to the deleted operatingUnitType if successful.
 * @throws {Error} - If the operatingUnitType or associated entities are not found or the operation is not valid.
 */
async function srvcOperatingUnitTypeDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnitTypes = await client.operatingUnitType.findMany({
        where: query.where,
        include: include,
    });
    await client.operatingUnitType.deleteMany(query);
    for (let operatingUnitType of operatingUnitTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: operatingUnitType.id }]);
            (0, index_1.srvcProjectCacheByObject)([operatingUnitType.Project]);
        }
    }
    return operatingUnitTypes;
}
exports.srvcOperatingUnitTypeDeleteMany = srvcOperatingUnitTypeDeleteMany;
/**
 * Finds and retrieves an operatingUnitType from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitTypeFindUniqueArgs} query - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitTypeRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.operatingUnitType.findUnique(query);
}
exports.srvcOperatingUnitTypeRead = srvcOperatingUnitTypeRead;
/**
 * Finds and retrieves an operatingUnitType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadByIdType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitTypeReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let operatingUnitType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!operatingUnitType[0]) {
            operatingUnitType = await client.operatingUnitType.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (operatingUnitType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: operatingUnitType }]);
            }
            else {
                if (operatingUnitType?.Project?.id) {
                    operatingUnitType.Project = await (0, index_1.srvcProjectReadById)(operatingUnitType.Project.id);
                    delete operatingUnitType.Project.Address;
                    delete operatingUnitType.Project.Documents;
                    delete operatingUnitType.Project.OperatingUnits;
                    delete operatingUnitType.Project.OperatingUnitTypes;
                    delete operatingUnitType.Project.Organization;
                    delete operatingUnitType.Project.ProjectType;
                    delete operatingUnitType.Project.ServiceReports;
                    delete operatingUnitType.Project.Tickets;
                    delete operatingUnitType.Project.PricingPolicy;
                }
                return operatingUnitType;
            }
        }
        return operatingUnitType[0];
    }
    else {
        return null;
    }
}
exports.srvcOperatingUnitTypeReadById = srvcOperatingUnitTypeReadById;
/**
 * Finds and retrieves operatingUnitTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadManyByIdType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitTypeReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let operatingUnitTypes = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let operatingUnitType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!operatingUnitType[0]) {
                    operatingUnitType = await client.operatingUnitType.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (operatingUnitType) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: operatingUnitType }]);
                    }
                    operatingUnitTypes.push(operatingUnitType);
                }
                else {
                    if (operatingUnitType[0]?.Project?.id) {
                        operatingUnitType[0].Project = await (0, index_1.srvcProjectReadById)(operatingUnitType[0]?.Project?.id);
                        delete operatingUnitType[0].Project.Address;
                        delete operatingUnitType[0].Project.Documents;
                        delete operatingUnitType[0].Project.OperatingUnits;
                        delete operatingUnitType[0].Project.OperatingUnitTypes;
                        delete operatingUnitType[0].Project.Organization;
                        delete operatingUnitType[0].Project.ProjectType;
                        delete operatingUnitType[0].Project.ServiceReports;
                        delete operatingUnitType[0].Project.Tickets;
                        delete operatingUnitType[0].Project.PricingPolicy;
                    }
                    operatingUnitTypes.push(operatingUnitType[0]);
                }
            }
            else {
                operatingUnitTypes.push(null);
            }
        }));
        return operatingUnitTypes;
    }
    else {
        return [null];
    }
}
exports.srvcOperatingUnitTypeReadManyById = srvcOperatingUnitTypeReadManyById;
/**
 * Finds and retrieves first operatingUnitType from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitTypeFindFirstArgs} query - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadFirstType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitTypeReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.operatingUnitType.findFirst(query);
}
exports.srvcOperatingUnitTypeReadFirst = srvcOperatingUnitTypeReadFirst;
/**
 * Finds and retrieves first operatingUnitType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.OperatingUnitTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadFirstorThrowType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitTypeReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.operatingUnitType.findFirstOrThrow(query);
}
exports.srvcOperatingUnitTypeReadFirstorThrow = srvcOperatingUnitTypeReadFirstorThrow;
/**
 * Finds and retrieves operatingUnitTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitTypeFindManyArgs} query - An object containing search criteria and options for operatingUnitType retrieval.
 * @returns {Promise<srvcOperatingUnitTypeReadManyType>} - A Promise that resolves to an array of operatingUnitTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitTypeReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.operatingUnitType.findMany(query);
}
exports.srvcOperatingUnitTypeReadMany = srvcOperatingUnitTypeReadMany;
/**
 * Updates a operatingUnitType in a database based on the provided data.
 *
 * @param {postgresPrisma.OperatingUnitTypeUpdateArgs} query - An object containing information for updating the operatingUnitType.
 * @returns {Promise<srvcOperatingUnitTypeUpdateType>} - A Promise that resolves to the updated operatingUnitType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcOperatingUnitTypeUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnitType = await client.operatingUnitType.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: operatingUnitType.id, data: operatingUnitType }]);
        (0, index_1.srvcProjectCacheByObject)([operatingUnitType.Project]);
    }
    return operatingUnitType;
}
exports.srvcOperatingUnitTypeUpdate = srvcOperatingUnitTypeUpdate;
/**
 * Updates operatingUnitTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.OperatingUnitTypeUpdateManyArgs} query - An object containing information for updating the operatingUnitType.
 * @returns {Promise<srvcOperatingUnitTypeUpdateManyType>} - A Promise that resolves to the updated operatingUnitType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcOperatingUnitTypeUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.operatingUnitType.updateMany(query);
    let operatingUnitTypes = await client.operatingUnitType.findMany({
        where: query.where,
        include: include,
    });
    for (let operatingUnitType of operatingUnitTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: operatingUnitType.id, data: operatingUnitType }]);
            (0, index_1.srvcProjectCacheByObject)([operatingUnitType.Project]);
        }
    }
    return operatingUnitTypes;
}
exports.srvcOperatingUnitTypeUpdateMany = srvcOperatingUnitTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcGVyYXRpbmdVbml0VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtb3BlcmF0aW5nVW5pdFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQW1HO0FBQ25HLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFnQnJDLCtDQUErQztBQUMvQyx3QkFBd0I7QUFDeEIsa0JBQWtCO0FBRWxCLElBQUksT0FBTyxHQUFHO0lBQ2IsY0FBYyxFQUFFLElBQUksRUFBRSxNQUFNO0lBQzVCLE9BQU8sRUFBRSxJQUFJLEVBQUUsT0FBTztDQUN0QixDQUFDO0FBRUYsU0FBZ0Isa0NBQWtDLENBQUMsa0JBQW1EO0lBQ3JHLElBQUksa0JBQWtCLEVBQUUsQ0FBQztRQUN4QixrQkFBa0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFnQyxFQUFFLEVBQUU7WUFDM0QsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxpQkFBaUI7cUJBQ3hCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGlCQUFpQixFQUFFLEVBQUU7b0JBQzNCLElBQUksaUJBQWlCO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxpQkFBaUIsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGlCQUFpQixFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDckcsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMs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