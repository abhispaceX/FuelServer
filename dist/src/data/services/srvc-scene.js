"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSceneUpdateMany = exports.srvcSceneUpdate = exports.srvcSceneReadMany = exports.srvcSceneReadFirstorThrow = exports.srvcSceneReadFirst = exports.srvcSceneReadManyById = exports.srvcSceneReadById = exports.srvcSceneRead = exports.srvcSceneDeleteMany = exports.srvcSceneDelete = exports.srvcSceneCreateMany = exports.srvcSceneCreate = exports.srvcSceneCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ActionSequences: index_1.actionSequenceInclude,
    AutomationLogs: true,
    Routines: true,
    Segment: index_1.segmentInclude,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zY2VuZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc2NlbmUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUNBQW9JO0FBQ3BJLGtEQUFzRDtBQUN0RCxzQ0FBcUM7QUFrQ3JDLElBQUksT0FBTyxHQUFHO0lBQ2IsZUFBZSxFQUFFLDZCQUFxQjtJQUN0QyxjQUFjLEVBQUUsSUFBSTtJQUNwQixRQUFRLEVBQUUsSUFBSTtJQUNkLE9BQU8sRUFBRSxzQkFBYztDQUN2QixDQUFDO0FBRUYsU0FBZ0Isc0JBQXNCLENBQUMsTUFBYTtJQUNuRCxJQUFJLE1BQU0sRUFBRSxDQUFDO1FBQ1osTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ3JCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsS0FBSztxQkFDWixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRTtvQkFDZixJQUFJLEtBQUs7d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFFBQVEsR0FBRyxLQUFLLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUM1RSxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsUUFBUSxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQzVELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFsQkQsd0RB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