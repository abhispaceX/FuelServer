"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyAccessPolicy = exports.updateOneAccessPolicy = exports.readManyAccessPolicy = exports.readOneAccessPolicy = exports.deleteManyAccessPolicy = exports.deleteOneAccessPolicy = exports.createManyAccessPolicy = exports.createOneAccessPolicy = void 0;
const srvc_accessContext_1 = require("./srvc-accessContext");
const mongoClient_1 = require("../prisma/generated/mongoClient");
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _mongoClient = new mongoClient_1.PrismaClient();
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {Object} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneAccessPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.accessContext.data) {
        data.accessContext.data = {};
    }
    let accessContext = await (0, srvc_accessContext_1.createAccessContext)(data, postgresTx, mongoTx);
    data.accessPolicy.data.accessContext = accessContext.id;
    if (!data.accessPolicy.data.deviceId)
        throw "No device Id was given!";
    let accessPolicy = await client["accessPolicy"].create(data.accessPolicy);
    return accessPolicy;
}
exports.createOneAccessPolicy = createOneAccessPolicy;
async function createManyAccessPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createAccessPolicy of data) {
        promises.push(createOneAccessPolicy(createAccessPolicy, postgresTx, mongoTx));
    }
    let accessPolicys = await Promise.all(promises);
    return accessPolicys;
}
exports.createManyAccessPolicy = createManyAccessPolicy;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {Object} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneAccessPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let postgresClient = postgresTx ? postgresTx : _postgresClient;
    data.accessPolicy.select = data.accessPolicy.select || {
        id: true,
        name: true,
        accounts: true,
        accessContext: true,
        deviceId: true,
        Device: true,
    };
    let accessPolicy = await client["accessPolicy"].delete(data.accessPolicy);
    if (accessPolicy.accessContext) {
        data.accessContext = {
            where: {
                id: accessPolicy.accessContext,
            },
        };
        await (0, srvc_accessContext_1.deleteAccessContext)(data, postgresTx, mongoTx);
    }
    return accessPolicy;
    // Delete Access Context.
}
exports.deleteOneAccessPolicy = deleteOneAccessPolicy;
async function deleteManyAccessPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteAccessPolicy of data) {
        promises.push(deleteOneAccessPolicy(deleteAccessPolicy, postgresTx, mongoTx));
    }
    let accessPolicys = await Promise.all(promises);
    return accessPolicys;
}
exports.deleteManyAccessPolicy = deleteManyAccessPolicy;
/**
 * Finds and retrieves a accessPolicy from a database based on specified criteria.
 *
 * @param {ReadOneAccessPolicy} data - An object containing search criteria and options for accessPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneAccessPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.accessPolicy) {
        throw new Error("accessPolicy is mandatory and must be provided.");
    }
    else {
        if (!data.accessPolicy.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let accessPolicy = await client["accessPolicy"].findUnique(data.accessPolicy);
            return accessPolicy;
        }
    }
}
exports.readOneAccessPolicy = readOneAccessPolicy;
/**
 * Finds and retrieves accessPolicys from a database based on specified criteria.
 *
 * @param {ReadManyAccessPolicy} data - An object containing search criteria and options for accessPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of accessPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyAccessPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.accessPolicy) {
        throw new Error("accessPolicy is mandatory and must be provided.");
    }
    else {
        let accessPolicy = await client["accessPolicy"].findMany(data.accessPolicy);
        return accessPolicy;
    }
}
exports.readManyAccessPolicy = readManyAccessPolicy;
/**
 * Updates a accessPolicy in a database based on the provided data.
 *
 * @param {UpdateOneAccessPolicy} data - An object containing information for updating the accessPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated accessPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneAccessPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.accessPolicy) {
        throw new Error("accessPolicy is mandatory and must be provided.");
    }
    else {
        if (!data.accessPolicy.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let accessPolicy = await client["accessPolicy"].update(data.accessPolicy);
            return accessPolicy;
        }
    }
}
exports.updateOneAccessPolicy = updateOneAccessPolicy;
/**
 * Updates accessPolicys in a database based on the provided data.
 *
 * @param {UpdateManyAccessPolicy} data - An object containing information for updating the accessPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated accessPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyAccessPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.accessPolicy) {
        throw new Error("accessPolicy is mandatory and must be provided.");
    }
    else {
        let accessPolicy = await client["accessPolicy"].updateMany(data.accessPolicy);
        return accessPolicy;
    }
}
exports.updateManyAccessPolicy = updateManyAccessPolicy;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2Nlc3NQb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWFjY2Vzc1BvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSw2REFBMEg7QUFDMUgsaUVBR3lDO0FBQ3pDLHVFQUc0QztBQXdCNUMsTUFBTSxZQUFZLEdBQUcsSUFBSSwwQkFBVyxFQUFFLENBQUM7QUFFdkMsTUFBTSxlQUFlLEdBQUcsSUFBSSw2QkFBYyxFQUFFLENBQUM7QUF3QjdDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUMxQyxJQUEyQixFQUMzQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzlDLElBQUksQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLElBQUksRUFBRTtRQUM3QixJQUFJLENBQUMsYUFBYSxDQUFDLElBQUksR0FBRyxFQUFFLENBQUM7S0FDN0I7SUFDRCxJQUFJLGFBQWEsR0FBRyxNQUFNLElBQUEsd0NBQW1CLEVBQzVDLElBQTJCLEVBQzNCLFVBQVUsRUFDVixPQUFPLENBQ1AsQ0FBQztJQUNGLElBQUksQ0FBQyxZQUFZLENBQUMsSUFBSSxDQUFDLGFBQWEsR0FBRyxhQUFhLENBQUMsRUFBRSxDQUFDO0lBRXhELElBQUksQ0FBQyxJQUFJLENBQUMsWUFBWSxDQUFDLElBQUksQ0FBQyxRQUFRO1FBQUUsTUFBTSx5QkFBeUIsQ0FBQztJQUV0RSxJQUFJLFlBQVksR0FBRyxNQUFNLE1BQU0sQ0FBQyxjQUFjLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDO0lBQzFFLE9BQU8sWUFBWSxDQUFDO0FBQ3JCLENBQUM7QUFwQkQsc0RBb0JDO0FBRU0sS0FBSyxVQUFVLHNCQUFzQixDQUMzQyxJQUE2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