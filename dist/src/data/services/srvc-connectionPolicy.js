"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyConnectionPolicy = exports.updateOneConnectionPolicy = exports.readManyConnectionPolicy = exports.readOneConnectionPolicy = exports.deleteManyConnectionPolicy = exports.deleteOneConnectionPolicy = exports.createManyConnectionPolicy = exports.createOneConnectionPolicy = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
//CreateOneConnectionPolicy, UpdateConnectionPolicy, DeleteOneConnectionPolicy, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneConnectionPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let connectionPolicy = await client["connectionPolicy"].create(data.connectionPolicy);
    return connectionPolicy;
}
exports.createOneConnectionPolicy = createOneConnectionPolicy;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyConnectionPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createConnectionPolicy of data) {
        promises.push(createOneConnectionPolicy(createConnectionPolicy, postgresTx, mongoTx));
    }
    let connectionPolicys = await Promise.all(promises);
    return connectionPolicys;
}
exports.createManyConnectionPolicy = createManyConnectionPolicy;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneConnectionPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.connectionPolicy.select = data.connectionPolicy.select || {
        id: true,
        connectionString: true,
        connectionType: true,
        shadowName: true,
        communicationPolicyId: true,
        apiKey: true,
        deviceId: true,
        Device: true,
        Certificate: true,
        CommunicationPolicy: true,
    };
    let connectionPolicy = await client["connectionPolicy"].delete(data.connectionPolicy);
    return connectionPolicy;
}
exports.deleteOneConnectionPolicy = deleteOneConnectionPolicy;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyConnectionPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteConnectionPolicy of data) {
        promises.push(deleteOneConnectionPolicy(deleteConnectionPolicy, postgresTx, mongoTx));
    }
    let connectionPolicys = await Promise.all(promises);
    return connectionPolicys;
}
exports.deleteManyConnectionPolicy = deleteManyConnectionPolicy;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadConnectionPolicy} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
/**
 * Finds and retrieves a connectionPolicy from a database based on specified criteria.
 *
 * @param {ReadOneConnectionPolicy} data - An object containing search criteria and options for connectionPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.connectionPolicy) {
        throw new Error("connectionPolicy is mandatory and must be provided.");
    }
    else {
        if (!data.connectionPolicy.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let connectionPolicy = await client["connectionPolicy"].findUnique(data.connectionPolicy);
            return connectionPolicy;
        }
    }
}
exports.readOneConnectionPolicy = readOneConnectionPolicy;
/**
 * Finds and retrieves connectionPolicys from a database based on specified criteria.
 *
 * @param {ReadManyConnectionPolicy} data - An object containing search criteria and options for connectionPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of connectionPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.connectionPolicy) {
        throw new Error("connectionPolicy is mandatory and must be provided.");
    }
    else {
        let connectionPolicy = await client["connectionPolicy"].findMany(data.connectionPolicy);
        return connectionPolicy;
    }
}
exports.readManyConnectionPolicy = readManyConnectionPolicy;
/**
 * Updates a connectionPolicy in a database based on the provided data.
 *
 * @param {UpdateOneConnectionPolicy} data - An object containing information for updating the connectionPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated connectionPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.connectionPolicy) {
        throw new Error("connectionPolicy is mandatory and must be provided.");
    }
    else {
        if (!data.connectionPolicy.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let connectionPolicy = await client["connectionPolicy"].update(data.connectionPolicy);
            return connectionPolicy;
        }
    }
}
exports.updateOneConnectionPolicy = updateOneConnectionPolicy;
/**
 * Updates connectionPolicys in a database based on the provided data.
 *
 * @param {UpdateManyConnectionPolicy} data - An object containing information for updating the connectionPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated connectionPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.connectionPolicy) {
        throw new Error("connectionPolicy is mandatory and must be provided.");
    }
    else {
        let connectionPolicy = await client["connectionPolicy"].updateMany(data.connectionPolicy);
        return connectionPolicy;
    }
}
exports.updateManyConnectionPolicy = updateManyConnectionPolicy;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25uZWN0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb25uZWN0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLGlFQUd5QztBQU16QyxtRkFBbUY7QUFFbkYsTUFBTSxZQUFZLEdBQUcsSUFBSSwwQkFBVyxFQUFFLENBQUM7QUE4Q3ZDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHlCQUF5QixDQUM5QyxJQUErQixFQUMvQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzlDLElBQUksZ0JBQWdCLEdBQUcsTUFBTSxNQUFNLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLGdCQUFnQixDQUFDLENBQUM7SUFDdEYsT0FBTyxnQkFBZ0IsQ0FBQztBQUN6QixDQUFDO0FBUkQsOERBUUM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSwwQkFBMEIsQ0FDL0MsSUFBaUMsRUFDakMsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLFFBQVEsR0FBbUIsRUFBRSxDQUFDO0lBQ2xDLEtBQUssSUFBSSxzQkFBc0IsSUFBSSxJQUFJLEVBQUU7UUFDeEMsUUFBUSxDQUFDLElBQUksQ0FBQyx5QkFBeUIsQ0FBQyxzQkFBc0IsRUFBRSxVQUFVLEVBQUUsT0FBTyxDQUFDLENBQUMsQ0FBQztLQUN0RjtJQUVELElBQUksaUJBQWlCLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBRXBELE9BQU8saUJBQWlCLENBQUM7QUFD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