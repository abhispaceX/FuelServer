"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSegmentUpdateMany = exports.srvcSegmentUpdate = exports.srvcSegmentReadMany = exports.srvcSegmentReadFirstorThrow = exports.srvcSegmentReadFirst = exports.srvcSegmentReadManyById = exports.srvcSegmentReadById = exports.srvcSegmentRead = exports.srvcSegmentDeleteMany = exports.srvcSegmentDelete = exports.srvcSegmentCreateMany = exports.srvcSegmentCreate = exports.srvcSegmentCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// segment will have accurate data of
// OperatingUnit: false
// Routines:
// Scenes:
// SegmentType: false
let include = {
    OperatingUnit: true, //{cud}
    Routines: true,
    Scenes: true,
    SegmentType: true, //{cud}
};
function srvcSegmentCacheByObject(segments) {
    if (segments) {
        segments.map((e) => {
            if (e?.id) {
                prisma_1.postgres.segment
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((segment) => {
                    if (segment)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: segment.id, data: segment }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcSegmentCacheByObject = srvcSegmentCacheByObject;
/**
 * Creates an segment and an associated account in a database.
 *
 * @param {postgresPrisma.SegmentCreateArgs} query - An object containing segment and account data.
 * @returns {Promise<srvcSegmentCreateType>} - A Promise that resolves to the created segment.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSegmentCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segment = await client.segment.create({
        data: query.data,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: segment.id, data: segment }]);
        (0, index_1.srvcOperatingUnitCacheByObject)([segment.OperatingUnit]);
        (0, index_1.srvcSegmentTypeCacheByObject)([segment.SegmentType]);
    }
    return segment;
}
exports.srvcSegmentCreate = srvcSegmentCreate;
/**
 * Creates an segment and an associated account in a database.
 *
 * @param {postgresPrisma.SegmentCreateManyArgs} query - An object containing segment and account data.
 * @returns {Promise<srvcSegmentCreateManyType>} - A Promise that resolves to the created segment.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSegmentCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.segment.createMany(query);
    let where = query.data;
    let segments = await client.segment.findMany({
        where: where,
        include: include
    });
    for (let segment of segments) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: segment.id, data: segment }]);
            (0, index_1.srvcOperatingUnitCacheByObject)([segment.OperatingUnit]);
            (0, index_1.srvcSegmentTypeCacheByObject)([segment.SegmentType]);
        }
    }
    return segments;
}
exports.srvcSegmentCreateMany = srvcSegmentCreateMany;
/**
 * Deletes an segment, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SegmentDeleteArgs} query - An object containing information related to the segment to be deleted.
 * @returns {Promise<srvcSegmentDeleteType>} - A Promise that resolves to the deleted segment if successful.
 * @throws {Error} - If the segment or associated entities are not found or the operation is not valid.
 */
async function srvcSegmentDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segment = await client.segment.delete({
        where: query.where,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: segment.id }]);
        (0, index_1.srvcOperatingUnitCacheByObject)([segment.OperatingUnit]);
        (0, index_1.srvcSegmentTypeCacheByObject)([segment.SegmentType]);
    }
    return segment;
}
exports.srvcSegmentDelete = srvcSegmentDelete;
/**
 * Deletes an segment, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SegmentDeleteManyArgs} query - An object containing information related to the segment to be deleted.
 * @returns {Promise<srvcSegmentDeleteManyType>} - A Promise that resolves to the deleted segment if successful.
 * @throws {Error} - If the segment or associated entities are not found or the operation is not valid.
 */
async function srvcSegmentDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segments = await client.segment.findMany({
        where: query.where,
        include: include
    });
    await client.segment.deleteMany(query);
    for (let segment of segments) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: segment.id }]);
            (0, index_1.srvcOperatingUnitCacheByObject)([segment.OperatingUnit]);
            (0, index_1.srvcSegmentTypeCacheByObject)([segment.SegmentType]);
        }
    }
    return segments;
}
exports.srvcSegmentDeleteMany = srvcSegmentDeleteMany;
/**
 * Finds and retrieves an segment from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentFindUniqueArgs} query - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.segment.findUnique(query);
}
exports.srvcSegmentRead = srvcSegmentRead;
/**
 * Finds and retrieves an segment from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadByIdType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentReadById(id, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segment = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!segment[0]) {
        segment = await client.segment.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (segment) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: segment }]);
        }
        return segment;
    }
    else {
        if (segment[0]?.OperatingUnit?.id) {
            segment[0].OperatingUnit = await (0, index_1.srvcOperatingUnitReadById)(segment[0]?.OperatingUnit?.id);
            delete segment[0].OperatingUnit.Address;
            delete segment[0].OperatingUnit.OperatingUnitType;
            delete segment[0].OperatingUnit.Project;
            delete segment[0].OperatingUnit.Segments;
            delete segment[0].OperatingUnit.SegmentTypes;
            delete segment[0].OperatingUnit.Triggers;
        }
        if (segment[0]?.SegmentType?.id) {
            segment[0].SegmentType = await srvcSegmentReadById(segment[0]?.SegmentType?.id);
            delete segment[0].SegmentType.OperatingUnit;
            delete segment[0].SegmentType.Segments;
        }
        return segment[0];
    }
}
exports.srvcSegmentReadById = srvcSegmentReadById;
/**
 * Finds and retrieves segments from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadManyByIdType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentReadManyById(ids, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segments = [];
    await Promise.all(ids.map(async (id) => {
        let segment = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!segment[0]) {
            segment = await client.segment.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (segment) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: segment }]);
            }
            segments.push(segment);
        }
        else {
            if (segment[0]?.OperatingUnit?.id) {
                segment[0].OperatingUnit = await (0, index_1.srvcOperatingUnitReadById)(segment[0]?.OperatingUnit?.id);
                delete segment[0].OperatingUnit.Address;
                delete segment[0].OperatingUnit.OperatingUnitType;
                delete segment[0].OperatingUnit.Project;
                delete segment[0].OperatingUnit.Segments;
                delete segment[0].OperatingUnit.SegmentTypes;
                delete segment[0].OperatingUnit.Triggers;
            }
            if (segment[0]?.SegmentType?.id) {
                segment[0].SegmentType = await srvcSegmentReadById(segment[0]?.SegmentType?.id);
                delete segment[0].SegmentType.OperatingUnit;
                delete segment[0].SegmentType.Segments;
            }
            segments.push(segment[0]);
        }
    }));
    return segments;
}
exports.srvcSegmentReadManyById = srvcSegmentReadManyById;
/**
 * Finds and retrieves first segment from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentFindFirstArgs} query - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadFirstType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.segment.findFirst(query);
}
exports.srvcSegmentReadFirst = srvcSegmentReadFirst;
/**
 * Finds and retrieves first segment from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SegmentFindFirstOrThrowArgs} query - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadFirstorThrowType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.segment.findFirstOrThrow(query);
}
exports.srvcSegmentReadFirstorThrow = srvcSegmentReadFirstorThrow;
/**
 * Finds and retrieves segments from a database based on specified criteria.
 *
 * @param {postgresPrisma.SegmentFindManyArgs} query - An object containing search criteria and options for segment retrieval.
 * @returns {Promise<srvcSegmentReadManyType>} - A Promise that resolves to an array of segments that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSegmentReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.segment.findMany(query);
}
exports.srvcSegmentReadMany = srvcSegmentReadMany;
/**
 * Updates a segment in a database based on the provided data.
 *
 * @param {postgresPrisma.SegmentUpdateArgs} query - An object containing information for updating the segment.
 * @returns {Promise<srvcSegmentUpdateType>} - A Promise that resolves to the updated segment if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSegmentUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let segment = await client.segment.update({
        where: query.where,
        data: query.data,
        include: include
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: segment.id, data: segment }]);
        (0, index_1.srvcOperatingUnitCacheByObject)([segment.OperatingUnit]);
        (0, index_1.srvcSegmentTypeCacheByObject)([segment.SegmentType]);
    }
    return segment;
}
exports.srvcSegmentUpdate = srvcSegmentUpdate;
/**
 * Updates segments in a database based on the provided data.
 *
 * @param {postgresPrisma.SegmentUpdateManyArgs} query - An object containing information for updating the segment.
 * @returns {Promise<srvcSegmentUpdateManyType>} - A Promise that resolves to the updated segment if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSegmentUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.segment.updateMany(query);
    let segments = await client.segment.findMany({
        where: query.where,
        include: include
    });
    for (let segment of segments) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: segment.id, data: segment }]);
            (0, index_1.srvcOperatingUnitCacheByObject)([segment.OperatingUnit]);
            (0, index_1.srvcSegmentTypeCacheByObject)([segment.SegmentType]);
        }
    }
    return segments;
}
exports.srvcSegmentUpdateMany = srvcSegmentUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZWdtZW50LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZWdtZW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUE2STtBQUM3SSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBdUJyQyxxQ0FBcUM7QUFDckMsdUJBQXVCO0FBQ3ZCLFlBQVk7QUFDWixVQUFVO0FBQ1YscUJBQXFCO0FBRXJCLElBQUksT0FBTyxHQUFHO0lBQ1YsYUFBYSxFQUFFLElBQUksRUFBRSxPQUFPO0lBQzVCLFFBQVEsRUFBRSxJQUFJO0lBQ2QsTUFBTSxFQUFFLElBQUk7SUFDWixXQUFXLEVBQUUsSUFBSSxFQUFFLE9BQU87Q0FDN0IsQ0FBQTtBQUVELFNBQWdCLHdCQUF3QixDQUFDLFFBQStCO0lBQ3ZFLElBQUksUUFBUSxFQUFFLENBQUM7UUFDZCxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBc0IsRUFBRSxFQUFFO1lBQ3ZDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsT0FBTztxQkFDZCxVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxPQUFPLEVBQUUsRUFBRTtvQkFDakIsSUFBSSxPQUFPO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUN2RSxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDakQsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCw0REFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUUsS0FBdUMsRUFBRSxVQUFzQztJQUN2SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFHLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDaEIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTtRQUM1RCxJQUFBLHNDQUE4QixFQUFDLENBQUMsT0FBTyxDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUM7UUFDeEQsSUFBQSxvQ0FBNEIsRUFBQyxDQUFDLE9BQU8sQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDO0lBQ3JELENBQUM7SUFDRCxPQUFPLE9BQU8sQ0FBQTtBQUNmLENBQUM7QUFaRCw4Q0FZQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBRSxLQUEyQyxFQUFFLFVBQXNDO0lBQy9ILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDdkMsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFDLElBQUksQ0FBQTtJQUMzQixJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDO1FBQzVDLEtBQUssRUFBRSxLQUFLO1FBQ1osT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSSxJQUFJLE9BQU8sSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUM3QixJQUFHLENBQUMsVUFBVSxFQUFFLENBQUM7WUFDaEIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTtZQUM1RCxJQUFBLHNDQUE4QixFQUFDLENBQUMsT0FBTyxDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUM7WUFDeEQsSUFBQSxvQ0FBNEIsRUFBQyxDQUFDLE9BQU8sQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDO1FBQ3JELENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxRQUFRLENBQUE7QUFDaEIsQ0FBQztBQWhCRCxzREFnQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUUsS0FBdUMsRUFBRSxVQUFzQztJQUN2SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFHLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDaEIsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUMsQ0FBQyxDQUFDLENBQUE7UUFDOUMsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLE9BQU8sQ0FBQyxhQUFhLENBQUMsQ0FBQyxDQUFDO1FBQ3hELElBQUEsb0NBQTRCLEVBQUMsQ0FBQyxPQUFPLENBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQztJQUNyRCxDQUFDO0lBQ0QsT0FBTyxPQUFPLENBQUE7QUFDZixDQUFDO0FBWkQsOENBWUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUUsS0FBMkMsRUFBRSxVQUFzQztJQUMvSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDO1FBQzVDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3ZDLEtBQUksSUFBSSxPQUFPLElBQUksUUFBUSxFQUFFLENBQUM7UUFDN0IsSUFBRyxDQUFDLFVBQVUsRUFBRSxDQUFDO1lBQ2hCLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFDLENBQUMsQ0FBQyxDQUFBO1lBQzlDLElBQUEsc0NBQThCLEVBQUMsQ0FBQyxPQUFPLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQztZQUN4RCxJQUFBLG9DQUE0QixFQUFDLENBQUMsT0FBTyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUM7UUFDckQsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLFFBQVEsQ0FBQTtBQUNoQixDQUFDO0FBZkQsc0RBZUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUFFLEtBQTJDLEVBQUUsVUFBc0M7SUFDekgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQy9DLENBQUM7QUFIRCwwQ0FHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FBRSxFQUFVLEVBQUUsVUFBc0M7SUFDNUYsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxPQUFPLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsRUFBRSxFQUFDLENBQUMsQ0FBQyxDQUFBO0lBQzdELElBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUMsQ0FBQztRQUNmLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDO1lBQ3pDLEtBQUssRUFBRTtnQkFDTixFQUFFLEVBQUUsRUFBRTthQUNOO1lBQ0QsT0FBTyxFQUFFLE9BQU87U0FDaEIsQ0FBQyxDQUFDO1FBQ0gsSUFBRyxPQUFPLEVBQUMsQ0FBQztZQUNYLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTtRQUNyRCxDQUFDO1FBQ0QsT0FBTyxPQUFPLENBQUE7SUFDZixDQUFDO1NBQ0ksQ0FBQztRQUNMLElBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLGFBQWEsRUFBRSxFQUFFLEVBQUUsQ0FBQztZQUNsQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxHQUFHLE1BQU0sSUFBQSxpQ0FBeUIsRUFBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsYUFBYSxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQzFGLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsQ0FBQyxPQUFPLENBQUE7WUFDdkMsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLGlCQUFpQixDQUFBO1lBQ2pELE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsQ0FBQyxPQUFPLENBQUE7WUFDdkMsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQTtZQUN4QyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsWUFBWSxDQUFBO1lBQzVDLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsQ0FBQyxRQUFRLENBQUE7UUFDekMsQ0FBQztRQUNELElBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLFdBQVcsRUFBRSxFQUFFLEVBQUUsQ0FBQztZQUNoQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsV0FBVyxHQUFHLE1BQU0sbUJBQW1CLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLFdBQVcsRUFBRSxFQUFFLENBQUMsQ0FBQztZQUNoRixPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsYUFBYSxDQUFBO1lBQzNDLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxRQUFRLENBQUE7UUFDdkMsQ0FBQztRQUNELE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFBO0lBQ2xCLENBQUM7QUFDRixDQUFDO0FBaENELGtEQWdDQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FBRSxHQUFhLEVBQUUsVUFBc0M7SUFDbkcsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxRQUFRLEdBQVEsRUFBRSxDQUFBO0lBQ3RCLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRTtRQUN0QyxJQUFJLE9BQU8sR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxFQUFFLEVBQUMsQ0FBQyxDQUFDLENBQUE7UUFDN0QsSUFBRyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBQyxDQUFDO1lBQ2YsT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUM7Z0JBQ3pDLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsRUFBRTtpQkFDTjtnQkFDRCxPQUFPLEVBQUUsT0FBTzthQUNoQixDQUFDLENBQUM7WUFDSCxJQUFHLE9BQU8sRUFBQyxDQUFDO2dCQUNYLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTtZQUNyRCxDQUFDO1lBQ0QsUUFBUSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQTtRQUN2QixDQUFDO2FBQ0ksQ0FBQztZQUNMLElBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLGFBQWEsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDbEMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsR0FBRyxNQUFNLElBQUEsaUNBQXlCLEVBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFLGFBQWEsRUFBRSxFQUFFLENBQUMsQ0FBQztnQkFDMUYsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLE9BQU8sQ0FBQTtnQkFDdkMsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLGlCQUFpQixDQUFBO2dCQUNqRCxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsT0FBTyxDQUFBO2dCQUN2QyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsUUFBUSxDQUFBO2dCQUN4QyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsWUFBWSxDQUFBO2dCQUM1QyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsUUFBUSxDQUFBO1lBQ3pDLENBQUM7WUFDRCxJQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBRSxXQUFXLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ2hDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxXQUFXLEdBQUcsTUFBTSxtQkFBbUIsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsV0FBVyxFQUFFLEVBQUUsQ0FBQyxDQUFDO2dCQUNoRixPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsYUFBYSxDQUFBO2dCQUMzQyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsUUFBUSxDQUFBO1lBQ3ZDLENBQUM7WUFDRCxRQUFRLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFBO1FBQzFCLENBQUM7SUFDRixDQUFDLENBQUMsQ0FBQyxDQUFDO0lBQ0osT0FBTyxRQUFRLENBQUE7QUFDaEIsQ0FBQztBQXBDRCwwREFvQ0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsb0JBQW9CLENBQUUsS0FBMEMsRUFBRSxVQUFzQztJQUM3SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDOUMsQ0FBQztBQUhELG9EQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLDJCQUEyQixDQUFFLEtBQWlELEVBQUUsVUFBc0M7SUFDM0ksSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsZ0JBQWdCLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDckQsQ0FBQztBQUhELGtFQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFFLEtBQXlDLEVBQUUsVUFBc0M7SUFDM0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzdDLENBQUM7QUFIRCxrREFHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FBRSxLQUF1QyxFQUFFLFVBQXNDO0lBQ3ZILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUM7UUFDekMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFHLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDaEIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTtRQUM1RCxJQUFBLHNDQUE4QixFQUFDLENBQUMsT0FBTyxDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUM7UUFDeEQsSUFBQSxvQ0FBNEIsRUFBQyxDQUFDLE9BQU8sQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDO0lBQ3JELENBQUM7SUFDRCxPQUFPLE9BQU8sQ0FBQTtBQUNmLENBQUM7QUFiRCw4Q0FhQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBRSxLQUEyQyxFQUFFLFVBQXNDO0lBQy9ILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDdkMsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQztRQUM1QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSSxJQUFJLE9BQU8sSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUM3QixJQUFHLENBQUMsVUFBVSxFQUFFLENBQUM7WUFDaEIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTtZQUM1RCxJQUFBLHNDQUE4QixFQUFDLENBQUMsT0FBTyxDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUM7WUFDeEQsSUFBQSxvQ0FBNEIsRUFBQyxDQUFDLE9BQU8sQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDO1FBQ3JELENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxRQUFRLENBQUE7QUFDaEIsQ0FBQztBQWZELHNEQWVDIn0=