"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateItemType = exports.readItemType = exports.deleteItemType = exports.createItemType = void 0;
const mongoClient_1 = require("../prisma/generated/mongoClient");
//CreateItemType, UpdateItemType, DeleteItemType, get
const _mongoClient = new mongoClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateItemType} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let itemType = await client["itemType"].create({
        data: data.itemType,
    });
    return itemType;
}
exports.createItemType = createItemType;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteItemType} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    data.itemType.select = data.itemType.select || {
        "id": true,
        "name": true,
        "description": true,
        "Item": true,
        "_count": true
    };
    let itemType = await client["itemType"].delete(data.itemType);
    return itemType;
}
exports.deleteItemType = deleteItemType;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadItemType} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    if (!data.itemType) {
        throw new Error("ItemType is mandatory and must be provided.");
    }
    else {
        data.itemType.select = data.itemType.select || {
            "id": true,
            "name": true,
            "description": true,
            "Item": true,
            "_count": true
        };
        let itemType = await client["itemType"].findMany(data.itemType);
        return itemType;
    }
}
exports.readItemType = readItemType;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateItemType} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateItemType(data, postgresTx, mongoTx) {
    let client = mongoTx ? mongoTx : _mongoClient;
    let itemType = await client["itemType"].update(data.itemType);
    return itemType;
}
exports.updateItemType = updateItemType;
let data = {
    where: {
        id: "6528c60558f79bf439a28566",
    },
    select: {},
    Item: {},
};
async function main(data) {
    _mongoClient.$transaction(async (mongoTx) => {
        let res = await readItemType(data);
        console.log(res);
    });
}
main(data);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtVHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtaXRlbVR5cGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsaUVBQXFHO0FBR3JHLHFEQUFxRDtBQUVyRCxNQUFNLFlBQVksR0FBRyxJQUFJLDBCQUFXLEVBQUUsQ0FBQztBQXlCdkM7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsY0FBYyxDQUNuQyxJQUFvQixFQUNwQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBRTlDLElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLFVBQVUsQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUM5QyxJQUFJLEVBQUUsSUFBSSxDQUFDLFFBQVE7S0FDbkIsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxRQUFRLENBQUM7QUFDakIsQ0FBQztBQVhELHdDQVdDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsY0FBYyxDQUNuQyxJQUFvQixFQUNwQixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBRTlDLElBQUksQ0FBQyxRQUFRLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxRQUFRLENBQUMsTUFBTSxJQUFJO1FBQzlDLElBQUksRUFBRSxJQUFJO1FBQ1YsTUFBTSxFQUFFLElBQUk7UUFDWixhQUFhLEVBQUUsSUFBSTtRQUNuQixNQUFNLEVBQUUsSUFBSTtRQUNaLFFBQVEsRUFBRSxJQUFJO0tBQ2QsQ0FBQTtJQUVELElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLFVBQVUsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUM7SUFFOUQsT0FBTyxRQUFRLENBQUM7QUFDakIsQ0FBQztBQWxCRCx3Q0FrQkM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxZQUFZLENBQ2pDLElBQWtCLEVBQ2xCLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUM7SUFFOUMsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLEVBQUU7UUFDYixNQUFNLElBQUksS0FBSyxDQUFDLDZDQUE2QyxDQUFDLENBQUM7S0FDbEU7U0FBTTtRQUNILElBQUksQ0FBQyxRQUFRLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxRQUFRLENBQUMsTUFBTSxJQUFJO1lBQ3BELElBQUksRUFBRSxJQUFJO1lBQ1YsTUFBTSxFQUFFLElBQUk7WUFDWixhQUFhLEVBQUUsSUFBSTtZQUNuQixNQUFNLEVBQUUsSUFBSTtZQUNaLFFBQVEsRUFBRSxJQUFJO1NBQ2QsQ0FBQTtRQUVELElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLFVBQVUsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUM7UUFFaEUsT0FBTyxRQUFRLENBQUM7S0FDaEI7QUFDRixDQUFDO0FBdEJELG9DQXNCQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGNBQWMsQ0FDbkMsSUFBb0IsRUFDcEIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsT0FBTyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztJQUM5QyxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxVQUFVLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBRTlELE9BQU8sUUFBUSxDQUFDO0FBQ2pCLENBQUM7QUFURCx3Q0FTQztBQUVELElBQUksSUFBSSxHQUFHO0lBQ1YsS0FBSyxFQUFFO1FBQ04sRUFBRSxFQUFFLDBCQUEwQjtLQUM5QjtJQUNELE1BQU0sRUFBRSxFQUFFO0lBQ1YsSUFBSSxFQUFFLEVBQUU7Q0FDUixDQUFDO0FBRUYsS0FBSyxVQUFVLElBQUksQ0FBQyxJQUFTO0lBQzVCLFlBQVksQ0FBQyxZQUFZLENBQUMsS0FBSyxFQUFFLE9BQU8sRUFBRSxFQUFFO1FBQzNDLElBQUksR0FBRyxHQUFHLE1BQU0sWUFBWSxDQUFDLElBQUksQ0FBQyxDQUFDO1FBQ25DLE9BQU8sQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDbEIsQ0FBQyxDQUFDLENBQUM7QUFDSixDQUFDO0FBRUQsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDIn0=