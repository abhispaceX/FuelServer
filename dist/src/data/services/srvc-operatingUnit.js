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
    Address: true,
    OperatingUnitType: true,
    Project: true,
    Segments: true,
    SegmentTypes: true,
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
        operatingUnit[0].Project = await (0, index_1.srvcProjectReadById)(operatingUnit[0].Project.id);
        delete operatingUnit[0].Project.Address;
        delete operatingUnit[0].Project.Documents;
        delete operatingUnit[0].Project.OperatingUnits;
        delete operatingUnit[0].Project.OperatingUnitTypes;
        delete operatingUnit[0].Project.Organization;
        delete operatingUnit[0].Project.ProjectType;
        delete operatingUnit[0].Project.ServiceReports;
        delete operatingUnit[0].Project.Tickets;
        delete operatingUnit[0].Project.PricingPolicy;
        operatingUnit[0].OperatingUnitType = await (0, srvc_operatingUnitType_1.srvcOperatingUnitTypeReadById)(operatingUnit[0].OperatingUnitType.id);
        delete operatingUnit[0].OperatingUnitType.OperatingUnits;
        delete operatingUnit[0].OperatingUnitType.Project;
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
            operatingUnit[0].Project = await (0, index_1.srvcProjectReadById)(operatingUnit[0].Project.id);
            delete operatingUnit[0].Project.Address;
            delete operatingUnit[0].Project.Documents;
            delete operatingUnit[0].Project.OperatingUnits;
            delete operatingUnit[0].Project.OperatingUnitTypes;
            delete operatingUnit[0].Project.Organization;
            delete operatingUnit[0].Project.ProjectType;
            delete operatingUnit[0].Project.ServiceReports;
            delete operatingUnit[0].Project.Tickets;
            delete operatingUnit[0].Project.PricingPolicy;
            operatingUnit[0].OperatingUnitType = await (0, srvc_operatingUnitType_1.srvcOperatingUnitTypeReadById)(operatingUnit[0].OperatingUnitType.id);
            delete operatingUnit[0].OperatingUnitType.OperatingUnits;
            delete operatingUnit[0].OperatingUnitType.Project;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcGVyYXRpbmdVbml0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1vcGVyYXRpbmdVbml0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUE2SDtBQUM3SCxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBQ3JDLHFFQUE2RztBQXlCN0csMkNBQTJDO0FBQzNDLGlCQUFpQjtBQUNqQiw0QkFBNEI7QUFDNUIsa0JBQWtCO0FBQ2xCLGtCQUFrQjtBQUNsQixzQkFBc0I7QUFDdEIsY0FBYztBQUVkLElBQUksT0FBTyxHQUFHO0lBQ2IsT0FBTyxFQUFFLElBQUk7SUFDYixpQkFBaUIsRUFBRSxJQUFJO0lBQ3ZCLE9BQU8sRUFBRSxJQUFJO0lBQ2IsUUFBUSxFQUFFLElBQUk7SUFDZCxZQUFZLEVBQUUsSUFBSTtJQUNsQixRQUFRLEVBQUUsSUFBSTtDQUNkLENBQUE7QUFFRCxTQUFnQiw4QkFBOEIsQ0FBQyxjQUEyQztJQUN6RixJQUFJLGNBQWMsRUFBRTtRQUNuQixjQUFjLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBNEIsRUFBRSxFQUFFO1lBQ25ELElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRTtnQkFDVixpQkFBUSxDQUFDLGFBQWE7cUJBQ3BCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLGFBQWEsRUFBRSxFQUFFO29CQUN2QixJQUFJLGFBQWE7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLGFBQWEsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3pGLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxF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