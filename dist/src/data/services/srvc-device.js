"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateDevice = exports.readDevice = exports.deleteDevice = exports.createDevice = void 0;
const srvc_accessPolicy_1 = require("./srvc-accessPolicy");
const srvc_asset_1 = require("./srvc-asset");
const srvc_connection_1 = require("./srvc-connection");
const mongoClient_1 = require("../prisma/generated/mongoClient");
const srvc_connectionPolicy_1 = require("./srvc-connectionPolicy");
//CreateDevice, UpdateDevice, DeleteDevice, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateDevice} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let item = await client["item"].findFirst({
        where: {
            id: data.device.itemId,
        },
    });
    if (!item)
        throw "No item found with given item id";
    data.asset.configuration = item.configuration;
    data.asset.communicationPolicyId = item.communicationPolicyId;
    let asset = await (0, srvc_asset_1.createAsset)(data, postgresTx, mongoTx);
    data.device.assetId = asset.id;
    let device = await client["device"].create({
        data: data.device,
    });
    return device;
}
exports.createDevice = createDevice;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteDevice} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.device.select = data.device.select || {
        id: true,
        deviceName: true,
        itemId: true,
        assetId: true,
        projectId: true,
        deviceStatus: true,
        pricingPolicy: true,
        metadata: true,
        isDeleted: true,
        Item: true,
        Asset: true,
        ConnectionPolicy: true,
        ConnectionHistory: true,
        AccessPolicy: true,
        PricingPolicy: true,
        InteractionLog: true,
        _count: true,
    };
    let device = await client["device"].delete({
        where: data.device.where,
        select: {
            ...data.device.select,
            ConnectionPolicy: true,
            ConnectionHistory: true,
            AccessPolicy: true,
        },
    });
    if (device.ConnectionPolicy?.id) {
        data.connectionPolicy = {
            where: {
                id: device.ConnectionPolicy.id,
            },
        };
        (0, srvc_connectionPolicy_1.deleteConnectionPolicy)(data, postgresTx, mongoTx);
    }
    if (device.assetId) {
        data.asset = {
            where: {
                id: device.assetId,
            },
        };
        (0, srvc_asset_1.deleteAsset)(data, postgresTx, mongoTx);
    }
    for (let connection of device.ConnectionHistory) {
        data.connection = {
            where: {
                id: connection.id,
            },
        };
        (0, srvc_connection_1.deleteConnection)(data, postgresTx, mongoTx);
    }
    for (let accessPolicy of device.AccessPolicy) {
        data.accessPolicy = {
            where: {
                id: accessPolicy.id,
            },
        };
        (0, srvc_accessPolicy_1.deleteAccessPolicy)(data, postgresTx, mongoTx);
    }
    return device;
}
exports.deleteDevice = deleteDevice;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadDevice} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.device) {
        throw new Error("device is mandatory and must be provided.");
    }
    else {
        data.device.select = data.device.select || {
            id: true,
            deviceName: true,
            itemId: true,
            assetId: true,
            projectId: true,
            deviceStatus: true,
            pricingPolicy: true,
            metadata: true,
            isDeleted: true,
            Item: true,
            Asset: true,
            ConnectionPolicy: true,
            ConnectionHistory: true,
            AccessPolicy: true,
            PricingPolicy: true,
            InteractionLog: true,
            _count: true,
        };
        let device = await client["device"].findMany(data.device);
        return device;
    }
}
exports.readDevice = readDevice;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateDevice} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let device = await client["device"].update(data.device);
    return device;
}
exports.updateDevice = updateDevice;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kZXZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWRldmljZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSwyREFLNkI7QUFDN0IsNkNBQTJGO0FBSzNGLHVEQUsyQjtBQUszQixpRUFHeUM7QUFTekMsbUVBQWlFO0FBRWpFLCtDQUErQztBQUUvQyxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQWlDdkM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsWUFBWSxDQUNqQyxJQUFrQixFQUNsQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBRTlDLElBQUksSUFBSSxHQUFHLE1BQU0sTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDLFNBQVMsQ0FBQztRQUN6QyxLQUFLLEVBQUU7WUFDTixFQUFFLEVBQUUsSUFBSSxDQUFDLE1BQU0sQ0FBQyxNQUFNO1NBQ3RCO0tBQ0QsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLElBQUk7UUFBRSxNQUFNLGtDQUFrQyxDQUFDO0lBRXBELElBQUksQ0FBQyxLQUFLLENBQUMsYUFBYSxHQUFHLElBQUksQ0FBQyxhQUFhLENBQUM7SUFDOUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxxQkFBcUIsR0FBRyxJQUFJLENBQUMscUJBQXFCLENBQUM7SUFFOUQsSUFBSSxLQUFLLEdBQUcsTUFBTSxJQUFBLHdCQUFXLEVBQUMsSUFBSSxFQUFFLFVBQVUsRUFBRSxPQUFPLENBQUMsQ0FBQztJQUN6RCxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sR0FBRyxLQUFLLENBQUMsRUFBRSxDQUFDO0lBQy9CLElBQUksTUFBTSxHQUFHLE1BQU0sTUFBTSxDQUFDLFFBQVEsQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUMxQyxJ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