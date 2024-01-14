"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcVendorUpdateMany = exports.srvcVendorUpdate = exports.srvcVendorReadMany = exports.srvcVendorReadFirstorThrow = exports.srvcVendorReadFirst = exports.srvcVendorReadManyById = exports.srvcVendorReadById = exports.srvcVendorRead = exports.srvcVendorDeleteMany = exports.srvcVendorDelete = exports.srvcVendorCreateMany = exports.srvcVendorCreate = exports.srvcVendorCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
let include = {
    Organization: true,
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
        vendor[0].Organization = await (0, index_1.srvcOrganizationReadById)(vendor[0].Organization.id);
        delete vendor[0].Organization.Accounts;
        delete vendor[0].Organization.Projects;
        delete vendor[0].Organization.Vendors;
        delete vendor[0].Organization.Roles;
        delete vendor[0].Organization.ProjectTypes;
        return vendor[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let vendors = [];
    await Promise.all(ids.map(async (id) => {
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
            vendor[0].Organization = await (0, index_1.srvcOrganizationReadById)(vendor[0].Organization.id);
            delete vendor[0].Organization.Accounts;
            delete vendor[0].Organization.Projects;
            delete vendor[0].Organization.Vendors;
            delete vendor[0].Organization.Roles;
            delete vendor[0].Organization.ProjectTypes;
            vendors.push(vendor[0]);
        }
    }));
    return vendors;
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
        });
    }
    return vendors;
}
exports.srvcVendorUpdateMany = srvcVendorUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy12ZW5kb3IuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvZGF0YS9zZXJ2aWNlcy9zcnZjLXZlbmRvci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFFQSxtQ0FBNkc7QUFDN0csa0RBQXNEO0FBQ3RELHNDQUFxQztBQWVyQyxJQUFJLE9BQU8sR0FBRztJQUNiLFlBQVksRUFBRSxJQUFJO0NBQ2xCLENBQUM7QUFFRixTQUFnQix1QkFBdUIsQ0FBQyxPQUE2QjtJQUNwRSxJQUFJLE9BQU8sRUFBRTtRQUNaLE9BQU8sQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFxQixFQUFFLEVBQUU7WUFDckMsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFO2dCQUNWLGlCQUFRLENBQUMsTUFBTTtxQkFDYixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxNQUFNLEVBQUUsRUFBRTtvQkFDaEIsSUFBSSxNQUFNO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxNQUFNLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNwRSxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDakQsQ0FBQyxDQUFDLENBQUM7YUFDSjtRQUNGLENBQUMsQ0FBQyxDQUFDO0tBQ0g7QUFDRixDQUFDO0FBbEJELDBEQWtCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxnQkFBZ0IsQ0FDckMsS0FBc0MsRUFDdEMsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMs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