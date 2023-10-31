"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyCommunicationPolicy = exports.updateOneCommunicationPolicy = exports.readManyCommunicationPolicy = exports.readOneCommunicationPolicy = exports.deleteManyCommunicationPolicy = exports.deleteOneCommunicationPolicy = exports.createManyCommunicationPolicy = exports.createOneCommunicationPolicy = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneCommunicationPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneCommunicationPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let communicationPolicy = await client["communicationPolicy"].create(data.communicationPolicy);
    return communicationPolicy;
}
exports.createOneCommunicationPolicy = createOneCommunicationPolicy;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyCommunicationPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyCommunicationPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createCommunicationPolicy of data) {
        promises.push(createOneCommunicationPolicy(createCommunicationPolicy, postgresTx, mongoTx));
    }
    let communicationPolicys = await Promise.all(promises);
    return communicationPolicys;
}
exports.createManyCommunicationPolicy = createManyCommunicationPolicy;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneCommunicationPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneCommunicationPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.communicationPolicy.select = data.communicationPolicy.select || {
        "id": true,
        "name": true,
        "version": true,
        "BootMessage": true,
        "StatusValidateMessage": true,
        "TerminateMessage": true,
        "ConnectionPolicy": true,
        "Item": true,
        "_count": true
    };
    let communicationPolicy = await client["communicationPolicy"].delete(data.communicationPolicy);
    return communicationPolicy;
}
exports.deleteOneCommunicationPolicy = deleteOneCommunicationPolicy;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyCommunicationPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyCommunicationPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteCommunicationPolicy of data) {
        promises.push(deleteOneCommunicationPolicy(deleteCommunicationPolicy, postgresTx, mongoTx));
    }
    let communicationPolicys = await Promise.all(promises);
    return communicationPolicys;
}
exports.deleteManyCommunicationPolicy = deleteManyCommunicationPolicy;
/**
 * Finds and retrieves a communicationPolicy from a database based on specified criteria.
 *
 * @param {ReadOneCommunicationPolicy} data - An object containing search criteria and options for communicationPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of communicationPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneCommunicationPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.communicationPolicy) {
        throw new Error("communicationPolicy is mandatory and must be provided.");
    }
    else {
        if (!data.communicationPolicy.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let communicationPolicy = await client["communicationPolicy"].findUnique(data.communicationPolicy);
            return communicationPolicy;
        }
    }
}
exports.readOneCommunicationPolicy = readOneCommunicationPolicy;
/**
 * Finds and retrieves communicationPolicys from a database based on specified criteria.
 *
 * @param {ReadManyCommunicationPolicy} data - An object containing search criteria and options for communicationPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of communicationPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyCommunicationPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.communicationPolicy) {
        throw new Error("communicationPolicy is mandatory and must be provided.");
    }
    else {
        let communicationPolicy = await client["communicationPolicy"].findMany(data.communicationPolicy);
        return communicationPolicy;
    }
}
exports.readManyCommunicationPolicy = readManyCommunicationPolicy;
/**
 * Updates a communicationPolicy in a database based on the provided data.
 *
 * @param {UpdateOneCommunicationPolicy} data - An object containing information for updating the communicationPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated communicationPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneCommunicationPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.communicationPolicy) {
        throw new Error("communicationPolicy is mandatory and must be provided.");
    }
    else {
        if (!data.communicationPolicy.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            if (data.bootMessage) {
                if (data.bootMessage.id) {
                    let id_ = data.bootMessage.id;
                    delete data.bootMessage.id;
                    data.communicationPolicy.data.BootMessage = { update: { data: data.bootMessage, where: { id: id_ } } };
                }
                else {
                    data.communicationPolicy.data.BootMessage = { create: data.bootMessage };
                }
            }
            if (data.statusValidateMessage) {
                if (data.statusValidateMessage.id) {
                    let id_ = data.statusValidateMessage.id;
                    delete data.statusValidateMessage.id;
                    data.communicationPolicy.data.StatusValidateMessage = { update: { data: data.statusValidateMessage, where: { id: id_ } } };
                }
                else {
                    data.communicationPolicy.data.StatusValidateMessage = { create: data.statusValidateMessage };
                }
            }
            if (data.terminateMessage) {
                if (data.terminateMessage.id) {
                    let id_ = data.terminateMessage.id;
                    delete data.terminateMessage.id;
                    data.communicationPolicy.data.TerminateMessage = { update: { data: data.terminateMessage, where: { id: id_ } } };
                }
                else {
                    data.communicationPolicy.data.TerminateMessage = { create: data.terminateMessage };
                }
            }
            if (data.customMessage) {
                if (data.customMessage.id) {
                    let id_ = data.customMessage.id;
                    delete data.customMessage.id;
                    data.communicationPolicy.data.CustomMessage = { update: { data: data.customMessage, where: { id: id_ } } };
                }
                else {
                    data.communicationPolicy.data.CustomMessage = { create: data.customMessage };
                }
            }
            let communicationPolicy = await client["communicationPolicy"].update(data.communicationPolicy);
            return communicationPolicy;
        }
    }
}
exports.updateOneCommunicationPolicy = updateOneCommunicationPolicy;
/**
 * Updates communicationPolicys in a database based on the provided data.
 *
 * @param {UpdateManyCommunicationPolicy} data - An object containing information for updating the communicationPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated communicationPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyCommunicationPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.communicationPolicy) {
        throw new Error("communicationPolicy is mandatory and must be provided.");
    }
    else {
        let communicationPolicy = await client["communicationPolicy"].updateMany(data.communicationPolicy);
        return communicationPolicy;
    }
}
exports.updateManyCommunicationPolicy = updateManyCommunicationPolicy;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb21tdW5pY2F0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb21tdW5pY2F0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLGlFQUd5QztBQUd6QyxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQTBDdkM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsNEJBQTRCLENBQ2pELElBQWtDLEVBQ2xDLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFFOUMsSUFBSSxtQkFBbUIsR0FBRyxNQUFNLE1BQU0sQ0FBQyxxQkFBcUIsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsbUJBQW1CLENBQUMsQ0FBQztJQUMvRixPQUFPLG1CQUFtQixDQUFDO0FBQzVCLENBQUM7QUFURCxvRUFTQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLDZCQUE2QixDQUNsRCxJQUFvQyxFQUNwQyxVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzlDLElBQUksUUFBUSxHQUFtQixFQUFFLENBQUM7SUFDbEMsS0FBSyxJQUFJLHlCQUF5QixJQUFJLElBQUksRUFBRTtRQUMzQyxRQUFRLENBQUMsSUFBSSxDQUFDLDRCQUE0QixDQUFDLHlCQUF5QixFQUFFLFVBQVUsRUFBRSxPQUFPLENBQUMsQ0FBQyxDQUFDO0tBQzVGO0lBRUQsSUFBSSxvQkFBb0IsR0FBRyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7SUFFdkQsT0FBTyxvQkFBb0IsQ0FBQztBQUM3QixDQUFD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