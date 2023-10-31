"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyMessagingPolicy = exports.updateOneMessagingPolicy = exports.readManyMessagingPolicy = exports.readOneMessagingPolicy = exports.deleteManyMessagingPolicy = exports.deleteOneMessagingPolicy = exports.createManyMessagingPolicy = exports.createOneMessagingPolicy = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneMessagingPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let messagingPolicy = await client["messagingPolicy"].create(data.messagingPolicy);
    return messagingPolicy;
}
exports.createOneMessagingPolicy = createOneMessagingPolicy;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyMessagingPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createMessagingPolicy of data) {
        promises.push(createOneMessagingPolicy(createMessagingPolicy, postgresTx, mongoTx));
    }
    let messagingPolicys = await Promise.all(promises);
    return messagingPolicys;
}
exports.createManyMessagingPolicy = createManyMessagingPolicy;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneMessagingPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.messagingPolicy.select = data.messagingPolicy.select || {
        id: true,
        parameter: true,
        topic: true,
        QOS: true,
        retain: true,
        messageExpiry: true,
        correlationData: true,
        payloadFormat: true,
        confPayloadFormat: true,
        frequency: true,
        isLoggedMessage: true,
        messageType: true,
        commandType: true,
        customMessage: true,
        bootMessage: true,
        statusValidateMessage: true,
        terminateMessage: true,
        CustomMessage: true,
        BootMessage: true,
        StatusValidateMessage: true,
        TerminateMessage: true,
        Transaction: true,
        _count: true,
    };
    let messagingPolicy = await client["messagingPolicy"].delete(data.messagingPolicy);
    await client['parameter'].deleteMany({
        where: {
            id: {
                in: messagingPolicy.parameter,
            },
        }
    });
    return messagingPolicy;
}
exports.deleteOneMessagingPolicy = deleteOneMessagingPolicy;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyMessagingPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteMessagingPolicy of data) {
        promises.push(deleteOneMessagingPolicy(deleteMessagingPolicy, postgresTx, mongoTx));
    }
    let messagingPolicys = await Promise.all(promises);
    return messagingPolicys;
}
exports.deleteManyMessagingPolicy = deleteManyMessagingPolicy;
/**
 * Finds and retrieves a messagingPolicy from a database based on specified criteria.
 *
 * @param {ReadOneMessagingPolicy} data - An object containing search criteria and options for messagingPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of messagingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.messagingPolicy) {
        throw new Error("messagingPolicy is mandatory and must be provided.");
    }
    else {
        if (!data.messagingPolicy.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let messagingPolicy = await client["messagingPolicy"].findUnique(data.messagingPolicy);
            return messagingPolicy;
        }
    }
}
exports.readOneMessagingPolicy = readOneMessagingPolicy;
/**
 * Finds and retrieves messagingPolicys from a database based on specified criteria.
 *
 * @param {ReadManyMessagingPolicy} data - An object containing search criteria and options for messagingPolicy retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of messagingPolicys that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.messagingPolicy) {
        throw new Error("messagingPolicy is mandatory and must be provided.");
    }
    else {
        let messagingPolicy = await client["messagingPolicy"].findMany(data.messagingPolicy);
        return messagingPolicy;
    }
}
exports.readManyMessagingPolicy = readManyMessagingPolicy;
/**
 * Updates a messagingPolicy in a database based on the provided data.
 *
 * @param {UpdateOneMessagingPolicy} data - An object containing information for updating the messagingPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated messagingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.messagingPolicy) {
        throw new Error("messagingPolicy is mandatory and must be provided.");
    }
    else {
        if (!data.messagingPolicy.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let messagingPolicy = await client["messagingPolicy"].update(data.messagingPolicy);
            return messagingPolicy;
        }
    }
}
exports.updateOneMessagingPolicy = updateOneMessagingPolicy;
/**
 * Updates messagingPolicys in a database based on the provided data.
 *
 * @param {UpdateManyMessagingPolicy} data - An object containing information for updating the messagingPolicy.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated messagingPolicy if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyMessagingPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.messagingPolicy) {
        throw new Error("messagingPolicy is mandatory and must be provided.");
    }
    else {
        let messagingPolicy = await client["messagingPolicy"].updateMany(data.messagingPolicy);
        return messagingPolicy;
    }
}
exports.updateManyMessagingPolicy = updateManyMessagingPolicy;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1tZXNzYWdpbmdQb2xpY3kuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLW1lc3NhZ2luZ1BvbGljeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxpRUFHeUM7QUFNekMsTUFBTSxZQUFZLEdBQUcsSUFBSSwwQkFBVyxFQUFFLENBQUM7QUE2Q3ZDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHdCQUF3QixDQUM3QyxJQUE4QixFQUM5QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzlDLElBQUksZUFBZSxHQUFHLE1BQU0sTUFBTSxDQUFDLGlCQUFpQixDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUMsQ0FBQztJQUNuRixPQUFPLGVBQWUsQ0FBQztBQUN4QixDQUFDO0FBUkQsNERBUUM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSx5QkFBeUIsQ0FDOUMsSUFBZ0MsRUFDaEMsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLFFBQVEsR0FBbUIsRUFBRSxDQUFDO0lBQ2xDLEtBQUssSUFBSSxxQkFBcUIsSUFBSSxJQUFJLEVBQUU7UUFDdkMsUUFBUSxDQUFDLElBQUksQ0FBQyx3QkFBd0IsQ0FBQyxxQkFBcUIsRUFBRSxVQUFVLEVBQUUsT0FBTyxDQUFDLENBQUMsQ0FBQztLQUNwRjtJQUVELElBQUksZ0JBQWdCLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBRW5ELE9BQU8sZ0JBQWdCLENBQUM7QUFDekIsQ0FBQztBQWRELDhEQWNDO0FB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