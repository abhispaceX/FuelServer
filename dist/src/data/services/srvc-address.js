"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAddressUpdateMany = exports.srvcAddressUpdate = exports.srvcAddressReadMany = exports.srvcAddressReadFirstorThrow = exports.srvcAddressReadFirst = exports.srvcAddressReadManyById = exports.srvcAddressReadById = exports.srvcAddressRead = exports.srvcAddressDeleteMany = exports.srvcAddressDelete = exports.srvcAddressCreateMany = exports.srvcAddressCreate = exports.srvcAddressCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// address will have accurate data of
// Locations: true,
// OperatingUnits: ,
// Projects: ,
// Users: true,
let include = {
    Locations: true, //{cud}
    OperatingUnits: true, //{cud}
    Projects: true, //{cud}
    Users: true, //{cud}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: address.id, data: address }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: address.id, data: address }]);
        (0, index_1.srvcUserCacheByObject)(address.Users);
        (0, index_1.srvcLocationCacheByObject)(address.Locations);
        (0, index_1.srvcOperatingUnitCacheByObject)(address.OperatingUnits);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: address.id, data: address }]);
            (0, index_1.srvcUserCacheByObject)(address.Users);
            (0, index_1.srvcLocationCacheByObject)(address.Locations);
            (0, index_1.srvcOperatingUnitCacheByObject)(address.OperatingUnits);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: address.id }]);
        (0, index_1.srvcUserCacheByObject)(address.Users);
        (0, index_1.srvcLocationCacheByObject)(address.Locations);
        (0, index_1.srvcOperatingUnitCacheByObject)(address.OperatingUnits);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: address.id }]);
            (0, index_1.srvcUserCacheByObject)(address.Users);
            (0, index_1.srvcLocationCacheByObject)(address.Locations);
            (0, index_1.srvcOperatingUnitCacheByObject)(address.OperatingUnits);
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
        let address = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!address[0]) {
            address = await client.address.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (address) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: address }]);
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
                let address = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!address[0]) {
                    address = await client.address.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (address) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: address }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: address.id, data: address }]);
        (0, index_1.srvcUserCacheByObject)(address.Users);
        (0, index_1.srvcLocationCacheByObject)(address.Locations);
        (0, index_1.srvcOperatingUnitCacheByObject)(address.OperatingUnits);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: address.id, data: address }]);
            (0, index_1.srvcUserCacheByObject)(address.Users);
            (0, index_1.srvcLocationCacheByObject)(address.Locations);
            (0, index_1.srvcOperatingUnitCacheByObject)(address.OperatingUnits);
            (0, index_1.srvcProjectCacheByObject)(address.Projects);
        }
    }
    return addresss;
}
exports.srvcAddressUpdateMany = srvcAddressUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hZGRyZXNzLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hZGRyZXNzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQU1pQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBOEJyQyxxQ0FBcUM7QUFDckMsbUJBQW1CO0FBQ25CLG9CQUFvQjtBQUNwQixjQUFjO0FBQ2QsZUFBZTtBQUVmLElBQUksT0FBTyxHQUFHO0lBQ2IsU0FBUyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ3hCLGNBQWMsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUM3QixRQUFRLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDdkIsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ3BCLENBQUM7QUFFRixTQUFnQix3QkFBd0IsQ0FBQyxRQUErQjtJQUN2RSxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQ2QsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXNCLEVBQUUsRUFBRTtZQUN2QyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLE9BQU87cUJBQ2QsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7b0JBQ2pCLElBQUksT0FBTzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDdkUsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENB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