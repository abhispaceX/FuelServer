"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateItem = exports.readItem = exports.deleteItem = exports.createItem = void 0;
const srvc_communicationPolicy_1 = require("./srvc-communicationPolicy");
const srvc_itemConfiguration_1 = require("./srvc-itemConfiguration");
const srvc_itemMetadata_1 = require("./srvc-itemMetadata");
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
    let itemMetadata = await (0, srvc_itemMetadata_1.createItemMetadata)(data, postgresTx, mongoTx);
    let communicationPolicy = await (0, srvc_communicationPolicy_1.createCommunicationPolicy)(data, postgresTx, mongoTx);
    data.item.metadata = itemMetadata.id;
    data.item.communicationPolicyId = communicationPolicy.id;
    let item = await client["item"].create({
        data: {
            ...data.item,
        },
    });
    return item;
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
        ItemMetadata: true,
        CommunicationPolicy: true,
        _count: true,
    };
    let item = await client["item"].delete(data.item);
    data.metadata = {
        where: {
            id: item.metadata,
        }
    };
    (0, srvc_itemMetadata_1.deleteItemMetadata)(data, postgresTx, mongoTx);
    data.itemConfig = {
        where: {
            id: item.configuration,
        }
    };
    (0, srvc_itemConfiguration_1.deleteItemConfiguration)(data, postgresTx, mongoTx);
    if (item.communicationPolicyId) {
        data.communicationPolicy = {
            where: {
                id: item.communicationPolicyId,
            }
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
            ItemMetadata: true,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1pdGVtLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHlFQU1vQztBQUNwQyxxRUFLa0M7QUFDbEMsMkRBTTZCO0FBTTdCLGlFQUd5QztBQUd6Qyx5Q0FBeUM7QUFFekMsTUFBTSxZQUFZLEdBQUcsSUFBSSwwQkFBVyxFQUFFLENBQUM7QUFvQ3ZDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLFVBQVUsQ0FDL0IsSUFBZ0IsRUFDaEIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLFlBQVksR0FBRyxNQUFNLElBQUEsc0NBQWtCLEVBQUMsSUFBSSxFQUFFLFVBQVUsRUFBRSxPQUFPLENBQUMsQ0FBQztJQUN2RSxJQUFJLG1CQUFtQixHQUFHLE1BQU0sSUFBQSxvREFBeUIsRUFDeEQsSUFBSSxFQUNKLFVBQVUsRUFDVixPQUFPLENBQ1AsQ0FBQztJQUVGLElBQUksQ0FBQyxJQUFJLENBQUMsUUFBUSxHQUFHLFlBQVksQ0FBQyxFQUFFLENBQUM7SUFDckMsSUFBSSxDQUFDLElBQUksQ0FBQyxxQkFBcUIsR0FBRyxtQkFBbUIsQ0FBQyxFQUFFLENBQUE7SUFFeEQsSUFBSSxJQUFJLEdBQUcsTUFBTSxNQUFNLENBQUMsTUFBTSxDQUFDLENBQUMsTUFBTSxDQUFDO1FBQ3RDLElBQUksRUFBRTtZQUNMLEdBQUcsSUFBSSxDQUFDLElBQUk7U0FDWjtLQUNELENBQUMsQ0FBQztJQUNILE9BQU8sSUFBSSxDQUFDO0FBQ2IsQ0FBQztBQXRCRCxnQ0FzQkM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxVQUFVLENBQy9CLElBQWdCLEVBQ2hCLFVBQTJCLEVBQzNCLE9BQXFCO0lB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