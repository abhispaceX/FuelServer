"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrganization = exports.readAllOrganization = exports.deleteOrganization = exports.createOrganization = void 0;
const srvc_accounts_1 = require("./srvc-accounts");
const srvc_vendor_1 = require("./srvc-vendor");
const srvc_project_1 = require("./srvc-project");
const postgresClient_1 = require("../prisma/generated/postgresClient");
//CreateOrganization, UpdateOrganization, DeleteOrganization, get
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateOrganization} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createOrganization(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let org = await client["organization"].create({
        data: data.organization,
    });
    data.account.organizationId = org.id;
    await (0, srvc_accounts_1.createAccount)(data, postgresTx, mongoTx);
    return org;
}
exports.createOrganization = createOrganization;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteOrganization} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteOrganization(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.organization.select = data.organization.select || {
        "id": true,
        "name": true,
        "serviceType": true,
        "asset": true,
        "item": true,
        "isDeleted": true,
        "Account": true,
        "Project": true,
        "Vendor": true,
        "_count": true
    };
    let organization = await client["organization"].findFirst({
        where: data.organization.where,
        select: {
            ...data.organization.select,
            Account: true,
            Vendor: true,
            Project: true,
        },
    });
    if (!organization)
        throw "Organization not found";
    for (let account of organization.Account) {
        data.account = {
            where: {
                id: account.id,
            }
        };
        (0, srvc_accounts_1.deleteAccount)(data, postgresTx, mongoTx);
    }
    for (let vendor of organization.Vendor) {
        data.vendor = {
            where: {
                id: vendor.id,
            }
        };
        (0, srvc_vendor_1.deleteOneVendor)(data, postgresTx, mongoTx);
    }
    for (let project of organization.Project) {
        data.project = {
            where: {
                id: project.id,
            }
        };
        (0, srvc_project_1.deleteProject)(data, postgresTx, mongoTx);
    }
    let org = await client["organization"].delete(data.organization);
    if (org) {
        // data.organizationId = org.id;
        // for (let account of org.accounts) {
        // 	await deleteAccount(account.id, postgresTx, mongoTx);
        // }
        return org;
    }
    throw "Organization is not valid!";
}
exports.deleteOrganization = deleteOrganization;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadOrganization} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllOrganization(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.organization) {
        throw new Error("organization is mandatory and must be provided.");
    }
    else {
        data.organization.select = data.organization.select || {
            "id": true,
            "name": true,
            "serviceType": true,
            "asset": true,
            "item": true,
            "isDeleted": true,
            "Account": true,
            "Project": true,
            "Vendor": true,
            "_count": true
        };
        let organization = await client["organization"].findMany(data.organization);
        return organization;
    }
}
exports.readAllOrganization = readAllOrganization;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateOrganization} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateOrganization(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let org = await client["organization"].update(data.organization);
    return org;
}
exports.updateOrganization = updateOrganization;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1vcmdhbml6YXRpb24uanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLW9yZ2FuaXphdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtREFBOEU7QUFDOUUsK0NBQWlFO0FBQ2pFLGlEQUE4RDtBQUU5RCx1RUFHNEM7QUFFNUMsaUVBQWlFO0FBRWpFLE1BQU0sZUFBZSxHQUFHLElBQUksNkJBQWMsRUFBRSxDQUFDO0FBNEQ3Qzs7Ozs7Ozs7R0FRRztBQUNJLEtBQUssVUFBVSxrQkFBa0IsQ0FDdkMsSUFBd0IsRUFDeEIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQztJQUN2RCxJQUFJLEdBQUcsR0FBRyxNQUFNLE1BQU0sQ0FBQyxjQUFjLENBQUMsQ0FBQyxNQUFNLENBQUM7UUFDN0MsSUFBSSxFQUFFLElBQUksQ0FBQyxZQUFZO0tBQ3ZCLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxPQUFPLENBQUMsY0FBYyxHQUFHLEdBQUcsQ0FBQyxFQUFFLENBQUM7SUFDckMsTUFBTSxJQUFBLDZCQUFhLEVBQUMsSUFBSSxFQUFFLFVBQVUsRUFBRSxPQUFPLENBQUMsQ0FBQztJQUUvQyxPQUFPLEdBQUcsQ0FBQztBQUNaLENBQUM7QUFiRCxnREFhQztBQUVEOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUN2QyxJQUF3QixFQUN4QixVQUEyQixFQUMzQixPQUFxQjtJQUVyQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDO0lBRXZELElBQUksQ0FBQyxZQUFZLENBQUMsTUFBTSxHQUFHLElBQUksQ0FBQyxZQUFZLENBQUMsTUFBTSxJQUFJO1FBQ3RELElBQUksRUFBRSxJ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