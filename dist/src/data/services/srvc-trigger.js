"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateTrigger = exports.readAllTrigger = exports.deleteTrigger = exports.createTrigger = void 0;
const srvc_actionSequence_1 = require("./srvc-actionSequence");
const srvc_event_1 = require("./srvc-event");
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateTrigger} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createTrigger(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let trigger = await client["trigger"].create({
        data: data.trigger,
    });
    return trigger;
}
exports.createTrigger = createTrigger;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteTrigger} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteTrigger(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.trigger.select = data.trigger.select || {
        "id": true,
        "name": true,
        "eventId": true,
        "projectId": true,
        "operatingUnitId": true,
        "ActionSequence": true,
        "event": true,
        "AutomationLog": true,
        "OperatingUnit": true,
        "_count": true
    };
    let trigger = await client["trigger"].delete({
        where: data.trigger.where,
        select: {
            ...data.trigger.select,
            ActionSequence: true,
        },
    });
    data.event = {
        where: {
            id: trigger.eventId,
        }
    };
    await (0, srvc_event_1.deleteEvent)(data, postgresTx, mongoTx);
    for (let actionSequence of trigger.ActionSequence) {
        data.actionSequence = {
            where: {
                id: actionSequence.id,
            }
        };
        await (0, srvc_actionSequence_1.deleteActionSequence)(data, postgresTx, mongoTx);
    }
    return trigger;
}
exports.deleteTrigger = deleteTrigger;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadTrigger} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllTrigger(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.trigger) {
        throw new Error("trigger is mandatory and must be provided.");
    }
    else {
        data.trigger.select = data.trigger.select || {
            "id": true,
            "name": true,
            "eventId": true,
            "projectId": true,
            "operatingUnitId": true,
            "ActionSequence": true,
            "event": true,
            "AutomationLog": true,
            "OperatingUnit": true,
            "_count": true
        };
        let trigger = await client["trigger"].findMany(data.trigger);
        return trigger;
    }
}
exports.readAllTrigger = readAllTrigger;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateTrigger} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateTrigger(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let trigger = await client["trigger"].update(data.trigger);
    return trigger;
}
exports.updateTrigger = updateTrigger;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy10cmlnZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy10cmlnZ2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLCtEQUcrQjtBQUMvQiw2Q0FBd0Q7QUFDeEQsdUVBRzRDO0FBRzVDLE1BQU0sZUFBZSxHQUFHLElBQUksNkJBQWMsRUFBRSxDQUFDO0FBMkI3Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxhQUFhLENBQ2xDLElBQW1CLEVBQ25CLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFFdkQsSUFBSSxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsU0FBUyxDQUFDLENBQUMsTUFBTSxDQUFDO1FBQzVDLElBQUksRUFBRSxJQUFJLENBQUMsT0FBTztLQUNsQixDQUFDLENBQUM7SUFDSCxPQUFPLE9BQU8sQ0FBQztBQUNoQixDQUFDO0FBWEQsc0NBV0M7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxhQUFhLENBQ2xDLElBQW1CLEVBQ25CLFVBQTJCLEVBQzNCLE9BQXFCO0lBRXJCLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxlQUFlLENBQUM7SUFFdkQsSUFBSSxDQUFDLE9BQU8sQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLE9BQU8sQ0FBQyxNQUFNLElBQUk7UUFDNUMsSUFBSSxFQUFFLElBQUk7UUFDVixNQUFNLEVBQUUsSUFBSTtRQUNaLFNBQVMsRUFBRSxJQUFJO1FBQ2YsV0FBVyxFQUFFLElBQUk7UUFDakIsaUJBQWlCLEVBQUUsSUFBSTtRQUN2QixnQkFBZ0IsRUFBRSxJQUFJO1FBQ3RCLE9BQU8sRUFBRSxJQUFJO1FBQ2IsZUFBZSxFQUFFLElBQUk7UUFDckIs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