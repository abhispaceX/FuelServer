"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAccount = exports.readAccount = exports.deleteAccount = exports.createAccount = void 0;
const srvc_applicationAccessContext_1 = require("./srvc-applicationAccessContext");
const srvc_applicationRoleContext_1 = require("./srvc-applicationRoleContext");
const srvc_user_1 = require("./srvc-user");
const postgresClient_1 = require("../prisma/generated/postgresClient");
const srvc_role_1 = require("./srvc-role");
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
async function readAccount(data, postgresTx, mongoTx) {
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
exports.readAccount = readAccount;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2NvdW50cy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWNjb3VudHMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsbUZBTXdDO0FBQ3hDLCtFQU1zQztBQUN0QywyQ0FBb0Y7QUFJcEYsdUVBQTZHO0FBRTdHLDJDQUF3QztBQUV4QyxNQUFNLEVBQUUsRUFBRSxFQUFFLE1BQU0sRUFBRSxHQUFHLE9BQU8sQ0FBQyxNQUFNLENBQUMsQ0FBQTtBQUN0QyxNQUFNLFNBQVMsR0FBRyxPQUFPLENBQUMsbUJBQW1CLENBQUMsQ0FBQTtBQUM5QyxNQUFNLE1BQU0sR0FBRyxPQUFPLENBQUMsUUFBUSxDQUFDLENBQUE7QUFFaEMsTUFBTSxlQUFlLEdBQUcsSUFBSSw2QkFBYyxFQUFFLENBQUE7QUF3RDVDOzs7Ozs7OztHQVFHO0FBQ0ksS0FBSyxVQUFVLGFBQWEsQ0FDL0IsSUFBbUIsRUFDbkIsVUFBMkIsRUFDM0IsT0FBcUI7SUFFckIsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQTtJQUN0RCxJQUFHLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxjQUFjLEVBQUM7UUFDNUIsTUFBTSxJQUFJLEtBQUssQ0FBQywyQkFBMkIsQ0FBQyxDQUFBO0tBQy9DO0lBQ0QsSUFBSSxJQUFJLEdBQUcsTUFBTSxNQUFNLENBQUMsTUFBTSxDQUFDLENBQUMsU0FBUyxDQUFDO1FBQ3RDLEtBQUssRUFBRTtZQUNILElBQUksRUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLElBQUk7U0FDdkI7S0FDSixDQUFDLENBQUE7SUFDRixJQUFJLE9BQU8sQ0FBQTtJQUNYLG1CQUFtQjtJQUNuQixJQUFJLENBQUMsSUFBSSxFQUFFO1FBQ1AsSUFBSSxHQUFHLE1BQU0sSUFBQSxzQkFBVSxFQUFDLElBQUksRUFBRSxVQUFVLEVBQUUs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