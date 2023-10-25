"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateItem = exports.readItem = exports.deleteItem = exports.createItem = void 0;
const srvc_communicationPolicy_1 = require("./srvc-communicationPolicy");
const srvc_itemConfiguration_1 = require("./srvc-itemConfiguration");
const mongoClient_1 = require("../prisma/generated/mongoClient");
//CreateItem, UpdateItem, DeleteItem, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateItem} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.itemConfiguration) {
        let itemConfiguration = await client["itemConfiguration"].create({ data: {} });
        data.item.ItemConfiguration = {
            connect: { id: itemConfiguration.id },
        };
    }
    if (data.itemType && data.communicationPolicy) {
        data.item.ItemType = { connect: { ...data.itemType } };
        data.item.CommunicationPolicy = {
            connect: { ...data.communicationPolicy },
        };
        let item = await client["item"].create({
            data: {
                ...data.item,
            },
        });
        return item;
    }
    else {
        throw new Error('Item Type and Communication Policy is undefined, ensure a valid Unique Field for each is provided. eg. {item: {...}, itemType: {id | name}, communicationPolicy: {id | name}}');
    }
}
exports.createItem = createItem;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteItem} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteItem(data, postgresTx, mongoTx) {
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
        Asset: true,
        Device: true,
        ItemType: true,
        ItemConfiguration: true,
        CommunicationPolicy: true,
        _count: true,
    };
    let item = await client["item"].delete(data.item);
    data.itemConfig = {
        where: {
            id: item.configuration,
        },
    };
    (0, srvc_itemConfiguration_1.deleteItemConfiguration)(data, postgresTx, mongoTx);
    if (item.communicationPolicyId) {
        data.communicationPolicy = {
            where: {
                id: item.communicationPolicyId,
            },
        };
    }
    (0, srvc_communicationPolicy_1.deleteCommunicationPolicy)(data, postgresTx, mongoTx);
    return item;
}
exports.deleteItem = deleteItem;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadItem} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.item) {
        throw new Error("item is mandatory and must be provided.");
    }
    else {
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
            Asset: true,
            Device: true,
            ItemType: true,
            ItemConfiguration: true,
            CommunicationPolicy: true,
            _count: true,
        };
        let item = await client["item"].findMany(data.item);
        return item;
    }
}
exports.readItem = readItem;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateItem} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateItem(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let item = await client["item"].update(data.item);
    return item;
}
exports.updateItem = updateItem;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1pdGVtLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHlFQU9vQztBQUNwQyxxRUFLa0M7QUFNbEMsaUVBR3lDO0FBTXpDLHlDQUF5QztBQUV6QyxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQTZCdkM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsVUFBVSxDQUMvQixJQUFnQixFQUNoQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzlDLElBQUcsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLEVBQUU7UUFDM0IsSUFBSSxpQkFBaUIsR0FBRyxNQUFNLE1BQU0sQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxFQUFDLElBQUksRUFBRSxFQUFFLEVBQUMsQ0FBQyxDQUFBO1FBQzVFLElBQUksQ0FBQyxJQUFJLENBQUMsaUJBQWlCLEdBQUc7WUFDN0IsT0FBTyxFQUFFLEVBQUUsRUFBRSxFQUFFLGlCQUFpQixDQUFDLEVBQUUsRUFBRTtTQUNyQyxDQUFDO0tBQ0Y7SUFDRCxJQUFJLElBQUksQ0FBQyxRQUFRLElBQUksSUFBSSxDQUFDLG1CQUFtQixFQUFFO1FBQzlDLElBQUksQ0FBQyxJQUFJLENBQUMsUUFBUSxHQUFHLEVBQUUsT0FBTyxFQUFFLEVBQUUsR0FBRyxJQUFJLENBQUMsUUFBUSxFQUFFLEVBQUUsQ0FBQztRQUN2RCxJQUFJLENBQUMsSUFBSSxDQUFDLG1CQUFtQixHQUFHO1lBQy9CLE9BQU8sRUFBRSxFQUFFLEdBQUcsSUFBSSxDQUFDLG1CQUFtQixFQUFFO1NBQ3hDLENBQUM7UUFDRixJQUFJLElBQUksR0FBRyxNQUFNLE1BQU0sQ0FBQyxNQUFNLENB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