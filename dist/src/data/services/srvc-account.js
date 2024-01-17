"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAccountUpdateMany = exports.srvcAccountUpdate = exports.srvcAccountReadMany = exports.srvcAccountReadFirstorThrow = exports.srvcAccountReadFirst = exports.srvcAccountReadManyById = exports.srvcAccountReadById = exports.srvcAccountRead = exports.srvcAccountDeleteMany = exports.srvcAccountDelete = exports.srvcAccountCreateMany = exports.srvcAccountCreate = exports.srvcAccountCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//Account will have accurate data of
// AccessContext: true,
// Organization: false,
// Role: false,
// User: true,
let include = {
    AccessContext: true, //{ud}
    Organization: true, //{cud}
    Role: true, //{ud}
    User: true, //{ud}
};
function srvcAccountCacheByObject(accounts) {
    if (accounts) {
        accounts.map((e) => {
            if (e?.id) {
                prisma_1.postgres.account
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((account) => {
                    if (account)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: account.id, data: account }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcAccountCacheByObject = srvcAccountCacheByObject;
/**
 * Creates an account and an associated account in a database.
 *
 * @param {postgresPrisma.AccountCreateArgs} query - An object containing account and account data.
 * @returns {Promise<srvcAccountCreateType>} - A Promise that resolves to the created account.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAccountCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let account = await client.account.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: account.id, data: account }]);
        (0, index_1.srvcOrganizationCacheByObject)([account.Organization]);
    }
    return account;
}
exports.srvcAccountCreate = srvcAccountCreate;
/**
 * Creates an account and an associated account in a database.
 *
 * @param {postgresPrisma.AccountCreateManyArgs} query - An object containing account and account data.
 * @returns {Promise<srvcAccountCreateManyType>} - A Promise that resolves to the created account.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAccountCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.account.createMany(query);
    let where = query.data;
    let accounts = await client.account.findMany({
        where: where,
        include: include,
    });
    if (!postgresTx) {
        accounts.map((account) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: account.id, data: account }]);
            (0, index_1.srvcOrganizationCacheByObject)([account.Organization]);
        });
    }
    return accounts;
}
exports.srvcAccountCreateMany = srvcAccountCreateMany;
/**
 * Deletes an account from the database.
 *
 * @param {postgresPrisma.AccountDeleteArgs} query - An object containing information related to the account to be deleted.
 * @returns {Promise<srvcAccountDeleteType>} - A Promise that resolves to the deleted account if successful.
 * @throws {Error} - If the account or associated entities are not found or the operation is not valid.
 */
async function srvcAccountDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let account = await client.account.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: account.id }]);
        (0, index_1.srvcOrganizationCacheByObject)([account.Organization]);
        (0, index_1.srvcUserCacheByObject)([account.User]);
        (0, index_1.srvcApplicationAccessContextCacheByObject)([account.AccessContext]);
        (0, index_1.srvcApplicationRoleContextCacheByObject)([account.Role]);
    }
    return account;
}
exports.srvcAccountDelete = srvcAccountDelete;
/**
 * Deletes an account from the database.
 *
 * @param {postgresPrisma.AccountDeleteManyArgs} query - An object containing information related to the account to be deleted.
 * @returns {Promise<srvcAccountDeleteManyType>} - A Promise that resolves to the deleted account if successful.
 * @throws {Error} - If the account or associated entities are not found or the operation is not valid.
 */
async function srvcAccountDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let accounts = await client.account.findMany({
        where: query.where,
        include: include,
    });
    await client.account.deleteMany(query);
    if (!postgresTx) {
        accounts.map((account) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: account.id }]);
            (0, index_1.srvcOrganizationCacheByObject)([account.Organization]);
            (0, index_1.srvcUserCacheByObject)([account.User]);
            (0, index_1.srvcApplicationAccessContextCacheByObject)([account.AccessContext]);
            (0, index_1.srvcApplicationRoleContextCacheByObject)([account.Role]);
        });
    }
    return accounts;
}
exports.srvcAccountDeleteMany = srvcAccountDeleteMany;
/**
 * Finds and retrieves an account from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccountFindUniqueArgs} query - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccountRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.account.findUnique(query);
}
exports.srvcAccountRead = srvcAccountRead;
/**
 * Finds and retrieves an account from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadByIdType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccountReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let account = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!account[0]) {
            account = await client.account.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (account) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: account }]);
            }
            return account;
        }
        else {
            if (account[0]?.Organization?.id) {
                account[0].Organization = await (0, index_1.srvcOrganizationReadById)(account[0]?.Organization?.id);
                delete account[0].Organization.Accounts;
                delete account[0].Organization.Projects;
                delete account[0].Organization.Vendors;
                delete account[0].Organization.Roles;
                delete account[0].Organization.ProjectTypes;
            }
            if (account[0]?.Role?.id) {
                account[0].Role = await (0, index_1.srvcApplicationRoleContextReadById)(account[0]?.Role?.id);
                delete account[0].Role.PSM;
                delete account[0].Role.LHT;
                delete account[0].Role.HLO;
                delete account[0].Role.FUS;
                delete account[0].Role.Accounts;
            }
            return account[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcAccountReadById = srvcAccountReadById;
/**
 * Finds and retrieves accounts from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadManyByIdType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccountReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let accounts = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let account = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!account[0]) {
                    account = await client.account.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (account) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: account }]);
                    }
                    accounts.push(account);
                }
                else {
                    if (account[0]?.Organization?.id) {
                        account[0].Organization = await (0, index_1.srvcOrganizationReadById)(account[0]?.Organization?.id);
                        delete account[0].Organization.Accounts;
                        delete account[0].Organization.Projects;
                        delete account[0].Organization.Vendors;
                        delete account[0].Organization.Roles;
                        delete account[0].Organization.ProjectTypes;
                    }
                    if (account[0]?.Role?.id) {
                        account[0].Role = await (0, index_1.srvcApplicationRoleContextReadById)(account[0]?.Role?.id);
                        delete account[0].Role.PSM;
                        delete account[0].Role.LHT;
                        delete account[0].Role.HLO;
                        delete account[0].Role.FUS;
                        delete account[0].Role.Accounts;
                    }
                    accounts.push(account[0]);
                }
            }
            else {
                accounts.push(null);
            }
        }));
        return accounts;
    }
    else {
        return [null];
    }
}
exports.srvcAccountReadManyById = srvcAccountReadManyById;
/**
 * Finds and retrieves first account from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccountFindFirstArgs} query - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadFirstType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccountReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.account.findFirst(query);
}
exports.srvcAccountReadFirst = srvcAccountReadFirst;
/**
 * Finds and retrieves first account from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.AccountFindFirstOrThrowArgs} query - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadFirstorThrowType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccountReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.account.findFirstOrThrow(query);
}
exports.srvcAccountReadFirstorThrow = srvcAccountReadFirstorThrow;
/**
 * Finds and retrieves accounts from a database based on specified criteria.
 *
 * @param {postgresPrisma.AccountFindManyArgs} query - An object containing search criteria and options for account retrieval.
 * @returns {Promise<srvcAccountReadManyType>} - A Promise that resolves to an array of accounts that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAccountReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.account.findMany(query);
}
exports.srvcAccountReadMany = srvcAccountReadMany;
/**
 * Updates a account in a database based on the provided data.
 *
 * @param {postgresPrisma.AccountUpdateArgs} query - An object containing information for updating the account.
 * @returns {Promise<srvcAccountUpdateType>} - A Promise that resolves to the updated account if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAccountUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let account = await client.account.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: account.id, data: account }]);
        (0, index_1.srvcOrganizationCacheByObject)([account.Organization]);
        (0, index_1.srvcUserCacheByObject)([account.User]);
        (0, index_1.srvcApplicationAccessContextCacheByObject)([account.AccessContext]);
        (0, index_1.srvcApplicationRoleContextCacheByObject)([account.Role]);
    }
    return account;
}
exports.srvcAccountUpdate = srvcAccountUpdate;
/**
 * Updates accounts in a database based on the provided data.
 *
 * @param {postgresPrisma.AccountUpdateManyArgs} query - An object containing information for updating the account.
 * @returns {Promise<srvcAccountUpdateManyType>} - A Promise that resolves to the updated account if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAccountUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.account.updateMany(query);
    let accounts = await client.account.findMany({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        accounts.map((account) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: account.id, data: account }]);
            (0, index_1.srvcOrganizationCacheByObject)([account.Organization]);
            (0, index_1.srvcUserCacheByObject)([account.User]);
            (0, index_1.srvcApplicationAccessContextCacheByObject)([account.AccessContext]);
            (0, index_1.srvcApplicationRoleContextCacheByObject)([account.Role]);
        });
    }
    return accounts;
}
exports.srvcAccountUpdateMany = srvcAccountUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2NvdW50LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hY2NvdW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUVBLG1DQVFpQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBMEJyQyxvQ0FBb0M7QUFDcEMsdUJBQXVCO0FBQ3ZCLHVCQUF1QjtBQUN2QixlQUFlO0FBQ2YsY0FBYztBQUVkLElBQUksT0FBTyxHQUFHO0lBQ2IsYUFBYSxFQUFFLElBQUksRUFBRSxNQUFNO0lBQzNCLFlBQVksRUFBRSxJQUFJLEVBQUUsT0FBTztJQUMzQixJQUFJLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDbEIsSUFBSSxFQUFFLElBQUksRUFBRSxNQUFNO0NBQ2xCLENBQUM7QUFFRixTQUFnQix3QkFBd0IsQ0FBQyxRQUErQjtJQUN2RSxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQ2QsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXNCLEVBQUUsRUFBRTtZQUN2QyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLE9BQU87cUJBQ2QsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7b0JBQ2pCLElBQUksT0FBTzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDdkUsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENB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