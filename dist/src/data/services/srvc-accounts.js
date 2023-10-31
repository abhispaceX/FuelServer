"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAccount = exports.readAllAccount = exports.deleteAccount = exports.createAccount = void 0;
const srvc_role_1 = require("./srvc-role");
const srvc_user_1 = require("./srvc-user");
const srvc_applicationAccessContext_1 = require("./srvc-applicationAccessContext");
const srvc_applicationRoleContext_1 = require("./srvc-applicationRoleContext");
const postgresClient_1 = require("../prisma/generated/postgresClient");
const { v4: uuidv4 } = require("uuid");
const generator = require("generate-password");
const crypto = require("crypto");
const _postgresClient = new postgresClient_1.PrismaClient();
/**
 * Creates an organization and an associated account in a database.
 *
 * @param {CreateAccount} data - An object containing organization and account data.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the created organization.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function createAccount(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.account.organizationId) {
        throw new Error('No organization Id wassed');
    }
    let role = await client["role"].findFirst({
        where: {
            name: data.role.name,
        },
    });
    let lhtRole;
    // First create org
    if (!role) {
        role = await (0, srvc_role_1.createRole)(data, postgresTx, mongoTx);
    }
    data.applicationRoleContext = {
        lhtRoleContextId: role.id,
    };
    lhtRole = await (0, srvc_applicationRoleContext_1.createApplicationRoleContext)(data, postgresTx, mongoTx);
    let accessContext = await (0, srvc_applicationAccessContext_1.createApplicationAccessContext)(data, postgresTx, mongoTx);
    // Next create user
    let user = await (0, srvc_user_1.createUser)(data, postgresTx, mongoTx);
    let salt = uuidv4();
    let password = generator.generate({
        length: 8,
        numbers: true,
        uppercase: true,
        lowercase: true,
    });
    let hash = crypto.createHmac("sha256", salt).update(password).digest("hex");
    data.account.passwordHash = hash;
    data.account.salt = salt;
    data.account.userId = user.id;
    data.account.roleId = lhtRole.id;
    data.account.accessContextId = accessContext.id;
    // Next create admin account
    let account = await client["account"].create({
        data: data.account
    });
    return account;
}
exports.createAccount = createAccount;
/**
 * Deletes an organization, its associated accounts, vendors, and projects from the database.
 *
 * @param {DeleteAccount} data - An object containing information related to the organization to be deleted.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted organization if successful.
 * @throws {Error} - If the organization or associated entities are not found or the operation is not valid.
 */
async function deleteAccount(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    data.account.select = data.account.select || {
        "id": true,
        "email": true,
        "phoneNumber": true,
        "userId": true,
        "accessContextId": true,
        "organizationId": true,
        "passwordHash": true,
        "salt": true,
        "asset": true,
        "roleId": true,
        "isDeleted": true,
        "Organization": true,
        "User": true,
        "AccessContext": true,
        "Role": true,
        "Project": true
    };
    let account = await client["account"].delete(data.account);
    data.applicationAccessContext = { where: {
            id: account.accessContextId
        } };
    await (0, srvc_applicationAccessContext_1.deleteApplicationAccessContext)(data, postgresTx, mongoTx);
    data.applicationRoleContext = { where: {
            id: account.roleId
        } };
    await (0, srvc_applicationRoleContext_1.deleteApplicationRoleContext)(data, postgresTx, mongoTx);
    data.user = { where: {
            id: account.userId
        } };
    await (0, srvc_user_1.deleteUser)(data, postgresTx, mongoTx);
}
exports.deleteAccount = deleteAccount;
/**
 * Finds and retrieves organizations from a database based on specified criteria.
 *
 * @param {ReadAccount} data - An object containing search criteria and options for organization retrieval.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of organizations that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function readAllAccount(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    if (!data.account) {
        throw new Error("account is mandatory and must be provided.");
    }
    else {
        data.account.select = data.account.select || {
            "id": true,
            "email": true,
            "phoneNumber": true,
            "userId": true,
            "accessContextId": true,
            "organizationId": true,
            "passwordHash": true,
            "salt": true,
            "asset": true,
            "roleId": true,
            "isDeleted": true,
            "Organization": true,
            "User": true,
            "AccessContext": true,
            "Role": true,
            "Project": true
        };
        let account = await client["account"].findMany(data.account);
        return account;
    }
}
exports.readAllAccount = readAllAccount;
/**
 * Updates an organization in a database based on the provided data.
 *
 * @param {UpdateAccount} data - An object containing information for updating the organization.
 * @param {postgresClient} [postgresTx] - Optional Postgres transaction object.
 * @param {mongoClient} [mongoTx] - Optional MongoDB transaction object.
 * @returns {Promise<Object>} - A Promise that resolves to the updated organization if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function updateAccount(data, postgresTx, mongoTx) {
    let client = postgresTx ? postgresTx : _postgresClient;
    let account = await client["account"].update(data.account);
    return account;
}
exports.updateAccount = updateAccount;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2NvdW50cy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWNjb3VudHMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsMkNBQW9EO0FBQ3BELDJDQUE0RTtBQUM1RSxtRkFJd0M7QUFDeEMsK0VBSXNDO0FBRXRDLHVFQUE2RztBQUU3RyxNQUFNLEVBQUUsRUFBRSxFQUFFLE1BQU0sRUFBRSxHQUFHLE9BQU8sQ0FBQyxNQUFNLENBQUMsQ0FBQTtBQUN0QyxNQUFNLFNBQVMsR0FBRyxPQUFPLENBQUMsbUJBQW1CLENBQUMsQ0FBQTtBQUM5QyxNQUFNLE1BQU0sR0FBRyxPQUFPLENBQUMsUUFBUSxDQUFDLENBQUE7QUFFaEMsTUFBTSxlQUFlLEdBQUcsSUFBSSw2QkFBYyxFQUFFLENBQUE7QUF3RDVDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGFBQWEsQ0FDL0IsSUFBbUIsRUFDbkIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQTtJQUN0RCxJQUFHLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxjQUFjLEVBQUM7UUFDNUIsTUFBTSxJQUFJLEtBQUssQ0FBQywyQkFBMkIsQ0FBQyxDQUFBO0tBQy9DO0lBQ0QsSUFBSSxJQUFJLEdBQUcsTUFBTSxNQUFNLENBQUMsTUFBTSxDQUFDLENBQUMsU0FBUyxDQUFDO1FBQ3RDLEtBQUssRUFBRTtZQUNILElBQUksRUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUk7U0FDdkI7S0FDSixDQUFDLENBQUE7SUFDRixJQUFJLE9BQU8sQ0FBQTtJQUNYLG1CQUFtQjtJQUNuQixJQUFJLENBQUMsSUFBSSxFQUFFO1FBQ1AsSUFBSSxHQUFHLE1BQU0sSUFBQSxzQkFBVSxFQUFDLElBQWtCLEVBQUUsVUFBVSxFQUFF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