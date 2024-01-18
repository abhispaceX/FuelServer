"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcVendorUpdateMany = exports.srvcVendorUpdate = exports.srvcVendorReadMany = exports.srvcVendorReadFirstorThrow = exports.srvcVendorReadFirst = exports.srvcVendorReadManyById = exports.srvcVendorReadById = exports.srvcVendorRead = exports.srvcVendorDeleteMany = exports.srvcVendorDelete = exports.srvcVendorCreateMany = exports.srvcVendorCreate = exports.srvcVendorCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
const srvc_vendorAuthToken_1 = require("./srvc-vendorAuthToken");
let include = {
    Organization: true,
    VendorAuthToken: true,
};
function srvcVendorCacheByObject(vendors) {
    if (vendors) {
        vendors.map((e) => {
            if (e?.id) {
                prisma_1.postgres.vendor
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((vendor) => {
                    if (vendor)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: vendor.id, data: vendor }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
                });
            }
        });
    }
}
exports.srvcVendorCacheByObject = srvcVendorCacheByObject;
/**
 * Creates an vendor and an associated account in a database.
 *
 * @param {postgresPrisma.VendorCreateArgs} query - An object containing vendor and account data.
 * @returns {Promise<srvcVendorCreateType>} - A Promise that resolves to the created vendor.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcVendorCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let vendor = await client.vendor.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: vendor.id, data: vendor }]);
        (0, index_1.srvcOrganizationCacheByObject)([vendor.Organization]);
    }
    return vendor;
}
exports.srvcVendorCreate = srvcVendorCreate;
/**
 * Creates an vendor and an associated account in a database.
 *
 * @param {postgresPrisma.VendorCreateManyArgs} query - An object containing vendor and account data.
 * @returns {Promise<srvcVendorCreateManyType>} - A Promise that resolves to the created vendor.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcVendorCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.vendor.createMany(query);
    let where = query.data;
    let vendors = await client.vendor.findMany({
        where: where,
        include: include,
    });
    if (!postgresTx) {
        vendors.map((vendor) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: vendor.id, data: vendor }]);
            (0, index_1.srvcOrganizationCacheByObject)([vendor.Organization]);
        });
    }
    return vendors;
}
exports.srvcVendorCreateMany = srvcVendorCreateMany;
/**
 * Deletes an vendor, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.VendorDeleteArgs} query - An object containing information related to the vendor to be deleted.
 * @returns {Promise<srvcVendorDeleteType>} - A Promise that resolves to the deleted vendor if successful.
 * @throws {Error} - If the vendor or associated entities are not found or the operation is not valid.
 */
async function srvcVendorDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let vendor = await client.vendor.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: vendor.id }]);
        (0, index_1.srvcOrganizationCacheByObject)([vendor.Organization]);
        (0, srvc_vendorAuthToken_1.srvcVendorAuthTokenCacheByObject)([vendor.VendorAuthToken]);
    }
    return vendor;
}
exports.srvcVendorDelete = srvcVendorDelete;
/**
 * Deletes an vendor, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.VendorDeleteManyArgs} query - An object containing information related to the vendor to be deleted.
 * @returns {Promise<srvcVendorDeleteManyType>} - A Promise that resolves to the deleted vendor if successful.
 * @throws {Error} - If the vendor or associated entities are not found or the operation is not valid.
 */
async function srvcVendorDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let vendors = await client.vendor.findMany({
        where: query.where,
        include: include,
    });
    await client.vendor.deleteMany(query);
    if (!postgresTx) {
        vendors.map((vendor) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: vendor.id }]);
            (0, index_1.srvcOrganizationCacheByObject)([vendor.Organization]);
            (0, srvc_vendorAuthToken_1.srvcVendorAuthTokenCacheByObject)([vendor.VendorAuthToken]);
        });
    }
    return vendors;
}
exports.srvcVendorDeleteMany = srvcVendorDeleteMany;
/**
 * Finds and retrieves an vendor from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorFindUniqueArgs} query - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.vendor.findUnique(query);
}
exports.srvcVendorRead = srvcVendorRead;
/**
 * Finds and retrieves an vendor from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadByIdType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let vendor = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!vendor[0]) {
            vendor = await client.vendor.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (vendor) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: vendor }]);
            }
            return vendor;
        }
        else {
            if (vendor[0]?.Organization?.id) {
                vendor[0].Organization = await (0, index_1.srvcOrganizationReadById)(vendor[0]?.Organization?.id);
                delete vendor[0].Organization.Accounts;
                delete vendor[0].Organization.Projects;
                delete vendor[0].Organization.Vendors;
                delete vendor[0].Organization.Roles;
                delete vendor[0].Organization.ProjectTypes;
            }
            return vendor[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcVendorReadById = srvcVendorReadById;
/**
 * Finds and retrieves vendors from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadManyByIdType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let vendors = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let vendor = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!vendor[0]) {
                    vendor = await client.vendor.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (vendor) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: vendor }]);
                    }
                    vendors.push(vendor);
                }
                else {
                    if (vendor[0]?.Organization?.id) {
                        vendor[0].Organization = await (0, index_1.srvcOrganizationReadById)(vendor[0]?.Organization?.id);
                        delete vendor[0].Organization.Accounts;
                        delete vendor[0].Organization.Projects;
                        delete vendor[0].Organization.Vendors;
                        delete vendor[0].Organization.Roles;
                        delete vendor[0].Organization.ProjectTypes;
                    }
                    vendors.push(vendor[0]);
                }
            }
            else {
                vendors.push(null);
            }
        }));
        return vendors;
    }
    else {
        return [null];
    }
}
exports.srvcVendorReadManyById = srvcVendorReadManyById;
/**
 * Finds and retrieves first vendor from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorFindFirstArgs} query - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadFirstType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.vendor.findFirst(query);
}
exports.srvcVendorReadFirst = srvcVendorReadFirst;
/**
 * Finds and retrieves first vendor from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.VendorFindFirstOrThrowArgs} query - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadFirstorThrowType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.vendor.findFirstOrThrow(query);
}
exports.srvcVendorReadFirstorThrow = srvcVendorReadFirstorThrow;
/**
 * Finds and retrieves vendors from a database based on specified criteria.
 *
 * @param {postgresPrisma.VendorFindManyArgs} query - An object containing search criteria and options for vendor retrieval.
 * @returns {Promise<srvcVendorReadManyType>} - A Promise that resolves to an array of vendors that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcVendorReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.vendor.findMany(query);
}
exports.srvcVendorReadMany = srvcVendorReadMany;
/**
 * Updates a vendor in a database based on the provided data.
 *
 * @param {postgresPrisma.VendorUpdateArgs} query - An object containing information for updating the vendor.
 * @returns {Promise<srvcVendorUpdateType>} - A Promise that resolves to the updated vendor if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcVendorUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let vendor = await client.vendor.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: vendor.id, data: vendor }]);
        (0, index_1.srvcOrganizationCacheByObject)([vendor.Organization]);
        (0, srvc_vendorAuthToken_1.srvcVendorAuthTokenCacheByObject)([vendor.VendorAuthToken]);
    }
    return vendor;
}
exports.srvcVendorUpdate = srvcVendorUpdate;
/**
 * Updates vendors in a database based on the provided data.
 *
 * @param {postgresPrisma.VendorUpdateManyArgs} query - An object containing information for updating the vendor.
 * @returns {Promise<srvcVendorUpdateManyType>} - A Promise that resolves to the updated vendor if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcVendorUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.vendor.updateMany(query);
    let vendors = await client.vendor.findMany({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        vendors.map((vendor) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: vendor.id, data: vendor }]);
            (0, index_1.srvcOrganizationCacheByObject)([vendor.Organization]);
            (0, srvc_vendorAuthToken_1.srvcVendorAuthTokenCacheByObject)([vendor.VendorAuthToken]);
        });
    }
    return vendors;
}
exports.srvcVendorUpdateMany = srvcVendorUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy12ZW5kb3IuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXZlbmRvci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFFQSxtQ0FBNkc7QUFDN0csa0RBQXNEO0FBQ3RELHNDQUFxQztBQUNyQyxpRUFBMEU7QUFlMUUsSUFBSSxPQUFPLEdBQUc7SUFDYixZQUFZLEVBQUUsSUFBSTtJQUNsQixlQUFlLEVBQUUsSUFBSTtDQUNyQixDQUFDO0FBRUYsU0FBZ0IsdUJBQXVCLENBQUMsT0FBNkI7SUFDcEUsSUFBSSxPQUFPLEVBQUUsQ0FBQztRQUNiLE9BQU8sQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFxQixFQUFFLEVBQUU7WUFDckMsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxNQUFNO3FCQUNiLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLE1BQU0sRUFBRSxFQUFFO29CQUNoQixJQUFJLE1BQU07d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLE1BQU0sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3BFLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNqRCxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFDO0FBbEJELDBEQWtCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxnQkFBZ0IsQ0FDckMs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