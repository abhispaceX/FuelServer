"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcSceneUpdateMany = exports.srvcSceneUpdate = exports.srvcSceneReadMany = exports.srvcSceneReadFirstorThrow = exports.srvcSceneReadFirst = exports.srvcSceneReadManyById = exports.srvcSceneReadById = exports.srvcSceneRead = exports.srvcSceneDeleteMany = exports.srvcSceneDelete = exports.srvcSceneCreateMany = exports.srvcSceneCreate = void 0;
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    ActionSequences: true,
    AutomationLogs: true,
    Routines: true,
    Segment: true,
};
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: scene.id, data: scene }]);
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
        include: include
    });
    for (let scene of scenes) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: scene.id, data: scene }]);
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: scene.id }]);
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
        include: include
    });
    await client.scene.deleteMany(query);
    for (let scene of scenes) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: scene.id }]);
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let scene = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!scene[0]) {
        scene = await client.scene.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (scene) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: scene }]);
        }
        return scene;
    }
    return scene[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let scenes = [];
    await Promise.all(ids.map(async (id) => {
        let scene = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!scene[0]) {
            scene = await client.scene.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (scene) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: scene }]);
            }
            scenes.push(scene);
        }
        else {
            scenes.push(scene[0]);
        }
    }));
    return scenes;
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
        include: include
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: scene.id, data: scene }]);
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
        include: include
    });
    for (let scene of scenes) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: scene.id, data: scene }]);
    }
    return scenes;
}
exports.srvcSceneUpdateMany = srvcSceneUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zY2VuZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc2NlbmUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0Esa0RBQXNEO0FBQ3RELHNDQUFxQztBQUtyQyxJQUFJLE9BQU8sR0FBRztJQUNiLGVBQWUsRUFBRSxJQUFJO0lBQ3JCLGNBQWMsRUFBRSxJQUFJO0lBQ3BCLFFBQVEsRUFBRSxJQUFJO0lBQ2QsT0FBTyxFQUFFLElBQUk7Q0FDYixDQUFBO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGVBQWUsQ0FBRSxLQUFxQyxFQUFFLFVBQXNDO0lBQ25ILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksS0FBSyxHQUFHLE1BQU0sTUFBTSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUM7UUFDckMsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxLQUFLLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUMsQ0FBQyxDQUFDLENBQUE7SUFDeEQsT0FBTyxLQUFLLENBQUE7QUFDYixDQUFDO0FBUkQsMENBUUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQUUsS0FBeUMsRUFBRSxVQUFzQztJQUMzSCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxNQUFNLE1BQU0sQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3JDLElBQUksS0FBSyxHQUFRLEtBQUssQ0FBQyxJQUFJLENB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