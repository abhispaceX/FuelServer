"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyConfiguration = exports.updateOneConfiguration = exports.readManyConfiguration = exports.readOneConfiguration = exports.deleteManyConfiguration = exports.deleteOneConfiguration = exports.createManyConfiguration = exports.createOneConfiguration = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
//CreateOneConfiguration, UpdateConfiguration, DeleteOneConfiguration, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneConfiguration} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let configuration = await client["configuration"].create(data.configuration);
    return configuration;
}
exports.createOneConfiguration = createOneConfiguration;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyConfigurations} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createConfiguration of data) {
        promises.push(createOneConfiguration(createConfiguration, postgresTx, mongoTx));
    }
    let configurations = await Promise.all(promises);
    return configurations;
}
exports.createManyConfiguration = createManyConfiguration;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneConfiguration} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.configuration.select = data.configuration.select || {
        id: true,
        field: true,
        parameter: true,
        Item: true,
    };
    let configuration = await client["configuration"].delete({
        ...data.configuration,
        select: {
            ...data.configuration.select,
        },
    });
    await client["parameter"].deleteMany({
        where: {
            id: {
                in: configuration.parameter,
            },
        },
    });
    return configuration;
}
exports.deleteOneConfiguration = deleteOneConfiguration;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyConfiguration} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteConfiguration of data) {
        promises.push(deleteOneConfiguration(deleteConfiguration, postgresTx, mongoTx));
    }
    let configurations = await Promise.all(promises);
    return configurations;
}
exports.deleteManyConfiguration = deleteManyConfiguration;
/**
 * Finds and retrieves a configuration from a database based on specified criteria.
 *
 * @param {ReadOneConfiguration} data - An object containing search criteria and options for configuration retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of configurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.configuration) {
        throw new Error("configuration is mandatory and must be provided.");
    }
    else {
        if (!data.configuration.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let configuration = await client["configuration"].findUnique(data.configuration);
            return configuration;
        }
    }
}
exports.readOneConfiguration = readOneConfiguration;
/**
 * Finds and retrieves configurations from a database based on specified criteria.
 *
 * @param {ReadManyConfiguration} data - An object containing search criteria and options for configuration retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of configurations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.configuration) {
        throw new Error("configuration is mandatory and must be provided.");
    }
    else {
        let configuration = await client["configuration"].findMany(data.configuration);
        return configuration;
    }
}
exports.readManyConfiguration = readManyConfiguration;
/**
 * Updates a configuration in a database based on the provided data.
 *
 * @param {UpdateOneConfiguration} data - An object containing information for updating the configuration.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated configuration if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.configuration) {
        throw new Error("configuration is mandatory and must be provided.");
    }
    else {
        if (!data.configuration.where) {
            throw new Error("unique field is mandatory and must be provided in where object for configuration.");
        }
        else {
            if (data.parameter) {
                if (!data.parameter.where) {
                    throw new Error("unique field is mandatory and must be provided in where object for parameter.");
                }
                if (!data.parameter.data) {
                    throw new Error("data object is mandatory and must be provided for parameter.");
                }
                let parameter = await client["parameter"].update(data.parameter);
            }
            let configuration = await client["configuration"].update(data.configuration);
            return configuration;
        }
    }
}
exports.updateOneConfiguration = updateOneConfiguration;
/**
 * Updates configurations in a database based on the provided data.
 *
 * @param {UpdateManyConfiguration} data - An object containing information for updating the configuration.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated configuration if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyConfiguration(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.configuration) {
        throw new Error("configuration is mandatory and must be provided.");
    }
    else {
        let configuration = await client["configuration"].updateMany(data.configuration);
        return configuration;
    }
}
exports.updateManyConfiguration = updateManyConfiguration;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25maWd1cmF0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb25maWd1cmF0aW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLGlFQUd5QztBQU16QywwRUFBMEU7QUFFMUUsTUFBTSxZQUFZLEdBQUcsSUFBSSwwQkFBVyxFQUFFLENBQUM7QUE2Q3ZDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHNCQUFzQixDQUMzQyxJQUE0QixFQUM1QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzlDLElBQUksYUFBYSxHQUFHLE1BQU0sTUFBTSxDQUFDLGVBQWUsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLENBQUM7SUFDN0UsT0FBTyxhQUFhLENBQUM7QUFDdEIsQ0FBQztBQVJELHdEQVFDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsdUJBQXVCLENBQzVDLElBQThCLEVBQzlCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFDOUMsSUFBSSxRQUFRLEdBQW1CLEVBQUUsQ0FBQztJQUNsQyxLQUFLLElBQUksbUJBQW1CLElBQUksSUFBSSxFQUFFO1FBQ3JDLFFBQVEsQ0FBQyxJQUFJLENBQUMsc0JBQXNCLENBQUMsbUJBQW1CLEVBQUUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUM7S0FDaEY7SUFFRCxJQUFJLGNBQWMsR0FBRyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7SUFFakQsT0FBTyxjQUFjLENBQUM7QUFDdkIsQ0FBQztBQWRELDBEQWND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