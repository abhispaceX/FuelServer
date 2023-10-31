"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyAsset = exports.updateOneAsset = exports.readManyAsset = exports.readOneAsset = exports.deleteManyAsset = exports.deleteOneAsset = exports.createManyAsset = exports.createOneAsset = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
//CreateOneAsset, UpdateAsset, DeleteOneAsset, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneAsset} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let asset = await client["asset"].create(data.asset);
    return asset;
}
exports.createOneAsset = createOneAsset;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneAsset} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createAsset of data) {
        promises.push(createOneAsset(createAsset, postgresTx, mongoTx));
    }
    let assets = await Promise.all(promises);
    return assets;
}
exports.createManyAsset = createManyAsset;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneAsset} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.asset.select = data.asset.select || {
        "id": true,
        "activeAction": true,
        "actionHistory": true,
        "assetState": true,
        "configuration": true,
        "isDeleted": true,
        "Device": true
    };
    let asset = await client["asset"].delete(data.asset);
    return asset;
}
exports.deleteOneAsset = deleteOneAsset;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneAsset} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteAsset of data) {
        promises.push(deleteOneAsset(deleteAsset, postgresTx, mongoTx));
    }
    let assets = await Promise.all(promises);
    return assets;
}
exports.deleteManyAsset = deleteManyAsset;
/**
 * Finds and retrieves a asset from a database based on specified criteria.
 *
 * @param {ReadOneAsset} data - An object containing search criteria and options for asset retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of assets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.asset) {
        throw new Error("asset is mandatory and must be provided.");
    }
    else {
        if (!data.asset.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let asset = await client["asset"].findUnique(data.asset);
            return asset;
        }
    }
}
exports.readOneAsset = readOneAsset;
/**
 * Finds and retrieves assets from a database based on specified criteria.
 *
 * @param {ReadManyAsset} data - An object containing search criteria and options for asset retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of assets that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.asset) {
        throw new Error("asset is mandatory and must be provided.");
    }
    else {
        let asset = await client["asset"].findMany(data.asset);
        return asset;
    }
}
exports.readManyAsset = readManyAsset;
/**
 * Updates a asset in a database based on the provided data.
 *
 * @param {UpdateOneAsset} data - An object containing information for updating the asset.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated asset if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.asset) {
        throw new Error("asset is mandatory and must be provided.");
    }
    else {
        if (!data.asset.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            if (data.configuration) {
                data.configuration = { update: { data: data.configuration } };
                data.asset.data["Configuration"] = data.configuration;
            }
            let asset = await client["asset"].update(data.asset);
            return asset;
        }
    }
}
exports.updateOneAsset = updateOneAsset;
/**
 * Updates assets in a database based on the provided data.
 *
 * @param {UpdateManyAsset} data - An object containing information for updating the asset.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated asset if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyAsset(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.asset) {
        throw new Error("asset is mandatory and must be provided.");
    }
    else {
        let asset = await client["asset"].updateMany(data.asset);
        return asset;
    }
}
exports.updateManyAsset = updateManyAsset;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hc3NldC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYXNzZXQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsaUVBR3lDO0FBR3pDLGtEQUFrRDtBQUVsRCxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQWdDdkM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsY0FBYyxDQUFDLElBQW9CLEVBQUUsVUFBMkIsRUFBRSxPQUFxQjtJQUM1RyxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBRTlDLElBQUksS0FBSyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDckQsT0FBTyxLQUFLLENBQUM7QUFDZCxDQUFDO0FBTEQsd0NBS0M7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxlQUFlLENBQ3BDLElBQXNCLEVBQ3RCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFDOUMsSUFBSSxRQUFRLEdBQW1CLEVBQUUsQ0FBQztJQUNsQyxLQUFLLElBQUksV0FBVyxJQUFJLElBQUksRUFBRTtRQUM3QixRQUFRLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxXQUFXLEVBQUUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUM7S0FDaEU7SUFFRCxJQUFJLE1BQU0sR0FBRyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7SUFFekMsT0FBTyxNQUFNLENBQUM7QUFDZixDQUFDO0FBZEQsMENBY0M7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFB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