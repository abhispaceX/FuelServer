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
        include: include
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
        include: include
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
        include: include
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
        include: include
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnitType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!operatingUnitType[0]) {
        operatingUnitType = await client.operatingUnitType.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (operatingUnitType) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: operatingUnitType }]);
        }
        else {
            operatingUnitType[0].Project = await (0, index_1.srvcProjectReadById)(operatingUnitType[0].Project.id);
            delete operatingUnitType[0].Project.Address;
            delete operatingUnitType[0].Project.Documents;
            delete operatingUnitType[0].Project.OperatingUnits;
            delete operatingUnitType[0].Project.OperatingUnitTypes;
            delete operatingUnitType[0].Project.Organization;
            delete operatingUnitType[0].Project.ProjectType;
            delete operatingUnitType[0].Project.ServiceReports;
            delete operatingUnitType[0].Project.Tickets;
            delete operatingUnitType[0].Project.PricingPolicy;
            return operatingUnitType;
        }
    }
    return operatingUnitType[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnitTypes = [];
    await Promise.all(ids.map(async (id) => {
        let operatingUnitType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!operatingUnitType[0]) {
            operatingUnitType = await client.operatingUnitType.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (operatingUnitType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: operatingUnitType }]);
            }
            operatingUnitTypes.push(operatingUnitType);
        }
        else {
            operatingUnitType[0].Project = await (0, index_1.srvcProjectReadById)(operatingUnitType[0].Project.id);
            delete operatingUnitType[0].Project.Address;
            delete operatingUnitType[0].Project.Documents;
            delete operatingUnitType[0].Project.OperatingUnits;
            delete operatingUnitType[0].Project.OperatingUnitTypes;
            delete operatingUnitType[0].Project.Organization;
            delete operatingUnitType[0].Project.ProjectType;
            delete operatingUnitType[0].Project.ServiceReports;
            delete operatingUnitType[0].Project.Tickets;
            delete operatingUnitType[0].Project.PricingPolicy;
            operatingUnitTypes.push(operatingUnitType[0]);
        }
    }));
    return operatingUnitTypes;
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
        include: include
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
        include: include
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcGVyYXRpbmdVbml0VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtb3BlcmF0aW5nVW5pdFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQW1HO0FBQ25HLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFxQnJDLCtDQUErQztBQUMvQyx3QkFBd0I7QUFDeEIsa0JBQWtCO0FBRWxCLElBQUksT0FBTyxHQUFHO0lBQ1YsY0FBYyxFQUFDLElBQUksRUFBRSxNQUFNO0lBQzNCLE9BQU8sRUFBRSxJQUFJLEVBQUUsT0FBTztDQUN6QixDQUFBO0FBRUQsU0FBZ0Isa0NBQWtDLENBQUMsa0JBQW1EO0lBQ3JHLElBQUksa0JBQWtCLEVBQUUsQ0FBQztRQUN4QixrQkFBa0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFnQyxFQUFFLEVBQUU7WUFDM0QsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxpQkFBaUI7cUJBQ3hCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGlCQUFpQixFQUFFLEVBQUU7b0JBQzNCLElBQUksaUJBQWlCO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxpQkFBaUIsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGlCQUFpQixFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDckcsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMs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