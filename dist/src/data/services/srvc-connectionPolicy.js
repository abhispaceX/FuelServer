"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateConnectionPolicy = exports.readConnectionPolicy = exports.deleteConnectionPolicy = exports.createConnectionPolicy = void 0;
const srvc_certificate_1 = require("./srvc-certificate");
const mongoClient_1 = require("../prisma/generated/mongoClient");
//CreateConnectionPolicy, UpdateConnectionPolicy, DeleteConnectionPolicy, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateConnectionPolicy} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let connectionPolicy = await client["connectionPolicy"].create({
        data: data.connectionPolicy,
    });
    return connectionPolicy;
}
exports.createConnectionPolicy = createConnectionPolicy;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteConnectionPolicy} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.connectionPolicy.select = data.connectionPolicy.select || {
        id: true,
        connectionString: true,
        connectionType: true,
        certificate: true,
        shadowName: true,
        communicationPolicyId: true,
        apiKey: true,
        deviceId: true,
        Device: true,
        Certificate: true,
        CommunicationPolicy: true,
    };
    let connectionPolicy = await client["connectionPolicy"].delete(data.connectionPolicy);
    if (connectionPolicy.certificate) {
        data.certificate = {
            where: {
                id: connectionPolicy.certificate,
            },
        };
        await (0, srvc_certificate_1.deleteCertificate)(data, postgresTx, mongoTx);
    }
    return connectionPolicy;
}
exports.deleteConnectionPolicy = deleteConnectionPolicy;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadConnectionPolicy} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.connectionPolicy) {
        throw new Error("connectionPolicy is mandatory and must be provided.");
    }
    else {
        data.connectionPolicy.select = data.connectionPolicy.select || {
            id: true,
            connectionString: true,
            connectionType: true,
            certificate: true,
            shadowName: true,
            communicationPolicyId: true,
            apiKey: true,
            deviceId: true,
            Device: true,
            Certificate: true,
            CommunicationPolicy: true,
        };
        let connectionPolicy = await client["connectionPolicy"].findMany(data.connectionPolicy);
        return connectionPolicy;
    }
}
exports.readConnectionPolicy = readConnectionPolicy;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateConnectionPolicy} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateConnectionPolicy(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let connectionPolicy = await client["connectionPolicy"].update(data.connectionPolicy);
    return connectionPolicy;
}
exports.updateConnectionPolicy = updateConnectionPolicy;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jb25uZWN0aW9uUG9saWN5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jb25uZWN0aW9uUG9saWN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHlEQUs0QjtBQUc1QixpRUFHeUM7QUFNekMsNkVBQTZFO0FBRTdFLE1BQU0sWUFBWSxHQUFHLElBQUksMEJBQVcsRUFBRSxDQUFDO0FBMEJ2Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxzQkFBc0IsQ0FDM0MsSUFBNEIsRUFDNUIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLGdCQUFnQixHQUFHLE1BQU0sTUFBTSxDQUFDLGtCQUFrQixDQUFDLENBQUMsTUFBTSxDQUFDO1FBQzlELElBQUksRUFBRSxJQUFJLENBQUMsZ0JBQWdCO0tBQzNCLENBQUMsQ0FBQztJQUNILE9BQU8sZ0JBQWdCLENBQUM7QUFDekIsQ0FBQztBQVZELHdEQVVDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsc0JBQXNCLENBQzNDLElBQTRCLEVBQzVCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFFOUMsSUFBSSxDQUFDLGdCQUFnQixDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsZ0JBQWdCLENBQUMsTUFBTSxJQUFJO1FBQzlELEVBQUUsRUFBRSxJQUFJO1FBQ1IsZ0JBQWdCLEVBQUUsSUFBSTtRQUN0QixjQUFjLEVBQUUsSUFBSTtRQUNwQixXQUFXLEVBQUUsSUFBSTtRQUNqQixVQUFVLEVBQUUsSUFBSTtRQUNoQixxQkFBcUIsRUFBRSxJQUFJO1FBQzNCLE1BQU0sRUFBRSxJQUFJO1FBQ1osUUFBUSxFQUFFLElBQUk7UUFDZCxNQUFNLEVBQUUsSUFBSTtRQUNaLFdBQVcsRUFBRSxJQUFJO1FBQ2pCLG1CQUFtQixFQUFFLElBQUk7S0FDekIsQ0FBQztJQUVGLElBQUksZ0JBQWdCLEdBQUcsTUFBTSxNQUFNLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxNQUFNLENBQzdELElBQUksQ0FBQyxnQkFBZ0IsQ0FDckIsQ0FBQztJQUVGLElBQUksZ0JBQWdCLENBQUMsV0FBVyxFQUFFO1FBQ2pDLElBQUksQ0FBQyxXQUFXLEdBQUc7WUFDbEIsS0FBSyxFQUFFO2dCQUNOLEVBQUUsRUFBRSxnQkFBZ0IsQ0FBQyxXQUFXO2FBQ2hDO1NBQ0QsQ0FBQztRQUNGLE1BQU0sSUFBQSxvQ0FBaUIsRUFBQyxJQUF5QixFQUFFLFVBQVUsRUFBRSxPQUFPLENBQUMsQ0FBQztLQUN4RTtJQUVELE9BQU8sZ0JBQWdCLENBQUM7QUFDekIsQ0FBQztBQW5DRCx3REFtQ0M7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxvQkFBb0IsQ0FDekMsSUFBMEIsRUFDMUIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUU5QyxJQUFJLENBQUMsSUFBSSxDQUFDLGdCQUFnQixFQUFFO1FBQzNCLE1BQU0sSUFBSSxLQUFLLENBQUMscURBQXFELENBQUMsQ0FBQztLQUN2RTtTQUFNO1FBQ04sSUFBSSxDQUFDLGdCQUFnQixDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsZ0JBQWdCLENBQUMsTUFBTSxJQUFJO1lBQzlELEVBQUUsRUFBRSxJQUFJO1lBQ1IsZ0JBQWdCLEVBQUUsSUFBSTtZQUN0QixjQUFjLEVBQUUsSUFBSTtZQUNwQixXQUFXLEVBQUUsSUFBSTtZQUNqQixVQUFVLEVBQUUsSUFBSTtZQUNoQixxQkFBcUIsRUFBRSxJQUFJO1lBQzNCLE1BQU0sRUFBRSxJQUFJO1lBQ1osUUFBUSxFQUFFLElBQUk7WUFDZCxNQUFNLEVBQUUsSUFBSTtZQUNaLFdBQVcsRUFBRSxJQUFJO1lBQ2pCLG1CQUFtQixFQUFFLElBQUk7U0FDekIsQ0FBQztRQUVGLElBQUksZ0JBQWdCLEdBQUcsTUFBTSxNQUFNLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxRQUFRLENBQy9ELElBQUksQ0FBQyxnQkFBZ0IsQ0FDckIsQ0FBQztRQUNGLE9BQU8sZ0JBQWdCLENBQUM7S0FDeEI7QUFDRixDQUFDO0FBN0JELG9EQTZCQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLHNCQUFzQixDQUMzQyxJQUE0QixFQUM1QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzlDLElBQUksZ0JBQWdCLEdBQUcsTUFBTSxNQUFNLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxNQUFNLENBQzdELElBQUksQ0FBQyxnQkFBZ0IsQ0FDckIsQ0FBQztJQUVGLE9BQU8sZ0JBQWdCLENBQUM7QUFDekIsQ0FBQztBQVhELHdEQVdDIn0=