"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcOperatingUnitUpdateMany = exports.srvcOperatingUnitUpdate = exports.srvcOperatingUnitReadMany = exports.srvcOperatingUnitReadFirstorThrow = exports.srvcOperatingUnitReadFirst = exports.srvcOperatingUnitReadManyById = exports.srvcOperatingUnitReadById = exports.srvcOperatingUnitRead = exports.srvcOperatingUnitDeleteMany = exports.srvcOperatingUnitDelete = exports.srvcOperatingUnitCreateMany = exports.srvcOperatingUnitCreate = exports.srvcOperatingUnitCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const srvc_operatingUnitType_1 = require("./srvc-operatingUnitType");
// operatingUnit will have accurate data of
// Address: true,
// OperatingUnitType: false,
// Project: false,
// Segments: true,
// SegmentTypes: true,
// Triggers: ,
let include = {
    Address: true, //{cud}
    OperatingUnitType: true, //{cud}
    Project: true, //{cud}
    Segments: true, //none
    SegmentTypes: true, //none
    Triggers: true,
};
function srvcOperatingUnitCacheByObject(operatingUnits) {
    if (operatingUnits) {
        operatingUnits.map((e) => {
            if (e?.id) {
                prisma_1.postgres.operatingUnit
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((operatingUnit) => {
                    if (operatingUnit)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: operatingUnit.id, data: operatingUnit }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcOperatingUnitCacheByObject = srvcOperatingUnitCacheByObject;
/**
 * Creates an operatingUnit and an associated account in a database.
 *
 * @param {postgresPrisma.OperatingUnitCreateArgs} query - An object containing operatingUnit and account data.
 * @returns {Promise<srvcOperatingUnitCreateType>} - A Promise that resolves to the created operatingUnit.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcOperatingUnitCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnit = await client.operatingUnit.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: operatingUnit.id, data: operatingUnit }]);
        (0, index_1.srvcAddressCacheByObject)([operatingUnit.Address]);
        (0, index_1.srvcProjectCacheByObject)([operatingUnit.Project]);
        (0, srvc_operatingUnitType_1.srvcOperatingUnitTypeCacheByObject)([operatingUnit.OperatingUnitType]);
    }
    return operatingUnit;
}
exports.srvcOperatingUnitCreate = srvcOperatingUnitCreate;
/**
 * Creates an operatingUnit and an associated account in a database.
 *
 * @param {postgresPrisma.OperatingUnitCreateManyArgs} query - An object containing operatingUnit and account data.
 * @returns {Promise<srvcOperatingUnitCreateManyType>} - A Promise that resolves to the created operatingUnit.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcOperatingUnitCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.operatingUnit.createMany(query);
    let where = query.data;
    let operatingUnits = await client.operatingUnit.findMany({
        where: where,
        include: include,
    });
    for (let operatingUnit of operatingUnits) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: operatingUnit.id, data: operatingUnit }]);
            (0, index_1.srvcAddressCacheByObject)([operatingUnit.Address]);
            (0, index_1.srvcProjectCacheByObject)([operatingUnit.Project]);
            (0, srvc_operatingUnitType_1.srvcOperatingUnitTypeCacheByObject)([operatingUnit.OperatingUnitType]);
        }
    }
    return operatingUnits;
}
exports.srvcOperatingUnitCreateMany = srvcOperatingUnitCreateMany;
/**
 * Deletes an operatingUnit, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OperatingUnitDeleteArgs} query - An object containing information related to the operatingUnit to be deleted.
 * @returns {Promise<srvcOperatingUnitDeleteType>} - A Promise that resolves to the deleted operatingUnit if successful.
 * @throws {Error} - If the operatingUnit or associated entities are not found or the operation is not valid.
 */
async function srvcOperatingUnitDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnit = await client.operatingUnit.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: operatingUnit.id }]);
        (0, index_1.srvcAddressCacheByObject)([operatingUnit.Address]);
        (0, index_1.srvcProjectCacheByObject)([operatingUnit.Project]);
        (0, srvc_operatingUnitType_1.srvcOperatingUnitTypeCacheByObject)([operatingUnit.OperatingUnitType]);
    }
    return operatingUnit;
}
exports.srvcOperatingUnitDelete = srvcOperatingUnitDelete;
/**
 * Deletes an operatingUnit, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.OperatingUnitDeleteManyArgs} query - An object containing information related to the operatingUnit to be deleted.
 * @returns {Promise<srvcOperatingUnitDeleteManyType>} - A Promise that resolves to the deleted operatingUnit if successful.
 * @throws {Error} - If the operatingUnit or associated entities are not found or the operation is not valid.
 */
async function srvcOperatingUnitDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnits = await client.operatingUnit.findMany({
        where: query.where,
        include: include,
    });
    await client.operatingUnit.deleteMany(query);
    for (let operatingUnit of operatingUnits) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: operatingUnit.id }]);
            (0, index_1.srvcAddressCacheByObject)([operatingUnit.Address]);
            (0, index_1.srvcProjectCacheByObject)([operatingUnit.Project]);
            (0, srvc_operatingUnitType_1.srvcOperatingUnitTypeCacheByObject)([operatingUnit.OperatingUnitType]);
        }
    }
    return operatingUnits;
}
exports.srvcOperatingUnitDeleteMany = srvcOperatingUnitDeleteMany;
/**
 * Finds and retrieves an operatingUnit from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitFindUniqueArgs} query - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.operatingUnit.findUnique(query);
}
exports.srvcOperatingUnitRead = srvcOperatingUnitRead;
/**
 * Finds and retrieves an operatingUnit from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadByIdType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let operatingUnit = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!operatingUnit[0]) {
            operatingUnit = await client.operatingUnit.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (operatingUnit) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: operatingUnit }]);
            }
            return operatingUnit;
        }
        else {
            if (operatingUnit[0]?.Project?.id) {
                operatingUnit[0].Project = await (0, index_1.srvcProjectReadById)(operatingUnit[0]?.Project?.id);
                delete operatingUnit[0].Project.Address;
                delete operatingUnit[0].Project.Documents;
                delete operatingUnit[0].Project.OperatingUnits;
                delete operatingUnit[0].Project.OperatingUnitTypes;
                delete operatingUnit[0].Project.Organization;
                delete operatingUnit[0].Project.ProjectType;
                delete operatingUnit[0].Project.ServiceReports;
                delete operatingUnit[0].Project.Tickets;
                delete operatingUnit[0].Project.PricingPolicy;
            }
            if (operatingUnit[0]?.OperatingUnitType?.id) {
                operatingUnit[0].OperatingUnitType = await (0, srvc_operatingUnitType_1.srvcOperatingUnitTypeReadById)(operatingUnit[0]?.OperatingUnitType?.id);
                delete operatingUnit[0].OperatingUnitType.OperatingUnits;
                delete operatingUnit[0].OperatingUnitType.Project;
            }
            return operatingUnit[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcOperatingUnitReadById = srvcOperatingUnitReadById;
/**
 * Finds and retrieves operatingUnits from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadManyByIdType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let operatingUnits = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let operatingUnit = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!operatingUnit[0]) {
                    operatingUnit = await client.operatingUnit.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (operatingUnit) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: operatingUnit }]);
                    }
                    operatingUnits.push(operatingUnit);
                }
                else {
                    if (operatingUnit[0]?.Project?.id) {
                        operatingUnit[0].Project = await (0, index_1.srvcProjectReadById)(operatingUnit[0]?.Project?.id);
                        delete operatingUnit[0].Project.Address;
                        delete operatingUnit[0].Project.Documents;
                        delete operatingUnit[0].Project.OperatingUnits;
                        delete operatingUnit[0].Project.OperatingUnitTypes;
                        delete operatingUnit[0].Project.Organization;
                        delete operatingUnit[0].Project.ProjectType;
                        delete operatingUnit[0].Project.ServiceReports;
                        delete operatingUnit[0].Project.Tickets;
                        delete operatingUnit[0].Project.PricingPolicy;
                    }
                    if (operatingUnit[0]?.OperatingUnitType?.id) {
                        operatingUnit[0].OperatingUnitType = await (0, srvc_operatingUnitType_1.srvcOperatingUnitTypeReadById)(operatingUnit[0]?.OperatingUnitType?.id);
                        delete operatingUnit[0].OperatingUnitType.OperatingUnits;
                        delete operatingUnit[0].OperatingUnitType.Project;
                    }
                    operatingUnits.push(operatingUnit[0]);
                }
            }
            else {
                operatingUnits.push(null);
            }
        }));
        return operatingUnits;
    }
    else {
        return [null];
    }
}
exports.srvcOperatingUnitReadManyById = srvcOperatingUnitReadManyById;
/**
 * Finds and retrieves first operatingUnit from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitFindFirstArgs} query - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadFirstType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.operatingUnit.findFirst(query);
}
exports.srvcOperatingUnitReadFirst = srvcOperatingUnitReadFirst;
/**
 * Finds and retrieves first operatingUnit from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.OperatingUnitFindFirstOrThrowArgs} query - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadFirstorThrowType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.operatingUnit.findFirstOrThrow(query);
}
exports.srvcOperatingUnitReadFirstorThrow = srvcOperatingUnitReadFirstorThrow;
/**
 * Finds and retrieves operatingUnits from a database based on specified criteria.
 *
 * @param {postgresPrisma.OperatingUnitFindManyArgs} query - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadManyType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.operatingUnit.findMany(query);
}
exports.srvcOperatingUnitReadMany = srvcOperatingUnitReadMany;
/**
 * Updates a operatingUnit in a database based on the provided data.
 *
 * @param {postgresPrisma.OperatingUnitUpdateArgs} query - An object containing information for updating the operatingUnit.
 * @returns {Promise<srvcOperatingUnitUpdateType>} - A Promise that resolves to the updated operatingUnit if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcOperatingUnitUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnit = await client.operatingUnit.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: operatingUnit.id, data: operatingUnit }]);
        (0, index_1.srvcAddressCacheByObject)([operatingUnit.Address]);
        (0, index_1.srvcProjectCacheByObject)([operatingUnit.Project]);
        (0, srvc_operatingUnitType_1.srvcOperatingUnitTypeCacheByObject)([operatingUnit.OperatingUnitType]);
    }
    return operatingUnit;
}
exports.srvcOperatingUnitUpdate = srvcOperatingUnitUpdate;
/**
 * Updates operatingUnits in a database based on the provided data.
 *
 * @param {postgresPrisma.OperatingUnitUpdateManyArgs} query - An object containing information for updating the operatingUnit.
 * @returns {Promise<srvcOperatingUnitUpdateManyType>} - A Promise that resolves to the updated operatingUnit if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcOperatingUnitUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.operatingUnit.updateMany(query);
    let operatingUnits = await client.operatingUnit.findMany({
        where: query.where,
        include: include,
    });
    for (let operatingUnit of operatingUnits) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: operatingUnit.id, data: operatingUnit }]);
            (0, index_1.srvcAddressCacheByObject)([operatingUnit.Address]);
            (0, index_1.srvcProjectCacheByObject)([operatingUnit.Project]);
            (0, srvc_operatingUnitType_1.srvcOperatingUnitTypeCacheByObject)([operatingUnit.OperatingUnitType]);
        }
    }
    return operatingUnits;
}
exports.srvcOperatingUnitUpdateMany = srvcOperatingUnitUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcGVyYXRpbmdVbml0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1vcGVyYXRpbmdVbml0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUE2SDtBQUM3SCxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBQ3JDLHFFQUE2RztBQTJDN0csMkNBQTJDO0FBQzNDLGlCQUFpQjtBQUNqQiw0QkFBNEI7QUFDNUIsa0JBQWtCO0FBQ2xCLGtCQUFrQjtBQUNsQixzQkFBc0I7QUFDdEIsY0FBYztBQUVkLElBQUksT0FBTyxHQUFHO0lBQ2IsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ3RCLGlCQUFpQixFQUFFLElBQUksRUFBRSxPQUFPO0lBQ2hDLE9BQU8sRUFBRSxJQUFJLEVBQUUsT0FBTztJQUN0QixRQUFRLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDdEIsWUFBWSxFQUFFLElBQUksRUFBRSxNQUFNO0lBQzFCLFFBQVEsRUFBRSxJQUFJO0NBQ2QsQ0FBQztBQUVGLFNBQWdCLDhCQUE4QixDQUFDLGNBQTJDO0lBQ3pGLElBQUksY0FBYyxFQUFFLENBQUM7UUFDcEIsY0FBYyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQTRCLEVBQUUsRUFBRTtZQUNuRCxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLGFBQWE7cUJBQ3BCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGFBQWEsRUFBRSxFQUFFO29CQUN2QixJQUFJLGFBQWE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGFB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