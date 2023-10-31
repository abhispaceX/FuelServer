"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateApplicationRoleContext = exports.readAllApplicationRoleContext = exports.deleteApplicationRoleContext = exports.createApplicationRoleContext = void 0;
const postgresClient_1 = require("../prisma/generated/postgresClient");
const srvc_role_1 = require("./srvc-role");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateApplicationRoleContext} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createApplicationRoleContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let applicationRoleContext = await client["applicationRoleContext"].create({
        data: data.applicationRoleContext,
    });
    return applicationRoleContext;
}
exports.createApplicationRoleContext = createApplicationRoleContext;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteApplicationRoleContext} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteApplicationRoleContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.applicationRoleContext.select = data.applicationRoleContext.select || {
        id: true,
        psmRoleContextId: true,
        lhtRoleContextId: true,
        hloRoleContextId: true,
        fusRoleContextId: true,
        PSM: true,
        LHT: true,
        HLO: true,
        FUS: true,
        Account: true,
        _count: true,
    };
    let applicationRoleContext = await client["applicationRoleContext"].delete(data.applicationRoleContext);
    if (applicationRoleContext.fusRoleContextId) {
        data.roleContext = {
            where: {
                id: applicationRoleContext.fusRoleContextId,
            },
        };
        await (0, srvc_role_1.deleteRole)(data, postgresTx, mongoTx);
    }
    if (applicationRoleContext.lhtRoleContextId) {
        data.roleContext = {
            where: {
                id: applicationRoleContext.lhtRoleContextId,
            },
        };
        await (0, srvc_role_1.deleteRole)(data, postgresTx, mongoTx);
    }
    if (applicationRoleContext.hloRoleContextId) {
        data.roleContext = {
            where: {
                id: applicationRoleContext.hloRoleContextId,
            },
        };
        await (0, srvc_role_1.deleteRole)(data, postgresTx, mongoTx);
    }
    if (applicationRoleContext.psmRoleContextId) {
        data.roleContext = {
            where: {
                id: applicationRoleContext.psmRoleContextId,
            },
        };
        await (0, srvc_role_1.deleteRole)(data, postgresTx, mongoTx);
    }
    return applicationRoleContext;
}
exports.deleteApplicationRoleContext = deleteApplicationRoleContext;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadApplicationRoleContext} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllApplicationRoleContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.applicationRoleContext) {
        throw new Error("applicationRoleContext is mandatory and must be provided.");
    }
    else {
        data.applicationRoleContext.select = data.applicationRoleContext.select || {
            id: true,
            psmRoleContextId: true,
            lhtRoleContextId: true,
            hloRoleContextId: true,
            fusRoleContextId: true,
            PSM: true,
            LHT: true,
            HLO: true,
            FUS: true,
            Account: true,
            _count: true,
        };
        let applicationRoleContext = await client["applicationRoleContext"].findMany(data.applicationRoleContext);
        return applicationRoleContext;
    }
}
exports.readAllApplicationRoleContext = readAllApplicationRoleContext;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateApplicationRoleContext} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateApplicationRoleContext(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let applicationRoleContext = await client["applicationRoleContext"].update(data.applicationRoleContext);
    return applicationRoleContext;
}
exports.updateApplicationRoleContext = updateApplicationRoleContext;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hcHBsaWNhdGlvblJvbGVDb250ZXh0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hcHBsaWNhdGlvblJvbGVDb250ZXh0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLHVFQUc0QztBQUM1QywyQ0FBcUQ7QUFNckQsTUFBTSxlQUFlLEdBQUcsSUFBSSw2QkFBYyxFQUFFLENBQUM7QUEwQjdDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLDRCQUE0QixDQUNqRCxJQUFrQyxFQUNsQyxVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBQ3ZELElBQUksc0JBQXNCLEdBQUcsTUFBTSxNQUFNLENBQUMsd0JBQXdCLENBQUMsQ0FBQyxNQUFNLENBQUM7UUFDMUUsSUFBSSxFQUFFLElBQUksQ0FBQyxzQkFBc0I7S0FDakMsQ0FBQyxDQUFDO0lBQ0gsT0FBTyxzQkFBc0IsQ0FBQztBQUMvQixDQUFDO0FBVkQsb0VBVUM7QUFFRDs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSw0QkFBNEIsQ0FDakQsSUFBa0MsRUFDbEMsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUV2RCxJQUFJLENBQUMsc0JBQXNCLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxzQkFBc0IsQ0FBQyxNQUFNLElBQUk7UUFDMUUsRUFBRSxFQUFFLElBQUk7UUFDUixnQkFBZ0IsRUFBRSxJQUFJO1FBQ3RCLGdCQUFnQixFQUFFLElBQUk7UUFDdEIsZ0JBQWdCLEVBQUUsSUFBSTtRQUN0QixnQkFBZ0IsRUFBRSxJQUFJO1FBQ3RCLEdBQUcsRUFBRSxJQUFJO1FBQ1QsR0FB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