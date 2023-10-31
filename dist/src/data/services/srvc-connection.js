"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyConnection = exports.updateOneConnection = exports.readManyConnection = exports.readOneConnection = exports.deleteManyConnection = exports.deleteOneConnection = exports.createManyConnection = exports.createOneConnection = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneConnection} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneConnection(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let connection = await client["connection"].create(data.connection);
    return connection;
}
exports.createOneConnection = createOneConnection;
async function createManyConnection(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createConnection of data) {
        promises.push(createOneConnection(createConnection, postgresTx, mongoTx));
    }
    let connections = await Promise.all(promises);
    return connections;
}
exports.createManyConnection = createManyConnection;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneConnection} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneConnection(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.connection.select = data.connection.select || {
        id: true,
        asset: true,
        connectionString: true,
        initiationTime: true,
        bootAction: true,
        deviceId: true,
        Device: true,
        Action: true,
    };
    let connection = await client["connection"].delete(data.connection);
    return connection;
}
exports.deleteOneConnection = deleteOneConnection;
async function deleteManyConnection(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteConnection of data) {
        promises.push(deleteOneConnection(deleteConnection, postgresTx, mongoTx));
    }
    let connections = await Promise.all(promises);
    return connections;
}
exports.deleteManyConnection = deleteManyConnection;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadOneConnection} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneConnection(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.connection) {
        throw new Error("connection is mandatory and must be provided.");
    }
    else {
        if (!data.connection.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let connection = await client["connection"].findUnique(data.connection);
            return connection;
        }
    }
}
exports.readOneConnection = readOneConnection;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadManyConnection} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyConnection(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.connection) {
        throw new Error("connection is mandatory and must be provided.");
    }
    else {
        let connection = await client["connection"].findMany(data.connection);
        return connection;
    }
}
exports.readManyConnection = readManyConnection;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateOneConnection} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneConnection(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.connection) {
        throw new Error("connection is mandatory and must be provided.");
    }
    else {
        if (!data.connection.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let connection = await client["connection"].update(data.connection);
            return connection;
        }
    }
}
exports.updateOneConnection = updateOneConnection;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateManyConnection} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyConnection(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.connection) {
        throw new Error("connection is mandatory and must be provided.");
    }
    else {
        let connection = await client["connection"].updateMany(data.connection);
        return connection;
    }
}
exports.updateManyConnection = updateManyConnection;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25uZWN0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb25uZWN0aW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLGlFQUd3QztBQU14QyxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQTtBQWlDdEM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3JDLElBQXlCLEVBQ3pCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUE7SUFDN0MsSUFBSSxVQUFVLEdBQUcsTUFBTSxNQUFNLENBQUMsWUFBWSxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsQ0FBQTtJQUNuRSxPQUFPLFVBQVUsQ0FBQTtBQUNyQixDQUFDO0FBUkQsa0RBUUM7QUFFTSxLQUFLLFVBQVUsb0JBQW9CLENBQ3pDLElBQTJCLEVBQzNCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFDOUMsSUFBSSxRQUFRLEdBQW1CLEVBQUUsQ0FBQztJQUNsQyxLQUFLLElBQUksZ0JBQWdCLElBQUksSUFBSSxFQUFFO1FBQ2xDLFFBQVEsQ0FBQyxJQUFJLENBQUMsbUJBQW1CLENBQUMsZ0JBQWdCLEVBQUUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUM7S0FDMUU7SUFFRCxJQUFJLFdBQVcsR0FBRyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7SUFFOUMsT0FBTyxXQUFXLENBQUM7QUFDcEIsQ0FBQztBQWRELG9EQWNDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQ3JDLElBQXlCLEVBQ3pCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUE7SUFFN0MsSUFBSSxDQUFDLFVBQVUsQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLFVBQVUsQ0FBQyxNQUFNLElBQUk7UUFDL0MsRUFBRSxFQUFFLElBQUk7UUFDUixLQUFLLEVBQUUsSUFBSTtRQUNYLGdCQUFnQixFQUFFLElBQUk7UUFDdEIsY0FBYyxFQUFFLElBQUk7UUFDcEIsVUFBVSxFQUFFLElBQUk7UUFDaEIsUUFBUSxFQUFFLElBQUk7UUFDZCxNQUFNLEVBQUUsSUFBSTtRQUNaLE1BQU0sRUFBRSxJQUFJO0tBQ2YsQ0FBQTtJQUVELElBQUksVUFBVSxHQUFHLE1BQU0sTUFBTSxDQUFDLFlBQVksQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLENBQUE7SUFFbkUsT0FBTyxVQUFVLENBQUE7QUFDckIsQ0FBQztBQXJCRCxrREFxQkM7QUFFTSxLQUFLLFVBQVUsb0JBQW9CLENBQ3pDLElBQTJCLEVBQzNCLFVBQTJCLEVBQzNCLE9BQXFCO0lBR3JCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFDOUMsSUFBSSxRQUFRLEdBQW1CLEVBQUUsQ0FBQztJQUNsQyxLQUFLLElBQUksZ0JBQWdCLElBQUksSUFBSSxFQUFFO1FBQ2xDLFFBQVEsQ0FBQyxJQUFJLENBQUMsbUJBQW1CLENBQUMsZ0JBQWdCLEVBQUUsVUFBVSxFQUFFLE9BQU8sQ0FBQyxDQUFDLENBQUM7S0FDMUU7SUFFRCxJQUFJLFdBQVcsR0FBRyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7SUFFOUMsT0FBTyxXQUFXLENBQUM7QUFDcEIsQ0FBQztBQWZELG9EQWVDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQ25DLElBQXVCLEVBQ3ZCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUE7SUFFN0MsSUFBSSxDQUFDLElBQUksQ0FBQyxVQUFVLEVBQUU7UUFDbEIsTUFBTSxJQUFJLEtBQUssQ0FBQywrQ0FBK0MsQ0FBQyxDQUFBO0tBQ25FO1NBQU07UUFDSCxJQUFJLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxLQUFLLEVBQUU7WUFDeEIsTUFBTSxJQUFJLEtBQUssQ0FDWCxpRUFBaUUsQ0FDcEUsQ0FBQTtTQUNKO2FBQU07WUFDSCxJQUFJLFVBQVUsR0FBRyxNQUFNLE1BQU0sQ0FBQyxZQUFZLENBQUMsQ0FBQyxVQUFVLENBQ2xELElBQUksQ0FBQyxVQUFVLENBQ2xCLENBQUE7WUFFRCxPQUFPLFVBQVUsQ0FBQTtTQUNwQjtLQUNKO0FBQ0wsQ0FBQztBQXRCRCw4Q0FzQkM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxrQkFBa0IsQ0FDcEMsSUFBd0IsRUFDeEIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQTtJQUU3QyxJQUFJLENBQUMsSUFBSSxDQUFDLFVBQVUsRUFBRTtRQUNsQixNQUFNLElBQUksS0FBSyxDQUFDLCtDQUErQyxDQUFDLENBQUE7S0FDbkU7U0FBTTtRQUNILElBQUksVUFBVSxHQUFHLE1BQU0sTUFBTSxDQUFDLFlBQVksQ0FBQyxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLENBQUE7UUFFckUsT0FBTyxVQUFVLENBQUE7S0FDcEI7QUFDTCxDQUFDO0FBZEQsZ0RBY0M7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FDckMsSUFBeUIsRUFDekIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQTtJQUU3QyxJQUFJLENBQUMsSUFBSSxDQUFDLFVBQVUsRUFBRTtRQUNsQixNQUFNLElBQUksS0FBSyxDQUFDLCtDQUErQyxDQUFDLENBQUE7S0FDbkU7U0FBTTtRQUNILElBQUksQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLEtBQUssRUFBRTtZQUN4QixNQUFNLElBQUksS0FBSyxDQUNYLGlFQUFpRSxDQUNwRSxDQUFBO1NBQ0o7YUFBTTtZQUNILElBQUksVUFBVSxHQUFHLE1BQU0sTUFBTSxDQUFDLFlBQVksQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLENBQUE7WUFFbkUsT0FBTyxVQUFVLENBQUE7U0FDcEI7S0FDSjtBQUNMLENBQUM7QUFwQkQsa0RBb0JDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsb0JBQW9CLENBQ3RDLElBQTBCLEVBQzFCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUE7SUFDN0MsSUFBSSxDQUFDLElBQUksQ0FBQyxVQUFVLEVBQUU7UUFDbEIsTUFBTSxJQUFJLEtBQUssQ0FBQywrQ0FBK0MsQ0FBQyxDQUFBO0tBQ25FO1NBQU07UUFDSCxJQUFJLFVBQVUsR0FBRyxNQUFNLE1BQU0sQ0FBQyxZQUFZLENBQUMsQ0FBQyxVQUFVLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxDQUFBO1FBRXZFLE9BQU8sVUFBVSxDQUFBO0tBQ3BCO0FBQ0wsQ0FBQztBQWJELG9EQWFDIn0=