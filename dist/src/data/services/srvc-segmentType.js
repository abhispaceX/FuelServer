"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSegmentTypeUpdateMany = exports.srvcSegmentTypeUpdate = exports.srvcSegmentTypeReadMany = exports.srvcSegmentTypeReadFirstorThrow = exports.srvcSegmentTypeReadFirst = exports.srvcSegmentTypeReadManyById = exports.srvcSegmentTypeReadById = exports.srvcSegmentTypeRead = exports.srvcSegmentTypeDeleteMany = exports.srvcSegmentTypeDelete = exports.srvcSegmentTypeCreateMany = exports.srvcSegmentTypeCreate = exports.srvcSegmentTypeCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// segmentType will have accurate data of
// Space: false
// Segments: true
let include = {
    Space: {
        select: {
            id: true,
            name: true,
            projectId: true,
        },
    }, //{cud}
    Segments: {
        select: {
            id: true,
            name: true,
            spaceId: true,
            projectId: true,
        },
    }, //none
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "segmentType_" + segmentType.id, data: segmentType }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "segmentType_" + e.id }]);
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
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "segmentType_" + segmentType.id, data: segmentType }]);
        (0, index_1.srvcSpaceCacheByObject)([segmentType.Space]);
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
        include: include,
    });
    for (let segmentType of segmentTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "segmentType_" + segmentType.id, data: segmentType }]);
            (0, index_1.srvcSpaceCacheByObject)([segmentType.Space]);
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
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "segmentType_" + segmentType.id }]);
        (0, index_1.srvcSpaceCacheByObject)([segmentType.Space]);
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
        include: include,
    });
    await client.segmentType.deleteMany(query);
    for (let segmentType of segmentTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "segmentType_" + segmentType.id }]);
            (0, index_1.srvcSpaceCacheByObject)([segmentType.Space]);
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let segmentType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "segmentType_" + id }]);
        if (!segmentType[0]) {
            segmentType = await client.segmentType.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (segmentType) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "segmentType_" + id, data: segmentType }]);
            }
            return segmentType;
        }
        else {
            if (segmentType[0]?.Space?.id) {
                segmentType[0].Space = await (0, index_1.srvcSpaceReadById)(segmentType[0]?.Space?.id);
                delete segmentType[0].Space.Address;
                delete segmentType[0].Space.SpaceType;
                delete segmentType[0].Space.Project;
                delete segmentType[0].Space.Segments;
                delete segmentType[0].Space.SegmentTypes;
                delete segmentType[0].Space.Triggers;
            }
            return segmentType[0];
        }
    }
    else {
        return null;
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
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let segmentTypes = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let segmentType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "segmentType_" + id }]);
                if (!segmentType[0]) {
                    segmentType = await client.segmentType.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (segmentType) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "segmentType_" + id, data: segmentType }]);
                    }
                    segmentTypes.push(segmentType);
                }
                else {
                    if (segmentType[0]?.Space?.id) {
                        segmentType[0].Space = await (0, index_1.srvcSpaceReadById)(segmentType[0]?.Space?.id);
                        delete segmentType[0].Space.Address;
                        delete segmentType[0].Space.SpaceType;
                        delete segmentType[0].Space.Project;
                        delete segmentType[0].Space.Segments;
                        delete segmentType[0].Space.SegmentTypes;
                        delete segmentType[0].Space.Triggers;
                    }
                    segmentTypes.push(segmentType[0]);
                }
            }
            else {
                segmentTypes.push(null);
            }
        }));
        return segmentTypes;
    }
    else {
        return [null];
    }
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
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "segmentType_" + segmentType.id, data: segmentType }]);
        (0, index_1.srvcSpaceCacheByObject)([segmentType.Space]);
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
        include: include,
    });
    for (let segmentType of segmentTypes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "segmentType_" + segmentType.id, data: segmentType }]);
            (0, index_1.srvcSpaceCacheByObject)([segmentType.Space]);
        }
    }
    return segmentTypes;
}
exports.srvcSegmentTypeUpdateMany = srvcSegmentTypeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZWdtZW50VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc2VnbWVudFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQStIO0FBQy9ILGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFnQnJDLHlDQUF5QztBQUN6QyxlQUFlO0FBQ2YsaUJBQWlCO0FBRWpCLElBQUksT0FBTyxHQUFHO0lBQ2IsS0FBSyxFQUFFO1FBQ04sTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLFNBQVMsRUFBRSxJQUFJO1NBQ2Y7S0FDRCxFQUFFLE9BQU87SUFDVixRQUFRLEVBQUU7UUFDVCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsT0FBTyxFQUFFLElBQUk7WUFDYixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0QsRUFBRSxNQUFNO0NBQ1QsQ0FBQztBQUVGLFNBQWdCLDRCQUE0QixDQUFDLFlBQXVDO0lBQ25GLElBQUksWUFBWSxFQUFFLENBQUM7UUFDbEIsWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQTBCLEVBQUUsRUFBRTtZQUMvQyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLFdBQVc7cUJBQ2xCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRSxFQUFFO29CQUNyQixJQUFJLFdBQVc7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxXQUFXLENBQUMsRUFBRSxFQUFFLElBQUksRUFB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