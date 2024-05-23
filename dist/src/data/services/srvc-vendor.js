"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcVendorUpdateMany = exports.srvcVendorUpdate = exports.srvcVendorReadMany = exports.srvcVendorReadFirstorThrow = exports.srvcVendorReadFirst = exports.srvcVendorReadManyById = exports.srvcVendorReadById = exports.srvcVendorRead = exports.srvcVendorDeleteMany = exports.srvcVendorDelete = exports.srvcVendorCreateMany = exports.srvcVendorCreate = exports.srvcVendorCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Organization: {
        select: {
            id: true,
            name: true,
        },
    },
    VendorAuthToken: {
        select: {
            id: true,
            vendorId: true,
        },
    },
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendor_" + vendor.id, data: vendor }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "vendor_" + e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendor_" + vendor.id, data: vendor }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendor_" + vendor.id, data: vendor }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "vendor_" + vendor.id }]);
        (0, index_1.srvcOrganizationCacheByObject)([vendor.Organization]);
        (0, index_1.srvcVendorAuthTokenCacheByObject)([vendor.VendorAuthToken]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "vendor_" + vendor.id }]);
            (0, index_1.srvcOrganizationCacheByObject)([vendor.Organization]);
            (0, index_1.srvcVendorAuthTokenCacheByObject)([vendor.VendorAuthToken]);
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
        let vendor = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "vendor_" + id }]);
        if (!vendor[0]) {
            vendor = await client.vendor.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (vendor) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendor_" + id, data: vendor }]);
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
                let vendor = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "vendor_" + id }]);
                if (!vendor[0]) {
                    vendor = await client.vendor.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (vendor) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendor_" + id, data: vendor }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendor_" + vendor.id, data: vendor }]);
        (0, index_1.srvcOrganizationCacheByObject)([vendor.Organization]);
        (0, index_1.srvcVendorAuthTokenCacheByObject)([vendor.VendorAuthToken]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "vendor_" + vendor.id, data: vendor }]);
            (0, index_1.srvcOrganizationCacheByObject)([vendor.Organization]);
            (0, index_1.srvcVendorAuthTokenCacheByObject)([vendor.VendorAuthToken]);
        });
    }
    return vendors;
}
exports.srvcVendorUpdateMany = srvcVendorUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy12ZW5kb3IuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXZlbmRvci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFFQSxtQ0FBOEw7QUFDOUwsa0RBQXNEO0FBQ3RELHNDQUFxQztBQXFCckMsSUFBSSxPQUFPLEdBQUc7SUFDYixZQUFZLEVBQUU7UUFDYixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1NBQ1Y7S0FDRDtJQUNELGVBQWUsRUFBRTtRQUNoQixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLFFBQVEsRUFBRSxJQUFJO1NBQ2Q7S0FDRDtDQUNELENBQUM7QUFFRixTQUFnQix1QkFBdUIsQ0FBQyxPQUFjO0lBQ3JELElBQUksT0FBTyxFQUFFLENBQUM7UUFDYixPQUFPLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDdEIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxNQUFNO3FCQUNiLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLE1BQU0sRUFBRSxFQUFFO29CQUNoQixJQUFJLE1BQU07d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFNBQVMsR0FBRyxNQUFNLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNoRixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsU0FBUyxHQUFHLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JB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