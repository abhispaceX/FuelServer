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
    Space: index_1.spaceInclude, //{cud}
    Segments: index_1.segmentInclude, //none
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZWdtZW50VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL3NlcnZpY2VzL3NydmMtc2VnbWVudFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQTZKO0FBQzdKLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFnQnJDLHlDQUF5QztBQUN6QyxlQUFlO0FBQ2YsaUJBQWlCO0FBRWpCLElBQUksT0FBTyxHQUFHO0lBQ2IsS0FBSyxFQUFFLG9CQUFZLEVBQUUsT0FBTztJQUM1QixRQUFRLEVBQUUsc0JBQWMsRUFBRSxNQUFNO0NBQ2hDLENBQUM7QUFFRixTQUFnQiw0QkFBNEIsQ0FBQyxZQUF1QztJQUNuRixJQUFJLFlBQVksRUFBRSxDQUFDO1FBQ2xCLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUEwQixFQUFFLEVBQUU7WUFDL0MsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxXQUFXO3FCQUNsQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxXQUFXLEVBQUUsRUFBRTtvQkFDckIsSUFBSSxXQUFXO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxjQUFjLEdBQUcsV0FBVyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDcEcsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNsRSxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FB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