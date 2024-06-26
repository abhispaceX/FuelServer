"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAccountUpdateMany = exports.srvcAccountUpdate = exports.srvcAccountReadMany = exports.srvcAccountReadFirstorThrow = exports.srvcAccountReadFirst = exports.srvcAccountReadManyById = exports.srvcAccountReadById = exports.srvcAccountRead = exports.srvcAccountDeleteMany = exports.srvcAccountDelete = exports.srvcAccountCreateMany = exports.srvcAccountCreate = exports.srvcAccountCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//Account will have accurate data of
// ApplicationAccessContext: true,
// Organization: false,
// User: true,
let include = {
    ApplicationAccessContext: true, //{ud}
    Organizations: {
        select: {
            id: true,
            name: true,
        },
    }, //{cud}
    User: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
        },
    }, //{ud}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "account_" + account.id, data: account }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "account_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "account_" + account.id, data: account }]);
        (0, index_1.srvcOrganizationCacheByObject)(account.Organizations);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "account_" + account.id, data: account }]);
            (0, index_1.srvcOrganizationCacheByObject)(account.Organizations);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "account_" + account.id }]);
        (0, index_1.srvcOrganizationCacheByObject)(account.Organizations);
        (0, index_1.srvcUserCacheByObject)([account.User]);
        (0, index_1.srvcApplicationAccessContextCacheByObject)([account.ApplicationAccessContext]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "account_" + account.id }]);
            (0, index_1.srvcOrganizationCacheByObject)(account.Organizations);
            (0, index_1.srvcUserCacheByObject)([account.User]);
            (0, index_1.srvcApplicationAccessContextCacheByObject)([account.ApplicationAccessContext]);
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
        let account = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "account_" + id }]);
        if (!account[0]) {
            account = await client.account.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (account) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "account_" + id, data: account }]);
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
                let account = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "account_" + id }]);
                if (!account[0]) {
                    account = await client.account.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (account) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "account_" + id, data: account }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "account_" + account.id, data: account }]);
        (0, index_1.srvcOrganizationCacheByObject)(account.Organizations);
        (0, index_1.srvcUserCacheByObject)([account.User]);
        (0, index_1.srvcApplicationAccessContextCacheByObject)([account.ApplicationAccessContext]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "account_" + account.id, data: account }]);
            (0, index_1.srvcOrganizationCacheByObject)(account.Organizations);
            (0, index_1.srvcUserCacheByObject)([account.User]);
            (0, index_1.srvcApplicationAccessContextCacheByObject)([account.ApplicationAccessContext]);
        });
    }
    return accounts;
}
exports.srvcAccountUpdateMany = srvcAccountUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2NvdW50LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hY2NvdW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUVBLG1DQVFpQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBaURyQyxvQ0FBb0M7QUFDcEMsa0NBQWtDO0FBQ2xDLHVCQUF1QjtBQUN2QixjQUFjO0FBRWQsSUFBSSxPQUFPLEdBQUc7SUFDYix3QkFBd0IsRUFBRSxJQUFJLEVBQUUsTUFBTTtJQUN0QyxhQUFhLEVBQUU7UUFDZCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1NBQ1Y7S0FDRCxFQUFFLE9BQU87SUFDVixJQUFJLEVBQUU7UUFDTCxNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFNBQVMsRUFBRSxJQUFJO1lBQ2YsUUFBUSxFQUFFLElBQUk7U0FDZDtLQUNELEVBQUUsTUFBTTtDQUNULENBQUM7QUFFRixTQUFnQix3QkFBd0IsQ0FBQyxRQUFlO0lBQ3ZELElBQUksUUFBUSxFQUFFLENBQUM7UUFDZCxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDdkIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxPQUFPO3FCQUNkLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLE9BQU8sRUFBRSxFQUFFO29CQUNqQixJQUFJLE9BQU87d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFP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