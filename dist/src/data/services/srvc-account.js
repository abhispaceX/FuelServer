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
    AccessContext: true,
    Organization: true,
    Role: true,
    User: true, //{ud}
};
function srvcAccountCacheByObject(accounts) {
    if (accounts) {
        accounts.map((e) => {
            if (e?.id) {
                prisma_1.postgres.account.findUnique({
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
        account[0].Organization = await (0, index_1.srvcOrganizationReadById)(account[0].Organization.id);
        delete account[0].Organization.Accounts;
        delete account[0].Organization.Projects;
        delete account[0].Organization.Vendors;
        delete account[0].Organization.Roles;
        delete account[0].Organization.ProjectTypes;
        account[0].Role = await (0, index_1.srvcApplicationRoleContextReadById)(account[0].Role.id);
        delete account[0].Role.PSM;
        delete account[0].Role.LHT;
        delete account[0].Role.HLO;
        delete account[0].Role.FUS;
        delete account[0].Role.Accounts;
        return account[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let accounts = [];
    await Promise.all(ids.map(async (id) => {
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
            account[0].Organization = await (0, index_1.srvcOrganizationReadById)(account[0].Organization.id);
            delete account[0].Organization.Accounts;
            delete account[0].Organization.Projects;
            delete account[0].Organization.Vendors;
            delete account[0].Organization.Roles;
            delete account[0].Organization.ProjectTypes;
            account[0].Role = await (0, index_1.srvcApplicationRoleContextReadById)(account[0].Role.id);
            delete account[0].Role.PSM;
            delete account[0].Role.LHT;
            delete account[0].Role.HLO;
            delete account[0].Role.FUS;
            delete account[0].Role.Accounts;
            accounts.push(account[0]);
        }
    }));
    return accounts;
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
    if (postgresTx) {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY2NvdW50LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hY2NvdW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUVBLG1DQUE0UDtBQUM1UCxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBOEJyQyxvQ0FBb0M7QUFDcEMsdUJBQXVCO0FBQ3ZCLHVCQUF1QjtBQUN2QixlQUFlO0FBQ2YsY0FBYztBQUVkLElBQUksT0FBTyxHQUFHO0lBQ2IsYUFBYSxFQUFFLElBQUk7SUFDbkIsWUFBWSxFQUFFLElBQUk7SUFDbEIsSUFBSSxFQUFFLElBQUk7SUFDVixJQUFJLEVBQUUsSUFBSSxFQUFFLE1BQU07Q0FDbEIsQ0FBQztBQUVGLFNBQWdCLHdCQUF3QixDQUFDLFFBQStCO0lBQ3ZFLElBQUcsUUFBUSxFQUFFO1FBQ1osUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXNCLEVBQUUsRUFBRTtZQUN2QyxJQUFHLENBQUMsRUFBRSxFQUFFLEVBQUU7Z0JBQ1QsaUJBQVEsQ0FBQyxPQUFPLENBQUMsVUFBVSxDQUFDO29CQUMzQixLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLE9BQU8sRUFBRSxFQUFFO29CQUNqQixJQUFJLE9BQU87d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3ZFLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQzthQUNIO1FBQ0YsQ0FBQyxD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