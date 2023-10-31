"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyItemType = exports.updateOneItemType = exports.readManyItemType = exports.readOneItemType = exports.deleteManyItemType = exports.deleteOneItemType = exports.createManyItemType = exports.createOneItemType = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
const srvc_parameter_1 = require("./srvc-parameter");
//CreateOneItemType, UpdateItemType, DeleteOneItemType, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneItemType} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let parameter of data.parameters || []) {
        promises.push((0, srvc_parameter_1.createOneParameter)({ parameter: parameter }, postgresTx, mongoTx));
    }
    let parameters = await Promise.all(promises);
    let attributes = (parameters).map(e => e.id);
    data.itemType.data.attribute = attributes;
    let itemType = await client["itemType"].create(data.itemType);
    return itemType;
}
exports.createOneItemType = createOneItemType;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyItemTypes} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createItemType of data) {
        promises.push(createOneItemType(createItemType, postgresTx, mongoTx));
    }
    let itemTypes = await Promise.all(promises);
    return itemTypes;
}
exports.createManyItemType = createManyItemType;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneItemType} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.itemType.select = data.itemType.select || {
        id: true,
        name: true,
        description: true,
        Item: true,
        _count: true,
    };
    let itemType = await client["itemType"].delete(data.itemType);
    return itemType;
}
exports.deleteOneItemType = deleteOneItemType;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneItemType} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteItemType of data) {
        promises.push(deleteOneItemType(deleteItemType, postgresTx, mongoTx));
    }
    let itemTypes = await Promise.all(promises);
    return itemTypes;
}
exports.deleteManyItemType = deleteManyItemType;
/**
 * Finds and retrieves a itemType from a database based on specified criteria.
 *
 * @param {ReadOneItemType} data - An object containing search criteria and options for itemType retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.itemType) {
        throw new Error("itemType is mandatory and must be provided.");
    }
    else {
        if (!data.itemType.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let itemType = await client["itemType"].findUnique(data.itemType);
            return itemType;
        }
    }
}
exports.readOneItemType = readOneItemType;
/**
 * Finds and retrieves itemTypes from a database based on specified criteria.
 *
 * @param {ReadManyItemType} data - An object containing search criteria and options for itemType retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemTypes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.itemType) {
        throw new Error("itemType is mandatory and must be provided.");
    }
    else {
        let itemType = await client["itemType"].findMany(data.itemType);
        return itemType;
    }
}
exports.readManyItemType = readManyItemType;
/**
 * Updates a itemType in a database based on the provided data.
 *
 * @param {UpdateOneItemType} data - An object containing information for updating the itemType.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.itemType) {
        throw new Error("itemType is mandatory and must be provided.");
    }
    else {
        if (!data.itemType.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let itemType = await client["itemType"].update(data.itemType);
            return itemType;
        }
    }
}
exports.updateOneItemType = updateOneItemType;
/**
 * Updates itemTypes in a database based on the provided data.
 *
 * @param {UpdateManyItemType} data - An object containing information for updating the itemType.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemType if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.itemType) {
        throw new Error("itemType is mandatory and must be provided.");
    }
    else {
        let itemType = await client["itemType"].updateMany(data.itemType);
        return itemType;
    }
}
exports.updateManyItemType = updateManyItemType;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtVHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaXRlbVR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsaUVBQXFHO0FBR3JHLHFEQUFzRDtBQUV0RCwyREFBMkQ7QUFFM0QsTUFBTSxZQUFZLEdBQUcsSUFBSSwwQkFBVyxFQUFFLENBQUM7QUEyQ3ZDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUFDLElBQXVCLEVBQUUsVUFBMkIsRUFBRSxPQUFxQjtJQUNsSCxJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBRTlDLElBQUksUUFBUSxHQUFtQixFQUFFLENBQUM7SUFFbEMsS0FBSyxJQUFJLFNBQVMsSUFBSSxJQUFJLENBQUMsVUFBVSxJQUFJLEVBQUUsRUFBRTtRQUM1QyxRQUFRLENBQUMsSUFBSSxDQUFDLElBQUEsbUNBQWtCLEVBQUMsRUFBRSxTQUFTLEVBQUUsU0FBUyxFQUFFLEVBQUUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUM7S0FDakY7SUFDRCxJQUFJLFVBQVUsR0FBRyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUE7SUFDNUMsSUFBSSxVQUFVLEdBQUksQ0FBQyxVQUFVLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7SUFDOUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsU0FBUyxHQUFHLFVBQVUsQ0FBQztJQUMxQyxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxVQUFVLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQzlELE9BQU8sUUFBUSxDQUFDO0FBQ2pCLENBQUM7QUFiRCw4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