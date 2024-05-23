"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSceneUpdateMany = exports.srvcSceneUpdate = exports.srvcSceneReadMany = exports.srvcSceneReadFirstorThrow = exports.srvcSceneReadFirst = exports.srvcSceneReadManyById = exports.srvcSceneReadById = exports.srvcSceneRead = exports.srvcSceneDeleteMany = exports.srvcSceneDelete = exports.srvcSceneCreateMany = exports.srvcSceneCreate = exports.srvcSceneCacheByObject = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ActionSequences: {
        select: {
            id: true,
            ActionId: true,
        },
    },
    AutomationLogs: true,
    Routines: true,
    Segment: {
        select: {
            id: true,
            name: true,
            spaceId: true,
            projectId: true,
        },
    },
};
function srvcSceneCacheByObject(scenes) {
    if (scenes) {
        scenes.map((e) => {
            if (e?.id) {
                prisma_1.postgres.scene
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((scene) => {
                    if (scene)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "scene_" + scene.id, data: scene }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "scene_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcSceneCacheByObject = srvcSceneCacheByObject;
/**
 * Creates an scene and an associated account in a database.
 *
 * @param {postgresPrisma.SceneCreateArgs} query - An object containing scene and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created scene.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSceneCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let scene = await client.scene.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "scene_" + scene.id, data: scene }]);
    return scene;
}
exports.srvcSceneCreate = srvcSceneCreate;
/**
 * Creates an scene and an associated account in a database.
 *
 * @param {postgresPrisma.SceneCreateManyArgs} query - An object containing scene and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created scene.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcSceneCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.scene.createMany(query);
    let where = query.data;
    let scenes = await client.scene.findMany({
        where: where,
        include: include,
    });
    for (let scene of scenes) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "scene_" + scene.id, data: scene }]);
    }
    return scenes;
}
exports.srvcSceneCreateMany = srvcSceneCreateMany;
/**
 * Deletes an scene, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SceneDeleteArgs} query - An object containing information related to the scene to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted scene if successful.
 * @throws {Error} - If the scene or associated entities are not found or the operation is not valid.
 */
async function srvcSceneDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let scene = await client.scene.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "scene_" + scene.id }]);
    return scene;
}
exports.srvcSceneDelete = srvcSceneDelete;
/**
 * Deletes an scene, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.SceneDeleteManyArgs} query - An object containing information related to the scene to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted scene if successful.
 * @throws {Error} - If the scene or associated entities are not found or the operation is not valid.
 */
async function srvcSceneDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let scenes = await client.scene.findMany({
        where: query.where,
        include: include,
    });
    await client.scene.deleteMany(query);
    for (let scene of scenes) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "scene_" + scene.id }]);
    }
    return scenes;
}
exports.srvcSceneDeleteMany = srvcSceneDeleteMany;
/**
 * Finds and retrieves an scene from a database based on specified criteria.
 *
 * @param {postgresPrisma.SceneFindUniqueArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSceneRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.scene.findUnique(query);
}
exports.srvcSceneRead = srvcSceneRead;
/**
 * Finds and retrieves an scene from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSceneReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let scene = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "scene_" + id }]);
        if (!scene[0]) {
            scene = await client.scene.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (scene) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "scene_" + id, data: scene }]);
            }
            return scene;
        }
        else {
            return scene[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcSceneReadById = srvcSceneReadById;
/**
 * Finds and retrieves scenes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSceneReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let scenes = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let scene = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "scene_" + id }]);
                if (!scene[0]) {
                    scene = await client.scene.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (scene) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "scene_" + id, data: scene }]);
                    }
                    scenes.push(scene);
                }
                else {
                    scenes.push(scene[0]);
                }
            }
            else {
                scenes.push(null);
            }
        }));
        return scenes;
    }
    else {
        return [null];
    }
}
exports.srvcSceneReadManyById = srvcSceneReadManyById;
/**
 * Finds and retrieves first scene from a database based on specified criteria.
 *
 * @param {postgresPrisma.SceneFindFirstArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSceneReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.scene.findFirst(query);
}
exports.srvcSceneReadFirst = srvcSceneReadFirst;
/**
 * Finds and retrieves first scene from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.SceneFindFirstOrThrowArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSceneReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.scene.findFirstOrThrow(query);
}
exports.srvcSceneReadFirstorThrow = srvcSceneReadFirstorThrow;
/**
 * Finds and retrieves scenes from a database based on specified criteria.
 *
 * @param {postgresPrisma.SceneFindManyArgs} query - An object containing search criteria and options for scene retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of scenes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcSceneReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.scene.findMany(query);
}
exports.srvcSceneReadMany = srvcSceneReadMany;
/**
 * Updates a scene in a database based on the provided data.
 *
 * @param {postgresPrisma.SceneUpdateArgs} query - An object containing information for updating the scene.
 * @returns {Promise<Object>} - A Promise that resolves to the updated scene if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSceneUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let scene = await client.scene.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "scene_" + scene.id, data: scene }]);
    return scene;
}
exports.srvcSceneUpdate = srvcSceneUpdate;
/**
 * Updates scenes in a database based on the provided data.
 *
 * @param {postgresPrisma.SceneUpdateManyArgs} query - An object containing information for updating the scene.
 * @returns {Promise<Object>} - A Promise that resolves to the updated scene if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcSceneUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.scene.updateMany(query);
    let scenes = await client.scene.findMany({
        where: query.where,
        include: include,
    });
    for (let scene of scenes) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "scene_" + scene.id, data: scene }]);
    }
    return scenes;
}
exports.srvcSceneUpdateMany = srvcSceneUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zY2VuZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc2NlbmUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQWtDckMsSUFBSSxPQUFPLEdBQUc7SUFDYixlQUFlLEVBQUU7UUFDaEIsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixRQUFRLEVBQUUsSUFBSTtTQUNkO0tBQ0Q7SUFDRCxjQUFjLEVBQUUsSUFBSTtJQUNwQixRQUFRLEVBQUUsSUFBSTtJQUNkLE9BQU8sRUFBRTtRQUNSLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixPQUFPLEVBQUUsSUFBSTtZQUNiLFNBQVMsRUFBRSxJQUFJO1NBQ2Y7S0FDRDtDQUNELENBQUM7QUFFRixTQUFnQixzQkFBc0IsQ0FBQyxNQUFhO0lBQ25ELElBQUksTUFBTSxFQUFFLENBQUM7UUFDWixNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDckIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxLQUFLO3FCQUNaLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLEtBQUssRUFBRSxFQUFFO29CQUNmLElBQUksS0FBSzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsUUFBUSxHQUFHLEtBQUssQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzVFLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxRQUFRLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDNUQsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCx3REFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUFDLEtBQXFDLEVBQUUsVUFBc0M7SUFDbEgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxLQUFLLEdBQUcsTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQztRQUNyQyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFFBQVEsR0FBRyxLQUFLLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDdEUsT0FBTyxLQUFLLENBQUM7QUFDZCxDQUFDO0FBUkQsMENBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3hDLEtBQXlDLEVBQ3pDLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDckMsSUFBSSxLQUFLLEdBQVEsS0FBSyxDQUFDLElBQUksQ0FBQztJQUM1QixJQUFJLE1BQU0sR0FBRyxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDO1FBQ3hDLEtBQUssRUFBRSxLQUFLO1FBQ1osT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLEtBQUssSUFBSSxNQUFNLEVBQUUsQ0FBQztRQUMxQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsUUFBUSxHQUFHLEtBQUssQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxDQUFDLENBQUMsQ0FBQztJQUN2RSxDQUFDO0lBQ0QsT0FBTyxNQUFNLENBQUM7QUFDZixDQUFDO0FBZkQsa0RBZUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUFDLEtBQXFDLEVBQUUsVUFBc0M7SUFDbEgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxLQUFLLEdBQUcsTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQztRQUNyQyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFFBQVEsR0FBRyxLQUFLLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQzFELE9BQU8sS0FBSyxDQUFDO0FBQ2QsQ0FBQztBQVJELDBDQVFDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxLQUF5QyxFQUN6QyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE1BQU0sR0FBRyxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDO1FBQ3hDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3JDLEtBQUssSUFBSSxLQUFLLElBQUksTUFBTSxFQUFFLENBQUM7UUFDMUIsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFFBQVEsR0FBRyxLQUFLLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO0lBQzNELENBQUM7SUFDRCxPQUFPLE1BQU0sQ0FBQztBQUNmLENBQUM7QUFkRCxrREFjQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxhQUFhLENBQUMsS0FBeUMsRUFBRSxVQUFzQztJQUNwSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDN0MsQ0FBQztBQUhELHNDQUdDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUFDLEVBQVUsRUFBRSxVQUFzQztJQUN6RixJQUFJLEVBQUUsRUFBRSxDQUFDO1FBQ1IsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7UUFDaEQsSUFBSSxLQUFLLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsUUFBUSxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUV6RSxJQUFJLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7WUFDZixLQUFLLEdBQUcsTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQztnQkFDckMsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxFQUFFO2lCQUNOO2dCQUNELE9BQU8sRUFBRSxPQUFPO2FBQ2hCLENBQUMsQ0FBQztZQUVILElBQUksS0FBSyxFQUFFLENBQUM7Z0JBQ1gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFFBQVEsR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxDQUFDLENBQUMsQ0FBQztZQUNqRSxDQUFDO1lBRUQsT0FBTyxLQUFLLENBQUM7UUFDZCxDQUFDO2FBQU0sQ0FBQztZQUNQLE9BQU8sS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ2pCLENBQUM7SUFDRixDQUFDO1NBQU0sQ0FBQztRQUNQLE9BQU8sSUFBSSxDQUFDO0lBQ2IsQ0FBQztBQUNGLENBQUM7QUF4QkQsOENBd0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFDLEdBQWEsRUFBRSxVQUFzQztJQUNoRyxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO1FBQzNCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO1FBQ2hELElBQUksTUFBTSxHQUFRLEVBQUUsQ0FBQztRQUNyQixNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQ2hCLEdBQUcsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO1lBQ3BCLElBQUksRUFBRSxFQUFFLENBQUM7Z0JBQ1IsSUFBSSxLQUFLLEdBQVEsTUFBTSxJQUFBLDBCQUFlLEVBQUMsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsUUFBUSxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDekUsSUFBSSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO29CQUNmLEtBQUssR0FBRyxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDO3dCQUNyQyxLQUFLLEVBQUU7NEJBQ04sRUFBRSxFQUFFLEVBQUU7eUJBQ047d0JBQ0QsT0FBTyxFQUFFLE9BQU87cUJBQ2hCLENBQUMsQ0FBQztvQkFDSCxJQUFJLEtBQUssRUFBRSxDQUFDO3dCQUNYLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxRQUFRLEdBQUcsRUFBRSxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsQ0FBQyxDQUFDLENBQUM7b0JBQ2pFLENBQUM7b0JBQ0QsTUFBTSxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsQ0FBQztnQkFDcEIsQ0FBQztxQkFBTSxDQUFDO29CQUNQLE1BQU0sQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7Z0JBQ3ZCLENBQUM7WUFDRixDQUFDO2lCQUFNLENBQUM7Z0JBQ1AsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUNuQixDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQ0YsQ0FBQztRQUNGLE9BQU8sTUFBTSxDQUFDO0lBQ2YsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDZixDQUFDO0FBQ0YsQ0FBQztBQS9CRCxzREErQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsa0JBQWtCLENBQ3ZDLEtBQXdDLEVBQ3hDLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUM1QyxDQUFDO0FBTkQsZ0RBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUseUJBQXlCLENBQzlDLEtBQStDLEVBQy9DLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLGdCQUFnQixDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ25ELENBQUM7QUFORCw4REFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FDdEMsS0FBdUMsRUFDdkMsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzNDLENBQUM7QUFORCw4Q0FNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxlQUFlLENBQUMsS0FBcUMsRUFBRSxVQUFzQztJQUNsSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLEtBQUssR0FBRyxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDO1FBQ3JDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFFBQVEsR0FBRyxLQUFLLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDdEUsT0FBTyxLQUFLLENBQUM7QUFDZCxDQUFDO0FBVEQsMENBU0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3hDLEtBQXlDLEVBQ3pDLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDckMsSUFBSSxNQUFNLEdBQUcsTUFBTSxNQUFNLENBQUMsS0FBSyxDQUFDLFFBQVEsQ0FBQztRQUN4QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLEtBQUssSUFBSSxNQUFNLEVBQUUsQ0FBQztRQUMxQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsUUFBUSxHQUFHLEtBQUssQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxDQUFDLENBQUMsQ0FBQztJQUN2RSxDQUFDO0lBQ0QsT0FBTyxNQUFNLENBQUM7QUFDZixDQUFDO0FBZEQsa0RBY0MifQ==