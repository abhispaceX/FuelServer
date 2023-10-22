"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateScene = exports.readScene = exports.deleteScene = exports.createScene = void 0;
const srvc_actionSequence_1 = require("./srvc-actionSequence");
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateScene} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createScene(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let scene = await client["scene"].create({
        data: data.scene,
    });
    return scene;
}
exports.createScene = createScene;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteScene} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteScene(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let scene = await client["scene"].findFirst({
        where: data.scene.where,
        select: {
            ...data.scene.select,
            Routine: true,
            ActionSequence: true,
        },
    });
    for (let actionSequence of scene.actionSequence) {
        data.actionSequence = {
            where: {
                id: actionSequence.id,
            }
        };
        await (0, srvc_actionSequence_1.deleteActionSequence)(data, postgresTx, mongoTx);
    }
    if (scene?.Routine.length !== 0) {
        throw "You hav undeleted routines";
    }
    data.scene.select = data.scene.select || {
        "id": true,
        "projectId": true,
        "segmentId": true,
        "operatingUnitId": true,
        "name": true,
        "status": true,
        "Segment": true,
        "ActionSequence": true,
        "AutomationLog": true,
        "Routine": true,
        "_count": true
    };
    scene = await client["scene"].delete(data.scene);
    return scene;
}
exports.deleteScene = deleteScene;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadScene} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readScene(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.scene) {
        throw new Error("scene is mandatory and must be provided.");
    }
    else {
        data.scene.select = data.scene.select || {
            "id": true,
            "projectId": true,
            "segmentId": true,
            "operatingUnitId": true,
            "name": true,
            "status": true,
            "Segment": true,
            "ActionSequence": true,
            "AutomationLog": true,
            "Routine": true,
            "_count": true
        };
        let scene = await client["scene"].findMany(data.scene);
        return scene;
    }
}
exports.readScene = readScene;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateScene} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateScene(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let scene = await client["scene"].update(data.scene);
    return scene;
}
exports.updateScene = updateScene;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1zY2VuZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtc2NlbmUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsK0RBSytCO0FBTS9CLHVFQUk0QztBQUc1QyxNQUFNLGVBQWUsR0FBRyxJQUFJLDZCQUFjLEVBQUUsQ0FBQztBQTJCN0M7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsV0FBVyxDQUNoQyxJQUFpQixFQUNqQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksS0FBSyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUN4QyxJQUFJLEVBQUUsSUFBSSxDQUFDLEtBQUs7S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxLQUFLLENBQUM7QUFDZCxDQUFDO0FBWEQsa0NBV0M7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxXQUFXLENBQ2hDLElBQWlCLEVBQ2pCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFFdkQsSUFBSSxLQUFLLEdBQVEsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLENBQUMsU0FBUyxDQUFDO1FBQ2hELEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUs7UUFDdkIsTUFBTSxFQUFFO1lBQ1AsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU07WUFDcEIsT0FBTyxFQUFFLElBQUk7WUFDYixjQUFjLEVBQUUsSUFBSTtTQUNwQjtLQUNELENBQUMsQ0FBQztJQUVILEtBQUssSUFBSSxjQUFjLElBQUksS0FBSyxDQUFDLGNBQWMsRUFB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