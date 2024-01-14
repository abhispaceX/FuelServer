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
    OperatingUnits: true,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcGVyYXRpbmdVbml0VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtb3BlcmF0aW5nVW5pdFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQW1HO0FBQ25HLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFxQnJDLCtDQUErQztBQUMvQyx3QkFBd0I7QUFDeEIsa0JBQWtCO0FBRWxCLElBQUksT0FBTyxHQUFHO0lBQ1YsY0FBYyxFQUFDLElBQUk7SUFDbkIsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ3pCLENBQUE7QUFFRCxTQUFnQixrQ0FBa0MsQ0FBQyxrQkFBbUQ7SUFDckcsSUFBSSxrQkFBa0IsRUFBRTtRQUN2QixrQkFBa0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFnQyxFQUFFLEVBQUU7WUFDM0QsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFO2dCQUNWLGlCQUFRLENBQUMsaUJBQWlCO3FCQUN4QixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxpQkFBaUIsRUFBRSxFQUFFO29CQUMzQixJQUFJLGlCQUFpQjt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsaUJBQWlCLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxpQkFBaUIsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3JHLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQzthQUNKO1FBQ0YsQ0FBQyxDQUFDLENBQUM7S0FDSDtBQUNGLENBQUM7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