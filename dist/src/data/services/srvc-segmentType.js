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
        include: include,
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
        include: include,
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
        include: include,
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
        include: include,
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
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let segmentType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!segmentType[0]) {
            segmentType = await client.segmentType.findUnique({
                where: {
                    id: id,
                },
                include: include,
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
                let segmentType = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!segmentType[0]) {
                    segmentType = await client.segmentType.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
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
        include: include,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZWdtZW50VHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc2VnbWVudFR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQStHO0FBQy9HLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFnQnJDLHlDQUF5QztBQUN6Qyx1QkFBdUI7QUFDdkIsaUJBQWlCO0FBRWpCLElBQUksT0FBTyxHQUFHO0lBQ2IsYUFBYSxFQUFFLElBQUksRUFBRSxPQUFPO0lBQzVCLFFBQVEsRUFBRSxJQUFJLEVBQUUsTUFBTTtDQUN0QixDQUFDO0FBRUYsU0FBZ0IsNEJBQTRCLENBQUMsWUFBdUM7SUFDbkYsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUNsQixZQUFZLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBMEIsRUFBRSxFQUFFO1lBQy9DLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsV0FBVztxQkFDbEIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUU7b0JBQ3JCLElBQUksV0FBVzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDbkYsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFsQkQsb0VBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUMxQyxLQUEyQyxFQUMzQyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsTUFBTSxDQUFDO1FBQ2pELElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFdBQVcsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUN2RSxJQUFBLHNDQUE4QixFQUFDLENBQUMsV0FBVyxDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUM7SUFDN0QsQ0FBQztJQUNELE9BQU8sV0FBVyxDQUFDO0FBQ3BCLENBQUM7QUFkRCxzREFjQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx5QkFBeUIsQ0FDOUMsS0FBK0MsRUFDL0MsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUMzQyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFDO0lBQzVCLElBQUksWUFBWSxHQUFHLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxRQUFRLENBQUM7UUFDcEQsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFLLElBQUksV0FBVyxJQUFJLFlBQVksRUFBRSxDQUFDO1FBQ3RDLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNqQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsV0FBVyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ3ZFLElBQUEsc0NBQThCLEVBQUMsQ0FBQyxXQUFXLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQztRQUM3RCxDQUFDO0lBQ0YsQ0FBQztJQUNELE9BQU8sWUFBWSxDQUFDO0FBQ3JCLENBQUM7QUFsQkQsOERBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUMxQyxLQUEyQyxFQUMzQyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsTUFBTSxDQUFDO1FBQ2pELEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDakIsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFdBQVcsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDckQsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLFdBQVcsQ0FBQyxhQUFhLENBQUMsQ0FBQyxDQUFDO0lBQzdELENBQUM7SUFDRCxPQUFPLFdBQVcsQ0FBQztBQUNwQixDQUFDO0FBZEQsc0RBY0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUseUJBQXlCLENBQzlDLEtBQStDLEVBQy9DLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksWUFBWSxHQUFHLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxRQUFRLENBQUM7UUFDcEQsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDM0MsS0FBSyxJQUFJLFdBQVcsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUN0QyxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7WUFDakIsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFdBQVcsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDckQsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLFdBQVcsQ0FBQyxhQUFhLENBQUMsQ0FBQyxDQUFDO1FBQzdELENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxZQUFZLENBQUM7QUFDckIsQ0FBQztBQWpCRCw4REFpQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3hDLEtBQStDLEVBQy9DLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNuRCxDQUFDO0FBTkQsa0RBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQUMsRUFBVSxFQUFFLFVBQXNDO0lBQy9GLElBQUksRUFBRSxFQUFFLENBQUM7UUFDUixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztRQUNoRCxJQUFJLFdBQVcsR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFFcEUsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO1lBQ3JCLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsVUFBVSxDQUFDO2dCQUNqRCxLQUFLLEVBQUU7b0JBQ04sRUFBRSxFQUFFLEVBQUU7aUJBQ047Z0JBQ0QsT0FBTyxFQUFFLE9BQU87YUFDaEIsQ0FBQyxDQUFDO1lBQ0gsSUFBSSxXQUFXLEVBQUUsQ0FBQztnQkFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQzVELENBQUM7WUFDRCxPQUFPLFdBQVcsQ0FBQztRQUNwQixDQUFDO2FBQU0sQ0FBQztZQUNQLElBQUksV0FBVyxDQUFDLENBQUMsQ0FBQyxFQUFFLGFBQWEsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDdkMsV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsR0FBRyxNQUFNLElBQUEsaUNBQXlCLEVBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQyxFQUFFLGFBQWEsRUFBRSxFQUFFLENBQUMsQ0FBQztnQkFDbEcsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLE9BQU8sQ0FBQztnQkFDNUMsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLGlCQUFpQixDQUFDO2dCQUN0RCxPQUFPLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsT0FBTyxDQUFDO2dCQUM1QyxPQUFPLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsUUFBUSxDQUFDO2dCQUM3QyxPQUFPLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsWUFBWSxDQUFDO2dCQUNqRCxPQUFPLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsUUFBUSxDQUFDO1lBQzlDLENBQUM7WUFDRCxPQUFPLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUN2QixDQUFDO0lBQ0YsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLElBQUksQ0FBQztJQUNiLENBQUM7QUFDRixDQUFDO0FBL0JELDBEQStCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwyQkFBMkIsQ0FBQyxHQUFhLEVBQUUsVUFBc0M7SUFDdEcsSUFBSSxHQUFHLElBQUksR0FBRyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUMzQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztRQUNoRCxJQUFJLFlBQVksR0FBUSxFQUFFLENBQUM7UUFDM0IsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUNoQixHQUFHLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRTtZQUNwQixJQUFJLEVBQUUsRUFBRSxDQUFDO2dCQUNSLElBQUksV0FBVyxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDcEUsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUNyQixXQUFXLEdBQUcsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFVBQVUsQ0FBQzt3QkFDakQsS0FBSyxFQUFFOzRCQUNOLEVBQUUsRUFBRSxFQUFFO3lCQUNOO3dCQUNELE9BQU8sRUFBRSxPQUFPO3FCQUNoQixDQUFDLENBQUM7b0JBQ0gsSUFBSSxXQUFXLEVBQUUsQ0FBQzt3QkFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDO29CQUM1RCxDQUFDO29CQUNELFlBQVksQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDLENBQUM7Z0JBQ2hDLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxJQUFJLFdBQVcsQ0FBQyxDQUFDLENBQUMsRUFBRSxhQUFhLEVBQUUsRUFBRSxFQUFFLENBQUM7d0JBQ3ZDLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLEdBQUcsTUFBTSxJQUFBLGlDQUF5QixFQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsRUFBRSxhQUFhLEVBQUUsRUFBRSxDQUFDLENBQUM7d0JBQ2xHLE9BQU8sV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsQ0FBQyxPQUFPLENBQUM7d0JBQzVDLE9BQU8sV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsQ0FBQyxpQkFBaUIsQ0FBQzt3QkFDdEQsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLE9BQU8sQ0FBQzt3QkFDNUMsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQzt3QkFDN0MsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLFlBQVksQ0FBQzt3QkFDakQsT0FBTyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQztvQkFDOUMsQ0FBQztvQkFDRCxZQUFZLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUNuQyxDQUFDO1lBQ0YsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLFlBQVksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDekIsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUNGLENBQUM7UUFDRixPQUFPLFlBQVksQ0FBQztJQUNyQixDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU8sQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUNmLENBQUM7QUFDRixDQUFDO0FBeENELGtFQXdDQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx3QkFBd0IsQ0FDN0MsS0FBOEMsRUFDOUMsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ2xELENBQUM7QUFORCw0REFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwrQkFBK0IsQ0FDcEQsS0FBcUQsRUFDckQsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsZ0JBQWdCLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDekQsQ0FBQztBQU5ELDBFQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUM1QyxLQUE2QyxFQUM3QyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDakQsQ0FBQztBQU5ELDBEQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUMxQyxLQUEyQyxFQUMzQyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLFdBQVcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsTUFBTSxDQUFDO1FBQ2pELEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDO1FBQ2pCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxXQUFXLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDdkUsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLFdBQVcsQ0FBQyxhQUFhLENBQUMsQ0FBQyxDQUFDO0lBQzdELENBQUM7SUFDRCxPQUFPLFdBQVcsQ0FBQztBQUNwQixDQUFDO0FBZkQsc0RBZUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUseUJBQXlCLENBQzlDLEtBQStDLEVBQy9DLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLFdBQVcsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDM0MsSUFBSSxZQUFZLEdBQUcsTUFBTSxNQUFNLENBQUMsV0FBVyxDQUFDLFFBQVEsQ0FBQztRQUNwRCxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLFdBQVcsSUFBSSxZQUFZLEVBQUUsQ0FBQztRQUN0QyxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7WUFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFdBQVcsQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLFdBQVcsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUN2RSxJQUFBLHNDQUE4QixFQUFDLENBQUMsV0FBVyxDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUM7UUFDN0QsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLFlBQVksQ0FBQztBQUNyQixDQUFDO0FBakJELDhEQWlCQyJ9