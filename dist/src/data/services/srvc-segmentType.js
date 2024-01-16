"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSegmentTypeUpdateMany = exports.srvcSegmentTypeUpdate = exports.srvcSegmentTypeReadMany = exports.srvcSegmentTypeReadFirstorThrow = exports.srvcSegmentTypeReadFirst = exports.srvcSegmentTypeReadManyById = exports.srvcSegmentTypeReadById = exports.srvcSegmentTypeRead = exports.srvcSegmentTypeDeleteMany = exports.srvcSegmentTypeDelete = exports.srvcSegmentTypeCreateMany = exports.srvcSegmentTypeCreate = exports.srvcSegmentTypeCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// segmentType will have accurate data of
// OperatingUnit: false
// Segments: true
let include = {
    OperatingUnit: true, //{cud}
    Segments: true, //none
};
function srvcSegmentTypeCacheByObject(segmentTypes) {
    if (segmentTypes) {
        segmentTypes.map((e) => {
            if (e?.id) {
                prisma_1.postgres.segmentType
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((segmentType) => {
                    if (segmentType)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: segmentType.id, data: segmentType }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcSegmentTypeCacheByObject = srvcSegmentTypeCacheByObject;
/**
 * Creates an segmentType and an associated account in a database.
 *
 * @param {postgresPrisma.SegmentTypeCreateArgs} query - An object containing segmentType and account data.
 * @returns {Promise<srvcSegmentTypeCreateType>} - A Promise that resolves to the created segmentType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSegmentTypeCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segmentType = await client.segmentType.create({
        data: query.data,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: segmentType.id, data: segmentType }]);
        (0, index_1.srvcOperatingUnitCacheByObject)([segmentType.OperatingUnit]);
    }
    return segmentType;
}
exports.srvcSegmentTypeCreate = srvcSegmentTypeCreate;
/**
 * Creates an segmentType and an associated account in a database.
 *
 * @param {postgresPrisma.SegmentTypeCreateManyArgs} query - An object containing segmentType and account data.
 * @returns {Promise<srvcSegmentTypeCreateManyType>} - A Promise that resolves to the created segmentType.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSegmentTypeCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.segmentType.createMany(query);
    let where = query.data;
    let segmentTypes = await client.segmentType.findMany({
        where: where,
        include: include
    });
    for (let segmentType of segmentTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: segmentType.id, data: segmentType }]);
            (0, index_1.srvcOperatingUnitCacheByObject)([segmentType.OperatingUnit]);
        }
    }
    return segmentTypes;
}
exports.srvcSegmentTypeCreateMany = srvcSegmentTypeCreateMany;
/**
 * Deletes an segmentType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SegmentTypeDeleteArgs} query - An object containing information related to the segmentType to be deleted.
 * @returns {Promise<srvcSegmentTypeDeleteType>} - A Promise that resolves to the deleted segmentType if successful.
 * @throws {Error} - If the segmentType or associated entities are not found or the operation is not valid.
 */
async function srvcSegmentTypeDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segmentType = await client.segmentType.delete({
        where: query.where,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: segmentType.id }]);
        (0, index_1.srvcOperatingUnitCacheByObject)([segmentType.OperatingUnit]);
    }
    return segmentType;
}
exports.srvcSegmentTypeDelete = srvcSegmentTypeDelete;
/**
 * Deletes an segmentType, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SegmentTypeDeleteManyArgs} query - An object containing information related to the segmentType to be deleted.
 * @returns {Promise<srvcSegmentTypeDeleteManyType>} - A Promise that resolves to the deleted segmentType if successful.
 * @throws {Error} - If the segmentType or associated entities are not found or the operation is not valid.
 */
async function srvcSegmentTypeDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segmentTypes = await client.segmentType.findMany({
        where: query.where,
        include: include
    });
    await client.segmentType.deleteMany(query);
    for (let segmentType of segmentTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: segmentType.id }]);
            (0, index_1.srvcOperatingUnitCacheByObject)([segmentType.OperatingUnit]);
        }
    }
    return segmentTypes;
}
exports.srvcSegmentTypeDeleteMany = srvcSegmentTypeDeleteMany;
/**
 * Finds and retrieves an segmentType from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentTypeFindUniqueArgs} query - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentTypeRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.segmentType.findUnique(query);
}
exports.srvcSegmentTypeRead = srvcSegmentTypeRead;
/**
 * Finds and retrieves an segmentType from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadByIdType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentTypeReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segmentType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!segmentType[0]) {
        segmentType = await client.segmentType.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (segmentType) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: segmentType }]);
        }
        return segmentType;
    }
    else {
        if (segmentType[0]?.OperatingUnit?.id) {
            segmentType[0].OperatingUnit = await (0, index_1.srvcOperatingUnitReadById)(segmentType[0]?.OperatingUnit?.id);
            delete segmentType[0].OperatingUnit.Address;
            delete segmentType[0].OperatingUnit.OperatingUnitType;
            delete segmentType[0].OperatingUnit.Project;
            delete segmentType[0].OperatingUnit.Segments;
            delete segmentType[0].OperatingUnit.SegmentTypes;
            delete segmentType[0].OperatingUnit.Triggers;
        }
        return segmentType[0];
    }
}
exports.srvcSegmentTypeReadById = srvcSegmentTypeReadById;
/**
 * Finds and retrieves segmentTypes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadManyByIdType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentTypeReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segmentTypes = [];
    await Promise.all(ids.map(async (id) => {
        let segmentType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!segmentType[0]) {
            segmentType = await client.segmentType.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (segmentType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: segmentType }]);
            }
            segmentTypes.push(segmentType);
        }
        else {
            if (segmentType[0]?.OperatingUnit?.id) {
                segmentType[0].OperatingUnit = await (0, index_1.srvcOperatingUnitReadById)(segmentType[0]?.OperatingUnit?.id);
                delete segmentType[0].OperatingUnit.Address;
                delete segmentType[0].OperatingUnit.OperatingUnitType;
                delete segmentType[0].OperatingUnit.Project;
                delete segmentType[0].OperatingUnit.Segments;
                delete segmentType[0].OperatingUnit.SegmentTypes;
                delete segmentType[0].OperatingUnit.Triggers;
            }
            segmentTypes.push(segmentType[0]);
        }
    }));
    return segmentTypes;
}
exports.srvcSegmentTypeReadManyById = srvcSegmentTypeReadManyById;
/**
 * Finds and retrieves first segmentType from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentTypeFindFirstArgs} query - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadFirstType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentTypeReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.segmentType.findFirst(query);
}
exports.srvcSegmentTypeReadFirst = srvcSegmentTypeReadFirst;
/**
 * Finds and retrieves first segmentType from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SegmentTypeFindFirstOrThrowArgs} query - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadFirstorThrowType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentTypeReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.segmentType.findFirstOrThrow(query);
}
exports.srvcSegmentTypeReadFirstorThrow = srvcSegmentTypeReadFirstorThrow;
/**
 * Finds and retrieves segmentTypes from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentTypeFindManyArgs} query - An object containing search criteria and options for segmentType retrieval.
 * @returns {Promise<srvcSegmentTypeReadManyType>} - A Promise that resolves to an array of segmentTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentTypeReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.segmentType.findMany(query);
}
exports.srvcSegmentTypeReadMany = srvcSegmentTypeReadMany;
/**
 * Updates a segmentType in a database based on the provided data.
 *
 * @param {postgresPrisma.SegmentTypeUpdateArgs} query - An object containing information for updating the segmentType.
 * @returns {Promise<srvcSegmentTypeUpdateType>} - A Promise that resolves to the updated segmentType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSegmentTypeUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segmentType = await client.segmentType.update({
        where: query.where,
        data: query.data,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: segmentType.id, data: segmentType }]);
        (0, index_1.srvcOperatingUnitCacheByObject)([segmentType.OperatingUnit]);
    }
    return segmentType;
}
exports.srvcSegmentTypeUpdate = srvcSegmentTypeUpdate;
/**
 * Updates segmentTypes in a database based on the provided data.
 *
 * @param {postgresPrisma.SegmentTypeUpdateManyArgs} query - An object containing information for updating the segmentType.
 * @returns {Promise<srvcSegmentTypeUpdateManyType>} - A Promise that resolves to the updated segmentType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSegmentTypeUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.segmentType.updateMany(query);
    let segmentTypes = await client.segmentType.findMany({
        where: query.where,
        include: include
    });
    for (let segmentType of segmentTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: segmentType.id, data: segmentType }]);
            (0, index_1.srvcOperatingUnitCacheByObject)([segmentType.OperatingUnit]);
        }
    }
    return segmentTypes;
}
exports.srvcSegmentTypeUpdateMany = srvcSegmentTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZWdtZW50VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc2VnbWVudFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQStHO0FBQy9HLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFxQnJDLHlDQUF5QztBQUN6Qyx1QkFBdUI7QUFDdkIsaUJBQWlCO0FBRWpCLElBQUksT0FBTyxHQUFHO0lBQ1YsYUFBYSxFQUFFLElBQUksRUFBRSxPQUFPO0lBQzVCLFFBQVEsRUFBRSxJQUFJLEVBQUUsTUFBTTtDQUN6QixDQUFBO0FBRUQsU0FBZ0IsNEJBQTRCLENBQUMsWUFBdUM7SUFDbkYsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUNsQixZQUFZLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBMEIsRUFBRSxFQUFFO1lBQy9DLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsV0FBVztxQkFDbEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUU7b0JBQ3JCLElBQUksV0FBVzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDbkYsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENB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