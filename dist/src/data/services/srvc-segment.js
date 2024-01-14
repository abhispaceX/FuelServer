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
    OperatingUnit: true,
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
        segment[0].OperatingUnit = await (0, index_1.srvcOperatingUnitReadById)(segment[0].OperatingUnit.id);
        delete segment[0].OperatingUnit.Address;
        delete segment[0].OperatingUnit.OperatingUnitType;
        delete segment[0].OperatingUnit.Project;
        delete segment[0].OperatingUnit.Segments;
        delete segment[0].OperatingUnit.SegmentTypes;
        delete segment[0].OperatingUnit.Triggers;
        segment[0].SegmentType = await srvcSegmentReadById(segment[0].SegmentType.id);
        delete segment[0].SegmentType.OperatingUnit;
        delete segment[0].SegmentType.Segments;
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
            segment[0].OperatingUnit = await (0, index_1.srvcOperatingUnitReadById)(segment[0].OperatingUnit.id);
            delete segment[0].OperatingUnit.Address;
            delete segment[0].OperatingUnit.OperatingUnitType;
            delete segment[0].OperatingUnit.Project;
            delete segment[0].OperatingUnit.Segments;
            delete segment[0].OperatingUnit.SegmentTypes;
            delete segment[0].OperatingUnit.Triggers;
            segment[0].SegmentType = await srvcSegmentReadById(segment[0].SegmentType.id);
            delete segment[0].SegmentType.OperatingUnit;
            delete segment[0].SegmentType.Segments;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zZWdtZW50LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1zZWdtZW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUE2STtBQUM3SSxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBdUJyQyxxQ0FBcUM7QUFDckMsdUJBQXVCO0FBQ3ZCLFlBQVk7QUFDWixVQUFVO0FBQ1YscUJBQXFCO0FBRXJCLElBQUksT0FBTyxHQUFHO0lBQ1YsYUFBYSxFQUFFLElBQUk7SUFDbkIsUUFBUSxFQUFFLElBQUk7SUFDZCxNQUFNLEVBQUUsSUFBSTtJQUNaLFdBQVcsRUFBRSxJQUFJLEVBQUUsT0FBTztDQUM3QixDQUFBO0FBRUQsU0FBZ0Isd0JBQXdCLENBQUMsUUFBK0I7SUFDdkUsSUFBSSxRQUFRLEVBQUU7UUFDYixRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBc0IsRUFBRSxFQUFFO1lBQ3ZDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRTtnQkFDVixpQkFBUSxDQUFDLE9BQU87cUJBQ2QsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7b0JBQ2pCLElBQUksT0FBTzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDdkUsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO2FBQ0o7UUFDRixDQUFDLENBQUMsQ0FBQztLQUNIO0FBQ0YsQ0FBQztBQWxCRCw0REFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUUsS0FBdUMsRUFBRSxVQUFzQztJQUN2SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFHLENBQUMsVUFBVSxFQUFFO1FBQ2YsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTtRQUM1RCxJQUFBLHNDQUE4QixFQUFDLENBQUMsT0FBTyxDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUM7UUFDeEQsSUFBQSxvQ0FBNEIsRUFBQyxDQUFDLE9BQU8sQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDO0tBQ3BEO0lBQ0QsT0FBTyxPQUFPLENBQUE7QUFDZixDQUFDO0FBWkQsOENBWUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQUUsS0FBMkMsRUFBRSxVQUFzQztJQUMvSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3ZDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENBQUE7SUFDM0IsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQztRQUM1QyxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILEtBQUksSUFBSSxPQUFPLElBQUksUUFBUSxFQUFFO1FBQzVCLElBQUcsQ0FBQyxVQUFVLEVBQUU7WUFDZixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO1lBQzVELElBQUEsc0NBQThCLEVBQUMsQ0FBQyxPQUFPLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQztZQUN4RCxJQUFBLG9DQUE0QixFQUFDLENBQUMsT0FBTyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUM7U0FDcEQ7S0FDRDtJQUNELE9BQU8sUUFBUSxDQUFBO0FBQ2hCLENBQUM7QUFoQkQsc0RBZ0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUFFLEtBQXVDLEVBQUUsVUFBc0M7SUFDdkgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQztRQUN6QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBRyxDQUFDLFVBQVUsRUFBRTtRQUNmLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFDLENBQUMsQ0FBQyxDQUFBO1FBQzlDLElBQUEsc0NBQThCLEVBQUMsQ0FBQyxPQUFPLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQztRQUN4RCxJQUFBLG9DQUE0QixFQUFDLENBQUMsT0FBTyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUM7S0FDcEQ7SUFDRCxPQUFPLE9BQU8sQ0FBQTtBQUNmLENBQUM7QUFaRCw4Q0FZQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBRSxLQUEyQyxFQUFFLFVBQXNDO0lBQy9ILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUM7UUFDNUMsS0FBSyxFQUFFLEtBQUssQ0FBQyxLQUFLO1FBQ2xCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDdkMsS0FBSSxJQUFJLE9BQU8sSUFBSSxRQUFRLEVBQUU7UUFDNUIsSUFBRyxDQUFDLFVBQVUsRUFBRTtZQUNmLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFDLENBQUMsQ0FBQyxDQUFBO1lBQzlDLElBQUEsc0NBQThCLEVBQUMsQ0FBQyxPQUFPLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQztZQUN4RCxJQUFBLG9DQUE0QixFQUFDLENBQUMsT0FBTyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUM7U0FDcEQ7S0FDRDtJQUNELE9BQU8sUUFBUSxDQUFBO0FBQ2hCLENBQUM7QUFmRCxzREFlQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxlQUFlLENBQUUsS0FBMkMsRUFBRSxVQUFzQztJQUN6SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDL0MsQ0FBQztBQUhELDBDQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUFFLEVBQVUsRUFBRSxVQUFzQztJQUM1RixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxFQUFFLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDN0QsSUFBRyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsRUFBQztRQUNkLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDO1lBQ3pDLEtBQUssRUFBRTtnQkFDTixFQUFFLEVBQUUsRUFBRTthQUNOO1lBQ0QsT0FBTyxFQUFFLE9BQU87U0FDaEIsQ0FBQyxDQUFDO1FBQ0gsSUFBRyxPQUFPLEVBQUM7WUFDVixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7U0FDcEQ7UUFDRCxPQUFPLE9BQU8sQ0FBQTtLQUNkO1NBQ0k7UUFDSixPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxHQUFHLE1BQU0sSUFBQSxpQ0FBeUIsRUFBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBQ3hGLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsQ0FBQyxPQUFPLENBQUE7UUFDdkMsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLGlCQUFpQixDQUFBO1FBQ2pELE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsQ0FBQyxPQUFPLENBQUE7UUFDdkMsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQTtRQUN4QyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsWUFBWSxDQUFBO1FBQzVDLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsQ0FBQyxRQUFRLENBQUE7UUFDeEMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLFdBQVcsR0FBRyxNQUFNLG1CQUFtQixDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDOUUsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsV0FBVyxDQUFDLGFBQWEsQ0FBQTtRQUMzQyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsUUFBUSxDQUFBO1FBQ3RDLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFBO0tBQ2pCO0FBQ0YsQ0FBQztBQTVCRCxrREE0QkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQUUsR0FBYSxFQUFFLFVBQXNDO0lBQ25HLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksUUFBUSxHQUFRLEVBQUUsQ0FBQTtJQUN0QixNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEVBQUU7UUFDdEMsSUFBSSxPQUFPLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsRUFBRSxFQUFDLENBQUMsQ0FBQyxDQUFBO1FBQzdELElBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUM7WUFDZCxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQztnQkFDekMsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxFQUFFO2lCQUNOO2dCQUNELE9BQU8sRUFBRSxPQUFPO2FBQ2hCLENBQUMsQ0FBQztZQUNILElBQUcsT0FBTyxFQUFDO2dCQUNWLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBQyxDQUFDLENBQUMsQ0FBQTthQUNwRDtZQUNELFFBQVEsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUE7U0FDdEI7YUFDSTtZQUNKLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLEdBQUcsTUFBTSxJQUFBLGlDQUF5QixFQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDeEYsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLE9BQU8sQ0FBQTtZQUN2QyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsaUJBQWlCLENBQUE7WUFDakQsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLE9BQU8sQ0FBQTtZQUN2QyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsUUFBUSxDQUFBO1lBQ3hDLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGFBQWEsQ0FBQyxZQUFZLENBQUE7WUFDNUMsT0FBTyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQTtZQUN4QyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsV0FBVyxHQUFHLE1BQU0sbUJBQW1CLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUMsQ0FBQztZQUM5RSxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsYUFBYSxDQUFBO1lBQzNDLE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxRQUFRLENBQUE7WUFDdEMsUUFBUSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQTtTQUN6QjtJQUNGLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFDSixPQUFPLFFBQVEsQ0FBQTtBQUNoQixDQUFDO0FBaENELDBEQWdDQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxvQkFBb0IsQ0FBRSxLQUEwQyxFQUFFLFVBQXNDO0lBQzdILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUM5QyxDQUFDO0FBSEQsb0RBR0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsMkJBQTJCLENBQUUsS0FBaUQsRUFBRSxVQUFzQztJQUMzSSxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxnQkFBZ0IsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNyRCxDQUFDO0FBSEQsa0VBR0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQUUsS0FBeUMsRUFBRSxVQUFzQztJQUMzSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDN0MsQ0FBQztBQUhELGtEQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUFFLEtBQXVDLEVBQUUsVUFBc0M7SUFDdkgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQztRQUN6QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUcsQ0FBQyxVQUFVLEVBQUU7UUFDZixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO1FBQzVELElBQUEsc0NBQThCLEVBQUMsQ0FBQyxPQUFPLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQztRQUN4RCxJQUFBLG9DQUE0QixFQUFDLENBQUMsT0FBTyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUM7S0FDcEQ7SUFDRCxPQUFPLE9BQU8sQ0FBQTtBQUNmLENBQUM7QUFiRCw4Q0FhQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FBRSxLQUEyQyxFQUFFLFVBQXNDO0lBQy9ILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDdkMsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQztRQUM1QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSSxJQUFJLE9BQU8sSUFBSSxRQUFRLEVBQUU7UUFDNUIsSUFBRyxDQUFDLFVBQVUsRUFBRTtZQUNmLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7WUFDNUQsSUFBQSxzQ0FBOEIsRUFBQyxDQUFDLE9BQU8sQ0FBQyxhQUFhLENBQUMsQ0FBQyxDQUFDO1lBQ3hELElBQUEsb0NBQTRCLEVBQUMsQ0FBQyxPQUFPLENBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQztTQUNwRDtLQUNEO0lBQ0QsT0FBTyxRQUFRLENBQUE7QUFDaEIsQ0FBQztBQWZELHNEQWVDIn0=