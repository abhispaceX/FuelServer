"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSpaceUpdateMany = exports.srvcSpaceUpdate = exports.srvcSpaceReadMany = exports.srvcSpaceReadFirstorThrow = exports.srvcSpaceReadFirst = exports.srvcSpaceReadManyById = exports.srvcSpaceReadById = exports.srvcSpaceRead = exports.srvcSpaceDeleteMany = exports.srvcSpaceDelete = exports.srvcSpaceCreateMany = exports.srvcSpaceCreate = exports.srvcSpaceCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// space will have accurate data of
// Address: true,
// SpaceType: false,
// Project: false,
// Segments: true,
// SegmentTypes: true,
// Triggers: ,
let include = {
    Address: {
        select: {
            id: true,
        },
    }, //{cud}
    SpaceType: true, //{cud}
    Project: {
        select: {
            id: true,
            name: true,
            pricingPolicyId: true,
            organizationId: true,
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
    SegmentTypes: true, //none
    Triggers: true,
};
function srvcSpaceCacheByObject(spaces) {
    if (spaces) {
        spaces.map((e) => {
            if (e?.id) {
                prisma_1.postgres.space
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((space) => {
                    if (space)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "space_" + space.id, data: space }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "space_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcSpaceCacheByObject = srvcSpaceCacheByObject;
/**
 * Creates an space and an associated account in a database.
 *
 * @param {postgresPrisma.SpaceCreateArgs} query - An object containing space and account data.
 * @returns {Promise<srvcSpaceCreateType>} - A Promise that resolves to the created space.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSpaceCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let space = await client.space.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "space_" + space.id, data: space }]);
        (0, index_1.srvcAddressCacheByObject)([space.Address]);
        (0, index_1.srvcProjectCacheByObject)([space.Project]);
        (0, index_1.srvcSpaceTypeCacheByObject)([space.SpaceType]);
    }
    return space;
}
exports.srvcSpaceCreate = srvcSpaceCreate;
/**
 * Creates an space and an associated account in a database.
 *
 * @param {postgresPrisma.SpaceCreateManyArgs} query - An object containing space and account data.
 * @returns {Promise<srvcSpaceCreateManyType>} - A Promise that resolves to the created space.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSpaceCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.space.createMany(query);
    let where = query.data;
    let spaces = await client.space.findMany({
        where: where,
        include: include,
    });
    for (let space of spaces) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "space_" + space.id, data: space }]);
            (0, index_1.srvcAddressCacheByObject)([space.Address]);
            (0, index_1.srvcProjectCacheByObject)([space.Project]);
            (0, index_1.srvcSpaceTypeCacheByObject)([space.SpaceType]);
        }
    }
    return spaces;
}
exports.srvcSpaceCreateMany = srvcSpaceCreateMany;
/**
 * Deletes an space, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SpaceDeleteArgs} query - An object containing information related to the space to be deleted.
 * @returns {Promise<srvcSpaceDeleteType>} - A Promise that resolves to the deleted space if successful.
 * @throws {Error} - If the space or associated entities are not found or the operation is not valid.
 */
async function srvcSpaceDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let space = await client.space.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "space_" + space.id }]);
        (0, index_1.srvcAddressCacheByObject)([space.Address]);
        (0, index_1.srvcProjectCacheByObject)([space.Project]);
        (0, index_1.srvcSpaceTypeCacheByObject)([space.SpaceType]);
    }
    return space;
}
exports.srvcSpaceDelete = srvcSpaceDelete;
/**
 * Deletes an space, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SpaceDeleteManyArgs} query - An object containing information related to the space to be deleted.
 * @returns {Promise<srvcSpaceDeleteManyType>} - A Promise that resolves to the deleted space if successful.
 * @throws {Error} - If the space or associated entities are not found or the operation is not valid.
 */
async function srvcSpaceDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let spaces = await client.space.findMany({
        where: query.where,
        include: include,
    });
    await client.space.deleteMany(query);
    for (let space of spaces) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "space_" + space.id }]);
            (0, index_1.srvcAddressCacheByObject)([space.Address]);
            (0, index_1.srvcProjectCacheByObject)([space.Project]);
            (0, index_1.srvcSpaceTypeCacheByObject)([space.SpaceType]);
        }
    }
    return spaces;
}
exports.srvcSpaceDeleteMany = srvcSpaceDeleteMany;
/**
 * Finds and retrieves an space from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceFindUniqueArgs} query - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.space.findUnique(query);
}
exports.srvcSpaceRead = srvcSpaceRead;
/**
 * Finds and retrieves an space from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadByIdType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let space = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "space_" + id }]);
        if (!space[0]) {
            space = await client.space.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (space) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "space_" + id, data: space }]);
            }
            return space;
        }
        else {
            if (space[0]?.Project?.id) {
                space[0].Project = await (0, index_1.srvcProjectReadById)(space[0]?.Project?.id);
                delete space[0].Project.Address;
                delete space[0].Project.Documents;
                delete space[0].Project.Spaces;
                delete space[0].Project.SpaceTypes;
                delete space[0].Project.Organization;
                delete space[0].Project.ProjectType;
                delete space[0].Project.ServiceReports;
                delete space[0].Project.Tickets;
                delete space[0].Project.PricingPolicy;
            }
            if (space[0]?.SpaceType?.id) {
                space[0].SpaceType = await (0, index_1.srvcSpaceTypeReadById)(space[0]?.SpaceType?.id);
                delete space[0].SpaceType.Spaces;
                delete space[0].SpaceType.Project;
            }
            return space[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcSpaceReadById = srvcSpaceReadById;
/**
 * Finds and retrieves spaces from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadManyByIdType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let spaces = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let space = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "space_" + id }]);
                if (!space[0]) {
                    space = await client.space.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (space) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "space_" + id, data: space }]);
                    }
                    spaces.push(space);
                }
                else {
                    if (space[0]?.Project?.id) {
                        space[0].Project = await (0, index_1.srvcProjectReadById)(space[0]?.Project?.id);
                        delete space[0].Project.Address;
                        delete space[0].Project.Documents;
                        delete space[0].Project.Spaces;
                        delete space[0].Project.SpaceTypes;
                        delete space[0].Project.Organization;
                        delete space[0].Project.ProjectType;
                        delete space[0].Project.ServiceReports;
                        delete space[0].Project.Tickets;
                        delete space[0].Project.PricingPolicy;
                    }
                    if (space[0]?.SpaceType?.id) {
                        space[0].SpaceType = await (0, index_1.srvcSpaceTypeReadById)(space[0]?.SpaceType?.id);
                        delete space[0].SpaceType.Spaces;
                        delete space[0].SpaceType.Project;
                    }
                    spaces.push(space[0]);
                }
            }
            else {
                spaces.push(null);
            }
        }));
        return spaces;
    }
    else {
        return [null];
    }
}
exports.srvcSpaceReadManyById = srvcSpaceReadManyById;
/**
 * Finds and retrieves first space from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceFindFirstArgs} query - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadFirstType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.space.findFirst(query);
}
exports.srvcSpaceReadFirst = srvcSpaceReadFirst;
/**
 * Finds and retrieves first space from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SpaceFindFirstOrThrowArgs} query - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadFirstorThrowType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.space.findFirstOrThrow(query);
}
exports.srvcSpaceReadFirstorThrow = srvcSpaceReadFirstorThrow;
/**
 * Finds and retrieves spaces from a database based on specified criteria.
 *
 * @param {postgresPrisma.SpaceFindManyArgs} query - An object containing search criteria and options for space retrieval.
 * @returns {Promise<srvcSpaceReadManyType>} - A Promise that resolves to an array of spaces that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSpaceReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.space.findMany(query);
}
exports.srvcSpaceReadMany = srvcSpaceReadMany;
/**
 * Updates a space in a database based on the provided data.
 *
 * @param {postgresPrisma.SpaceUpdateArgs} query - An object containing information for updating the space.
 * @returns {Promise<srvcSpaceUpdateType>} - A Promise that resolves to the updated space if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSpaceUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let space = await client.space.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "space_" + space.id, data: space }]);
        (0, index_1.srvcAddressCacheByObject)([space.Address]);
        (0, index_1.srvcProjectCacheByObject)([space.Project]);
        (0, index_1.srvcSpaceTypeCacheByObject)([space.SpaceType]);
    }
    return space;
}
exports.srvcSpaceUpdate = srvcSpaceUpdate;
/**
 * Updates spaces in a database based on the provided data.
 *
 * @param {postgresPrisma.SpaceUpdateManyArgs} query - An object containing information for updating the space.
 * @returns {Promise<srvcSpaceUpdateManyType>} - A Promise that resolves to the updated space if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSpaceUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.space.updateMany(query);
    let spaces = await client.space.findMany({
        where: query.where,
        include: include,
    });
    for (let space of spaces) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "space_" + space.id, data: space }]);
            (0, index_1.srvcAddressCacheByObject)([space.Address]);
            (0, index_1.srvcProjectCacheByObject)([space.Project]);
            (0, index_1.srvcSpaceTypeCacheByObject)([space.SpaceType]);
        }
    }
    return spaces;
}
exports.srvcSpaceUpdateMany = srvcSpaceUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zcGFjZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc3BhY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBVWlCO0FBQ2pCLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUE4Q3JDLG1DQUFtQztBQUNuQyxpQkFBaUI7QUFDakIsb0JBQW9CO0FBQ3BCLGtCQUFrQjtBQUNsQixrQkFBa0I7QUFDbEIsc0JBQXNCO0FBQ3RCLGNBQWM7QUFFZCxJQUFJLE9BQU8sR0FBRztJQUNiLE9BQU8sRUFBRTtRQUNSLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1NBQ1I7S0FDRCxFQUFFLE9BQU87SUFDVixTQUFTLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDeEIsT0FBTyxFQUFFO1FBQ1IsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLGVBQWUsRUFBRSxJQUFJO1lBQ3JCLGNBQWMsRUFBRSxJQUFJO1NBQ3BCO0tBQ0QsRUFBRSxPQUFPO0lBQ1YsUUFBUSxFQUFFO1FBQ1QsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLE9BQU8sRUFBRSxJQUFJO1lBQ2IsU0FBUyxFQUFFLElBQUk7U0FDZjtLQUNELEVBQUUsTUFBTTtJQUNULFlBQVksRUFBRSxJQUFJLEVBQUUsTUFBTTtJQUMxQixRQUFRLEVBQUUsSUFBSTtDQUNkLENBQUM7QUFFRixTQUFnQixzQkFBc0IsQ0FBQyxNQUFhO0lBQ25ELElBQUksTUFBTSxFQUFFLENBQUM7UUFDWixNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDckIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxLQUFLO3FCQUNaLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JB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