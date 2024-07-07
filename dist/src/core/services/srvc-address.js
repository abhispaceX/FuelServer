"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAddressUpdateMany = exports.srvcAddressUpdate = exports.srvcAddressReadMany = exports.srvcAddressReadFirstorThrow = exports.srvcAddressReadFirst = exports.srvcAddressReadManyById = exports.srvcAddressReadById = exports.srvcAddressRead = exports.srvcAddressDeleteMany = exports.srvcAddressDelete = exports.srvcAddressCreateMany = exports.srvcAddressCreate = exports.srvcAddressCacheByObject = exports.addressInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.addressInclude = {
    select: {
        id: true,
    },
};
// address will have accurate data of
// Locations: true,
// Spaces: ,
// Projects: ,
// Users: true,
let include = {
    Locations: index_1.locationInclude, //{cud}
    Spaces: index_1.spaceInclude, //{cud}
    Projects: index_1.projectInclude, //{cud}
    Users: index_1.userInclude, //{cud}
};
function srvcAddressCacheByObject(addresss) {
    if (addresss) {
        addresss.map((e) => {
            if (e?.id) {
                prisma_1.postgres.address
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((address) => {
                    if (address)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "address_" + address.id, data: address }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "address_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcAddressCacheByObject = srvcAddressCacheByObject;
/**
 * Creates an address and an associated account in a database.
 *
 * @param {postgresPrisma.AddressCreateArgs} query - An object containing address and account data.
 * @returns {Promise<srvcAddressCreateType>} - A Promise that resolves to the created address.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAddressCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let address = await client.address.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "address_" + address.id, data: address }]);
        (0, index_1.srvcUserCacheByObject)(address.Users);
        (0, index_1.srvcLocationCacheByObject)(address.Locations);
        (0, index_1.srvcSpaceCacheByObject)(address.Spaces);
        (0, index_1.srvcProjectCacheByObject)(address.Projects);
    }
    return address;
}
exports.srvcAddressCreate = srvcAddressCreate;
/**
 * Creates an address and an associated account in a database.
 *
 * @param {postgresPrisma.AddressCreateManyArgs} query - An object containing address and account data.
 * @returns {Promise<srvcAddressCreateManyType>} - A Promise that resolves to the created address.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcAddressCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.address.createMany(query);
    let where = query.data;
    let addresss = await client.address.findMany({
        where: where,
        include: include,
    });
    for (let address of addresss) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "address_" + address.id, data: address }]);
            (0, index_1.srvcUserCacheByObject)(address.Users);
            (0, index_1.srvcLocationCacheByObject)(address.Locations);
            (0, index_1.srvcSpaceCacheByObject)(address.Spaces);
            (0, index_1.srvcProjectCacheByObject)(address.Projects);
        }
    }
    return addresss;
}
exports.srvcAddressCreateMany = srvcAddressCreateMany;
/**
 * Deletes an address, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AddressDeleteArgs} query - An object containing information related to the address to be deleted.
 * @returns {Promise<srvcAddressDeleteType>} - A Promise that resolves to the deleted address if successful.
 * @throws {Error} - If the address or associated entities are not found or the operation is not valid.
 */
async function srvcAddressDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let address = await client.address.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "address_" + address.id }]);
        (0, index_1.srvcUserCacheByObject)(address.Users);
        (0, index_1.srvcLocationCacheByObject)(address.Locations);
        (0, index_1.srvcSpaceCacheByObject)(address.Spaces);
        (0, index_1.srvcProjectCacheByObject)(address.Projects);
    }
    return address;
}
exports.srvcAddressDelete = srvcAddressDelete;
/**
 * Deletes an address, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.AddressDeleteManyArgs} query - An object containing information related to the address to be deleted.
 * @returns {Promise<srvcAddressDeleteManyType>} - A Promise that resolves to the deleted address if successful.
 * @throws {Error} - If the address or associated entities are not found or the operation is not valid.
 */
async function srvcAddressDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let addresss = await client.address.findMany({
        where: query.where,
        include: include,
    });
    await client.address.deleteMany(query);
    for (let address of addresss) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "address_" + address.id }]);
            (0, index_1.srvcUserCacheByObject)(address.Users);
            (0, index_1.srvcLocationCacheByObject)(address.Locations);
            (0, index_1.srvcSpaceCacheByObject)(address.Spaces);
            (0, index_1.srvcProjectCacheByObject)(address.Projects);
        }
    }
    return addresss;
}
exports.srvcAddressDeleteMany = srvcAddressDeleteMany;
/**
 * Finds and retrieves an address from a database based on specified criteria.
 *
 * @param {postgresPrisma.AddressFindUniqueArgs} query - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAddressRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.address.findUnique(query);
}
exports.srvcAddressRead = srvcAddressRead;
/**
 * Finds and retrieves an address from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadByIdType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAddressReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let address = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "address_" + id }]);
        if (!address[0]) {
            address = await client.address.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (address) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "address_" + id, data: address }]);
            }
            return address;
        }
        else {
            return address[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcAddressReadById = srvcAddressReadById;
/**
 * Finds and retrieves addresss from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadManyByIdType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAddressReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let addresss = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let address = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "address_" + id }]);
                if (!address[0]) {
                    address = await client.address.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (address) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "address_" + id, data: address }]);
                    }
                    addresss.push(address);
                }
                else {
                    addresss.push(address[0]);
                }
            }
            else {
                addresss.push(null);
            }
        }));
        return addresss;
    }
    else {
        return [null];
    }
}
exports.srvcAddressReadManyById = srvcAddressReadManyById;
/**
 * Finds and retrieves first address from a database based on specified criteria.
 *
 * @param {postgresPrisma.AddressFindFirstArgs} query - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadFirstType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAddressReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.address.findFirst(query);
}
exports.srvcAddressReadFirst = srvcAddressReadFirst;
/**
 * Finds and retrieves first address from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.AddressFindFirstOrThrowArgs} query - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadFirstorThrowType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAddressReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.address.findFirstOrThrow(query);
}
exports.srvcAddressReadFirstorThrow = srvcAddressReadFirstorThrow;
/**
 * Finds and retrieves addresss from a database based on specified criteria.
 *
 * @param {postgresPrisma.AddressFindManyArgs} query - An object containing search criteria and options for address retrieval.
 * @returns {Promise<srvcAddressReadManyType>} - A Promise that resolves to an array of addresss that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcAddressReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.address.findMany(query);
}
exports.srvcAddressReadMany = srvcAddressReadMany;
/**
 * Updates a address in a database based on the provided data.
 *
 * @param {postgresPrisma.AddressUpdateArgs} query - An object containing information for updating the address.
 * @returns {Promise<srvcAddressUpdateType>} - A Promise that resolves to the updated address if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAddressUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let address = await client.address.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "address_" + address.id, data: address }]);
        (0, index_1.srvcUserCacheByObject)(address.Users);
        (0, index_1.srvcLocationCacheByObject)(address.Locations);
        (0, index_1.srvcSpaceCacheByObject)(address.Spaces);
        (0, index_1.srvcProjectCacheByObject)(address.Projects);
    }
    return address;
}
exports.srvcAddressUpdate = srvcAddressUpdate;
/**
 * Updates addresss in a database based on the provided data.
 *
 * @param {postgresPrisma.AddressUpdateManyArgs} query - An object containing information for updating the address.
 * @returns {Promise<srvcAddressUpdateManyType>} - A Promise that resolves to the updated address if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcAddressUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.address.updateMany(query);
    let addresss = await client.address.findMany({
        where: query.where,
        include: include,
    });
    for (let address of addresss) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "address_" + address.id, data: address }]);
            (0, index_1.srvcUserCacheByObject)(address.Users);
            (0, index_1.srvcLocationCacheByObject)(address.Locations);
            (0, index_1.srvcSpaceCacheByObject)(address.Spaces);
            (0, index_1.srvcProjectCacheByObject)(address.Projects);
        }
    }
    return addresss;
}
exports.srvcAddressUpdateMany = srvcAddressUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hZGRyZXNzLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvcmUvc2VydmljZXMvc3J2Yy1hZGRyZXNzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQWNpQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBT3hCLFFBQUEsY0FBYyxHQUFHO0lBQzdCLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO0tBQ1I7Q0FDRCxDQUFDO0FBcUNGLHFDQUFxQztBQUNyQyxtQkFBbUI7QUFDbkIsWUFBWTtBQUNaLGNBQWM7QUFDZCxlQUFlO0FBRWYsSUFBSSxPQUFPLEdBQUc7SUFDYixTQUFTLEVBQUUsdUJBQWUsRUFBRSxPQUFPO0lBQ25DLE1BQU0sRUFBRSxvQkFBWSxFQUFFLE9BQU87SUFDN0IsUUFBUSxFQUFFLHNCQUFjLEVBQUUsT0FBTztJQUNqQyxLQUFLLEVBQUUsbUJBQVcsRUFBRSxPQUFPO0NBQzNCLENBQUM7QUFFRixTQUFnQix3QkFBd0IsQ0FBQyxRQUFlO0lBQ3ZELElBQUksUUFBUSxFQUFFLENBQUM7UUFDZCxRQUFRLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDdkIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxPQUFPO3FCQUNkLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLE9BQU8sRUFBRSxFQUFFO29CQUNqQixJQUFJLE9BQU87d0JBQUUsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUNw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