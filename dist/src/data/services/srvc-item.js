"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManyItem = exports.updateOneItem = exports.readManyItem = exports.readOneItem = exports.deleteManyItem = exports.deleteOneItem = exports.createManyItem = exports.createOneItem = void 0;
const srvc_configuration_1 = require("./srvc-configuration");
const mongoClient_1 = require("../prisma/generated/mongoClient");
const postgresClient_1 = require("../prisma/generated/postgresClient");
//CreateOneItem, UpdateItem, DeleteOneItem, get
const _mongoClient = new mongoClient_1.PrismaClient();
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOneItem} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOneItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.item.data.Configuration = {
        create: { ...data.configuration },
    };
    if (data.itemType && data.communicationPolicy) {
        data.item.data.ItemType = { connect: { ...data.itemType } };
        data.item.data.CommunicationPolicy = {
            connect: { ...data.communicationPolicy },
        };
        let item = await client["item"].create(data.item);
        return item;
    }
    else {
        throw new Error("Item Type or Communication Policy is undefined, ensure a valid Unique Field for each is provided. eg. {item: {...}, itemType: {id | name}, communicationPolicy: {id | name}}");
    }
}
exports.createOneItem = createOneItem;
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateManyItem} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createManyItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let createItem of data) {
        promises.push(createOneItem(createItem, postgresTx, mongoTx));
    }
    let items = await Promise.all(promises);
    return items;
}
exports.createManyItem = createManyItem;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOneItem} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOneItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.item.select = data.item.select || {
        id: true,
        name: true,
        image: true,
        vendor: true,
        itemCode: true,
        itemTypeId: true,
        metadata: true,
        configuration: true,
        communicationPolicyId: true,
        firmware: true,
        description: true,
        tags: true,
        isDeleted: true,
        Device: true,
        ItemType: true,
        Configuration: true,
        CommunicationPolicy: true,
        _count: true,
    };
    let item = await client["item"].delete(data.item);
    data.itemConfig = {
        where: {
            id: item.configuration,
        },
    };
    (0, srvc_configuration_1.deleteOneConfiguration)(data, postgresTx, mongoTx);
    return item;
}
exports.deleteOneItem = deleteOneItem;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteManyItem} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteManyItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let promises = [];
    for (let deleteItem of data) {
        promises.push(deleteOneItem(deleteItem, postgresTx, mongoTx));
    }
    let items = await Promise.all(promises);
    return items;
}
exports.deleteManyItem = deleteManyItem;
/**
 * Finds and retrieves a item from a database based on specified criteria.
 *
 * @param {ReadOneItem} data - An object containing search criteria and options for item retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readOneItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.item) {
        throw new Error("item is mandatory and must be provided.");
    }
    else {
        if (!data.item.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            let item = await client["item"].findUnique(data.item);
            return item;
        }
    }
}
exports.readOneItem = readOneItem;
/**
 * Finds and retrieves items from a database based on specified criteria.
 *
 * @param {ReadManyItem} data - An object containing search criteria and options for item retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of items that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readManyItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.item) {
        throw new Error("item is mandatory and must be provided.");
    }
    else {
        let item = await client["item"].findMany(data.item);
        return item;
    }
}
exports.readManyItem = readManyItem;
/**
 * Updates a item in a database based on the provided data.
 *
 * @param {UpdateOneItem} data - An object containing information for updating the item.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated item if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOneItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.item) {
        throw new Error("item is mandatory and must be provided.");
    }
    else {
        if (!data.item.where) {
            throw new Error("unique field is mandatory and must be provided in where object.");
        }
        else {
            if (data.configuration) {
                data.configuration = { update: { data: data.configuration } };
                data.item.data["Configuration"] = data.configuration;
            }
            if (data.image) {
                let item = await client["item"].findUnique({ where: { id: data.item.where.id }, select: { image: true } });
                if (item?.image) {
                    let image = await _postgresClient["document"].update({ where: { id: item?.image }, data: data.image });
                }
            }
            if (data.parameter) {
                if (data.parameter.id) {
                    let where = { id: data.parameter.id };
                    delete data.parameter.id;
                    let parameter = await client["parameter"].update({ where: where, data: data.parameter });
                }
                else {
                    let item = await client["item"].findUnique({ where: { id: data.item.where.id }, select: { configuration: true } });
                    data.parameter.Configuration = [item?.configuration];
                    let parameter = await client["parameter"].create({ data: data.parameter });
                }
            }
            let item = await client["item"].update(data.item);
            return item;
        }
    }
}
exports.updateOneItem = updateOneItem;
/**
 * Updates items in a database based on the provided data.
 *
 * @param {UpdateManyItem} data - An object containing information for updating the item.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated item if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateManyItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.item) {
        throw new Error("item is mandatory and must be provided.");
    }
    else {
        let temp2 = {};
        if (data.item.where) {
            let keys2 = Object.keys(data.item.where);
            let values2 = Object.values(data.item.where);
            for (let i = 0; i < keys2.length; i++) {
                temp2[keys2[i]] = { equals: values2[i] };
            }
        }
        if (data.configuration) {
            data.configuration = { data: data.configuration, where: { Item: temp2 } };
            let config = await client["configuration"].updateMany(data.configuration);
        }
        let item = await client["item"].updateMany(data.item);
        return item;
    }
}
exports.updateManyItem = updateManyItem;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1pdGVtLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLDZEQUc4QjtBQUM5QixpRUFHeUM7QUFDekMsdUVBRzRDO0FBRTVDLCtDQUErQztBQUUvQyxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQUN2QyxNQUFNLGVBQWUsR0FBRyxJQUFJLDZCQUFjLEVBQUUsQ0FBQztBQXlDN0M7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsYUFBYSxDQUNsQyxJQUFtQixFQUNuQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzlDLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLGFBQWEsR0FBRztRQUM5QixNQUFNLEVBQUUsRUFBRSxHQUFHLElBQUksQ0FBQyxhQUFhLEVBQUU7S0FDakMsQ0FBQztJQUNGLElBQUksSUFBSSxDQUFDLFFBQVEsSUFBSSxJQUFJLENBQUMsbUJBQW1CLEVBQUU7UUFDOUMsSUFBSSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsUUFBUSxHQUFHLEVBQUUsT0FBTyxFQUFFLEVBQUUsR0FBRyxJQUFJLENBQUMsUUFBUSxFQUFFLEVBQUUsQ0FBQztRQUM1RCxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxtQkFBbUIsR0FBRztZQUNwQyxPQUFPLEVBQUUsRUFBRSxHQUFHLElBQUksQ0FBQyxtQkFBbUIsRUFBRTtTQUN4QyxDQUFDO1FBQ0YsSUFBSSxJQUFJLEdBQUcsTUFBTSxNQUFNLENBQUMsTUFBTSxDQUFDLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztRQUNsRCxPQUFPLElBQUksQ0FBQztLQUNaO1NBQU07UUFDTixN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