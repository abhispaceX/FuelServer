"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateRole = exports.readAllRole = exports.deleteRole = exports.createRole = void 0;
const srvc_accessContext_1 = require("./srvc-accessContext");
const postgresClient_1 = require("../prisma/generated/postgresClient");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateRole} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createRole(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let roleAccessContext = await (0, srvc_accessContext_1.createAccessContext)(data, postgresTx, mongoTx);
    let role = await client["role"].create({
        data: {
            ...data.role,
            accessContextId: roleAccessContext.id,
        },
    });
    return role;
}
exports.createRole = createRole;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteRole} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteRole(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.role.select = data.role.select || {
        "id": true,
        "name": true,
        "accessContextId": true,
        "AccessContext": true,
        "PSMApplicationRoleContext": true,
        "LHTApplicationRoleContext": true,
        "HLOApplicationRoleContext": true,
        "FUSApplicationRoleContext": true,
        "_count": true
    };
    let role = await client["role"].delete(data.role);
    if (role.accessContextId) {
        data.accessContext = {
            where: {
                id: role.accessContextId,
            }
        };
        await (0, srvc_accessContext_1.deleteAccessContext)(data, postgresTx, mongoTx);
    }
    return role;
}
exports.deleteRole = deleteRole;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadRole} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllRole(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.role) {
        throw new Error("role is mandatory and must be provided.");
    }
    else {
        data.role.select = data.role.select || {
            "id": true,
            "name": true,
            "accessContextId": true,
            "AccessContext": true,
            "PSMApplicationRoleContext": true,
            "LHTApplicationRoleContext": true,
            "HLOApplicationRoleContext": true,
            "FUSApplicationRoleContext": true,
            "_count": true
        };
        let role = await client["role"].findMany(data.role);
        return role;
    }
}
exports.readAllRole = readAllRole;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateRole} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateRole(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let role = await client["role"].update(data.role);
    return role;
}
exports.updateRole = updateRole;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1yb2xlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1yb2xlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLDZEQUk4QjtBQUM5Qix1RUFHNEM7QUFHNUMsTUFBTSxlQUFlLEdBQUcsSUFBSSw2QkFBYyxFQUFFLENBQUM7QUE4QjdDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLFVBQVUsQ0FDL0IsSUFBZ0IsRUFDaEIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUN2RCxJQUFJLGlCQUFpQixHQUFHLE1BQU0sSUFBQSx3Q0FBbUIsRUFDaEQsSUFBSSxFQUNKLFVBQVUsRUFDVixPQUFPLENBQ1AsQ0FBQztJQUNGLElBQUksSUFBSSxHQUFHLE1BQU0sTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDLE1BQU0sQ0FBQztRQUN0QyxJQUFJLEVBQUU7WUFDTCxHQUFHLElBQUksQ0FBQyxJQUFXO1lBQ25CLGVBQWUsRUFBRSxpQkFBaUIsQ0FBQyxFQUFFO1NBQ3JDO0tBQ0QsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxJQUFJLENBQUM7QUFDYixDQUFDO0FBbEJELGdDQWtCQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLFVBQVUsQ0FDL0IsSUFBZ0IsRUFDaEIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUV2RCxJQUFJLENBQUMsSUFBSSxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUMsSUFBSSxDQUFDLE1BQU0sSUFBSTtRQUN0QyxJQUFJLEVBQUUsSUFBSTtRQUNWLE1BQU0sRUFBRSxJQUFJO1FBQ1osaUJBQWlCLEVBQUUsSUFBSTtRQUN2QixlQUFlLEVBQUUsSUFBSTtRQUNyQiwyQkFBMkIsRUFBRSxJQUFJO1FBQ2pDLDJCQUEyQixFQUFFLElBQUk7UUFDakMsMkJBQTJCLEVBQUUsSUFBSTtRQUNqQywyQkFBMkIsRUFBRSxJQUFJO1FBQ2pDLFFBQVEsRUFBRSxJQUFJO0tBQ2QsQ0FBQTtJQUVELElBQUksSUFBSSxHQUFHLE1BQU0sTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7SUFFbEQsSUFBRyxJQUFJLENBQUMsZUFBZSxFQUFDO1FBQ3ZCLElBQUksQ0FBQyxhQUFhLEdBQUc7WUFDcEIsS0FBSyxFQUFFO2dCQUNOLEVBQUUsRUFBRyxJQUFJLENBQUMsZUFBZTthQUN6QjtTQUNELENBQUE7UUFDRCxNQUFNLElBQUEsd0NBQW1CLEVBQUMsSUFBMkIsRUFBRSxVQUFVLEVBQUUsT0FBTyxDQUFDLENBQUM7S0FDNUU7SUFFRCxPQUFPLElBQUksQ0FBQztBQUNiLENBQUM7QUEvQkQsZ0NBK0JDO0FBRUQ7Ozs7Ozs7O0dBUUc7QUFDSSxLQUFLLFVBQVUsV0FBVyxDQUNoQyxJQUFjLEVBQ2QsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUV2RCxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUksRUFBRTtRQUNmLE1BQU0sSUFBSSxLQUFLLENBQUMseUNBQXlDLENBQUMsQ0FBQztLQUMzRDtTQUFNO1FBQ04sSUFBSSxDQUFDLElBQUksQ0FBQyxNQUFNLEdBQUcsSUFBSSxDQUFDLElBQUksQ0FBQyxNQUFNLElBQUk7WUFDdEMsSUFBSSxFQUFFLElBQUk7WUFDVixNQUFNLEVBQUUsSUFBSTtZQUNaLGlCQUFpQixFQUFFLElBQUk7WUFDdkIsZUFBZSxFQUFFLElBQUk7WUFDckIsMkJBQTJCLEVBQUUsSUFBSTtZQUNqQywyQkFBMkIsRUFBRSxJQUFJO1lBQ2pDLDJCQUEyQixFQUFFLElBQUk7WUFDakMsMkJBQTJCLEVBQUUsSUFBSTtZQUNqQyxRQUFRLEVBQUUsSUFBSTtTQUNkLENBQUE7UUFFRCxJQUFJLElBQUksR0FBRyxNQUFNLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO1FBQ3BELE9BQU8sSUFBSSxDQUFDO0tBQ1o7QUFDRixDQUFDO0FBekJELGtDQXlCQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLFVBQVUsQ0FDL0IsSUFBZ0IsRUFDaEIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUN2RCxJQUFJLElBQUksR0FBRyxNQUFNLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO0lBRWxELE9BQU8sSUFBSSxDQUFDO0FBQ2IsQ0FBQztBQVRELGdDQVNDIn0=