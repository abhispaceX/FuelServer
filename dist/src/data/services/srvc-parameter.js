"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyParameter = exports.updateOneParameter = exports.readManyParameter = exports.readOneParameter = exports.deleteManyParameter = exports.deleteOneParameter = exports.createManyParameter = exports.createOneParameter = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
//CreateOneParameter, UpdateParameter, DeleteOneParameter, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneParameter} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneParameter(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let parameter = await client["parameter"].create(data.parameter);
    return parameter;
}
exports.createOneParameter = createOneParameter;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyParameter} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyParameter(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createParameter of data) {
        promises.push(createOneParameter(createParameter, postgresTx, mongoTx));
    }
    let parameters = await Promise.all(promises);
    return parameters;
}
exports.createManyParameter = createManyParameter;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneParameter} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneParameter(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.parameter.select = data.parameter.select || {
        id: true,
        name: true,
        Configuration: true,
    };
    let parameter = await client["parameter"].delete(data.parameter);
    return parameter;
}
exports.deleteOneParameter = deleteOneParameter;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyParameter} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyParameter(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteParameter of data) {
        promises.push(deleteOneParameter(deleteParameter, postgresTx, mongoTx));
    }
    let parameters = await Promise.all(promises);
    return parameters;
}
exports.deleteManyParameter = deleteManyParameter;
/**
 * Finds and retrieves a parameter from a database based on specified criteria.
 *
 * @param {ReadOneParameter} data - An object containing search criteria and options for parameter retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneParameter(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.parameter) {
        throw new Error("parameter is mandatory and must be provided.");
    }
    else {
        if (!data.parameter.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let parameter = await client["parameter"].findUnique(data.parameter);
            return parameter;
        }
    }
}
exports.readOneParameter = readOneParameter;
/**
 * Finds and retrieves parameters from a database based on specified criteria.
 *
 * @param {ReadManyParameter} data - An object containing search criteria and options for parameter retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of parameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyParameter(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.parameter) {
        throw new Error("parameter is mandatory and must be provided.");
    }
    else {
        let parameter = await client["parameter"].findMany(data.parameter);
        return parameter;
    }
}
exports.readManyParameter = readManyParameter;
/**
 * Updates a parameter in a database based on the provided data.
 *
 * @param {UpdateOneParameter} data - An object containing information for updating the parameter.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated parameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneParameter(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.parameter) {
        throw new Error("parameter is mandatory and must be provided.");
    }
    else {
        if (!data.parameter.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let parameter = await client["parameter"].update(data.parameter);
            return parameter;
        }
    }
}
exports.updateOneParameter = updateOneParameter;
/**
 * Updates parameters in a database based on the provided data.
 *
 * @param {UpdateManyParameter} data - An object containing information for updating the parameter.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated parameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyParameter(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.parameter) {
        throw new Error("parameter is mandatory and must be provided.");
    }
    else {
        let parameter = await client["parameter"].updateMany(data.parameter);
        return parameter;
    }
}
exports.updateManyParameter = updateManyParameter;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1wYXJhbWV0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXBhcmFtZXRlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxpRUFHeUM7QUFHekMsOERBQThEO0FBRTlELE1BQU0sWUFBWSxHQUFHLElBQUksMEJBQVcsRUFBRSxDQUFDO0FBMEN2Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxrQkFBa0IsQ0FDdkMsSUFBd0IsRUFDeEIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLFNBQVMsR0FBRyxNQUFNLE1BQU0sQ0FBQyxXQUFXLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDO0lBQ2pFLE9BQU8sU0FBUyxDQUFDO0FBQ2xCLENBQUM7QUFSRCxnREFRQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLG1CQUFtQixDQUN4QyxJQUEwQixFQUMxQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzlDLElBQUksUUFBUSxHQUFtQixFQUFFLENBQUM7SUFDbEMsS0FBSyxJQUFJLGVBQWUsSUFBSSxJQUFJLEVBQUU7UUFDakMsUUFBUSxDQUFDLElBQUksQ0FBQyxrQkFBa0IsQ0FBQyxlQUFlLEVBQUUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUM7S0FDeEU7SUFFRCxJQUFJLFVBQVUsR0FBRyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7SUFFN0MsT0FBTyxVQUFVLENBQUM7QUFDbkIsQ0FBQztBQWRELGtEQWNDO0FBRUQ7Ozs7Ozs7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