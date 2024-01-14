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