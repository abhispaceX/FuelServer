"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyDevice = exports.updateOneDevice = exports.readManyDevice = exports.readOneDevice = exports.deleteManyDevice = exports.deleteOneDevice = exports.createManyDevice = exports.createOneDevice = void 0;
const srvc_accessPolicy_1 = require("./srvc-accessPolicy");
const srvc_asset_1 = require("./srvc-asset");
const srvc_connection_1 = require("./srvc-connection");
const mongoClient_1 = require("../prisma/generated/mongoClient");
const srvc_connectionPolicy_1 = require("./srvc-connectionPolicy");
//createOneDevice, UpdateDevice, DeleteOneDevice, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneDevice} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let item = await client["item"].findFirst({
        where: {
            id: data.device.data.itemId,
        },
    });
    if (!item)
        throw "No item found with given item id";
    data.device.data.configuration = item.configuration;
    data.device.data.communicationPolicyId = item.communicationPolicyId;
    let device = await client["device"].create(data.device);
    data.asset.data = {
        Configuration: {
            create: {
                ...data.configuration,
            }
        },
        Device: { connect: { id: device.id } }
    };
    await (0, srvc_asset_1.createOneAsset)(data, postgresTx, mongoTx);
    return device;
}
exports.createOneDevice = createOneDevice;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneDevice} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createDevice of data) {
        promises.push(createOneDevice(createDevice, postgresTx, mongoTx));
    }
    let devices = await Promise.all(promises);
    return devices;
}
exports.createManyDevice = createManyDevice;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneDevice} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.device.select = data.device.select || {
        id: true,
        deviceName: true,
        itemId: true,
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
        (0, srvc_connectionPolicy_1.deleteOneConnectionPolicy)(data, postgresTx, mongoTx);
    }
    for (let connection of device.ConnectionHistory) {
        data.connection = {
            where: {
                id: connection.id,
            },
        };
        (0, srvc_connection_1.deleteOneConnection)(data, postgresTx, mongoTx);
    }
    for (let accessPolicy of device.AccessPolicy) {
        data.accessPolicy = {
            where: {
                id: accessPolicy.id,
            },
        };
        (0, srvc_accessPolicy_1.deleteOneAccessPolicy)(data, postgresTx, mongoTx);
    }
    return device;
}
exports.deleteOneDevice = deleteOneDevice;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyDevice} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteDevice of data) {
        promises.push(deleteOneDevice(deleteDevice, postgresTx, mongoTx));
    }
    let devices = await Promise.all(promises);
    return devices;
}
exports.deleteManyDevice = deleteManyDevice;
/**
 * Finds and retrieves a device from a database based on specified criteria.
 *
 * @param {ReadOneDevice} data - An object containing search criteria and options for device retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.device) {
        throw new Error("device is mandatory and must be provided.");
    }
    else {
        if (!data.device.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let device = await client["device"].findUnique(data.device);
            return device;
        }
    }
}
exports.readOneDevice = readOneDevice;
/**
 * Finds and retrieves devices from a database based on specified criteria.
 *
 * @param {ReadManyDevice} data - An object containing search criteria and options for device retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of devices that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.device) {
        throw new Error("device is mandatory and must be provided.");
    }
    else {
        let device = await client["device"].findMany(data.device);
        return device;
    }
}
exports.readManyDevice = readManyDevice;
/**
 * Updates a device in a database based on the provided data.
 *
 * @param {UpdateOneDevice} data - An object containing information for updating the device.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated device if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.device) {
        throw new Error("device is mandatory and must be provided.");
    }
    else {
        if (!data.device.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            if (data.asset) {
                let temp = {};
                let keys = Object.keys(data.asset);
                let values = Object.values(data.asset);
                for (let i = 0; i < keys.length; i++) {
                    temp[keys[i]] = { set: values[i] };
                }
                let temp2 = {};
                let keys2 = Object.keys(data.device.where);
                let values2 = Object.values(data.device.where);
                for (let i = 0; i < keys2.length; i++) {
                    temp2[keys2[i]] = { equals: values2[i] };
                }
                data.asset = { updateMany: { data: temp, where: temp2 } };
                data.device.data.Asset = data.asset;
            }
            if (data.connectionPolicy) {
                let temp = {};
                let keys = Object.keys(data.connectionPolicy);
                let values = Object.values(data.connectionPolicy);
                for (let i = 0; i < keys.length; i++) {
                    temp[keys[i]] = { set: values[i] };
                }
                data.connectionPolicy = { update: { data: temp } };
                data.device.data.ConnectionPolicy = data.connectionPolicy;
            }
            if (data.pricingPolicy) {
                let temp = {};
                let keys = Object.keys(data.pricingPolicy);
                let values = Object.values(data.pricingPolicy);
                for (let i = 0; i < keys.length; i++) {
                    temp[keys[i]] = { set: values[i] };
                }
                data.pricingPolicy = { update: { data: temp } };
                data.device.data.PricingPolicy = data.pricingPolicy;
            }
            let device = await client["device"].update(data.device);
            return device;
        }
    }
}
exports.updateOneDevice = updateOneDevice;
/**
 * Updates devices in a database based on the provided data.
 *
 * @param {UpdateManyDevice} data - An object containing information for updating the device.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated device if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyDevice(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.device) {
        throw new Error("device is mandatory and must be provided.");
    }
    else {
        let temp2 = {};
        if (data.device.where) {
            let keys2 = Object.keys(data.device.where);
            let values2 = Object.values(data.device.where);
            for (let i = 0; i < keys2.length; i++) {
                temp2[keys2[i]] = { equals: values2[i] };
            }
        }
        if (data.asset) {
            let temp = {};
            let keys = Object.keys(data.asset);
            let values = Object.values(data.asset);
            for (let i = 0; i < keys.length; i++) {
                temp[keys[i]] = { set: values[i] };
            }
            data.asset = { data: temp, where: { Device: temp2 } };
            let asset = await client["asset"].updateMany(data.asset);
        }
        if (data.connectionPolicy) {
            let temp = {};
            let keys = Object.keys(data.connectionPolicy);
            let values = Object.values(data.connectionPolicy);
            for (let i = 0; i < keys.length; i++) {
                temp[keys[i]] = { set: values[i] };
            }
            data.connectionPolicy = { data: temp, where: { Device: temp2 } };
            let connectionPolicy = await client["connectionPolicy"].updateMany(data.connectionPolicy);
        }
        if (data.pricingPolicy) {
            let temp = {};
            let keys = Object.keys(data.pricingPolicy);
            let values = Object.values(data.pricingPolicy);
            for (let i = 0; i < keys.length; i++) {
                temp[keys[i]] = { set: values[i] };
            }
            data.pricingPolicy = { data: temp, where: { Device: { some: temp2 } } };
            let pricingPolicy = await client["pricingPolicy"].updateMany(data.pricingPolicy);
        }
        let device = await client["device"].updateMany(data.device);
        return device;
    }
}
exports.updateManyDevice = updateManyDevice;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kZXZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLWRldmljZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSwyREFBbUY7QUFDbkYsNkNBQThFO0FBQzlFLHVEQUE2RTtBQUM3RSxpRUFHeUM7QUFPekMsbUVBQW9FO0FBRXBFLHFEQUFxRDtBQUVyRCxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQStDdkM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUNwQyxJQUFxQixFQUNyQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBRTlDLElBQUksSUFBSSxHQUFHLE1BQU0sTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDLFNBQVMsQ0FBQztRQUN6QyxLQUFLLEVBQUU7WUFDTixFQUFFLEVBQUUsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTTtTQUMzQjtLQUNELENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxJQUFJO1FBQUUsTUFBTSxrQ0FBa0MsQ0FBQztJQUVwRCxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxhQUFhLEdBQUcsSUFBSSxDQUFDLGFBQWEsQ0FBQztJQUNwRCxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxxQkFBcUIsR0FBRyxJQUFJLENBQUMscUJBQXFCLENBQUM7SUFDcEUsSUFBSSxNQUFNLEdBQUcsTUFBTSxNQUFNLENBQUMsUUFBUSxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUV4RCxJQUFJLENBQUMsS0FBSyxDQUFDLElBQUksR0FBRztRQUNqQixhQUFhLEVBQUU7WUFDZCxNQUFNLEVBQUU7Z0JBQ1AsR0FBRyxJQUFJLENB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