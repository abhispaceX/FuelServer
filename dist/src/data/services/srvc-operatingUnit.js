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
        include: include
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
        include: include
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
        include: include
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
        include: include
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnit = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!operatingUnit[0]) {
        operatingUnit = await client.operatingUnit.findUnique({
            where: {
                id: id,
            },
            include: include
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
exports.srvcOperatingUnitReadById = srvcOperatingUnitReadById;
/**
 * Finds and retrieves operatingUnits from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for operatingUnit retrieval.
 * @returns {Promise<srvcOperatingUnitReadManyByIdType>} - A Promise that resolves to an array of operatingUnits that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcOperatingUnitReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let operatingUnits = [];
    await Promise.all(ids.map(async (id) => {
        let operatingUnit = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!operatingUnit[0]) {
            operatingUnit = await client.operatingUnit.findUnique({
                where: {
                    id: id,
                },
                include: include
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
    }));
    return operatingUnits;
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
        include: include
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
        include: include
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcGVyYXRpbmdVbml0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1vcGVyYXRpbmdVbml0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUE2SDtBQUM3SCxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBQ3JDLHFFQUE2RztBQXlCN0csMkNBQTJDO0FBQzNDLGlCQUFpQjtBQUNqQiw0QkFBNEI7QUFDNUIsa0JBQWtCO0FBQ2xCLGtCQUFrQjtBQUNsQixzQkFBc0I7QUFDdEIsY0FBYztBQUVkLElBQUksT0FBTyxHQUFHO0lBQ2IsT0FBTyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ3RCLGlCQUFpQixFQUFFLElBQUksRUFBRSxPQUFPO0lBQ2hDLE9BQU8sRUFBRSxJQUFJLEVBQUUsT0FBTztJQUN0QixRQUFRLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDdEIsWUFBWSxFQUFFLElBQUksRUFBRSxNQUFNO0lBQzFCLFFBQVEsRUFBRSxJQUFJO0NBQ2QsQ0FBQTtBQUVELFNBQWdCLDhCQUE4QixDQUFDLGNBQTJDO0lBQ3pGLElBQUksY0FBYyxFQUFFLENBQUM7UUFDcEIsY0FBYyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQTRCLEVBQUUsRUFBRTtZQUNuRCxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLGFBQWE7cUJBQ3BCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGFBQWEsRUFBRSxFQUFFO29CQUN2QixJQUFJLGFBQWE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGFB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