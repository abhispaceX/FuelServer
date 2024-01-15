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
        include: include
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
        include: include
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
        include: include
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
        include: include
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let address = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
    if (!address[0]) {
        address = await client.address.findUnique({
            where: {
                id: id,
            },
            include: include
        });
        if (address) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: address }]);
        }
        return address;
    }
    return address[0];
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
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let addresss = [];
    await Promise.all(ids.map(async (id) => {
        let address = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!address[0]) {
            address = await client.address.findUnique({
                where: {
                    id: id,
                },
                include: include
            });
            if (address) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: address }]);
            }
            addresss.push(address);
        }
        else {
            addresss.push(address[0]);
        }
    }));
    return addresss;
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
        include: include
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
        include: include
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hZGRyZXNzLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hZGRyZXNzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUFnSztBQUNoSyxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBdUJyQyxxQ0FBcUM7QUFDckMsbUJBQW1CO0FBQ25CLG9CQUFvQjtBQUNwQixjQUFjO0FBQ2QsZUFBZTtBQUVmLElBQUksT0FBTyxHQUFHO0lBQ2IsU0FBUyxFQUFFLElBQUksRUFBRSxPQUFPO0lBQ3hCLGNBQWMsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUM3QixRQUFRLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDdkIsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ3BCLENBQUE7QUFFRCxTQUFnQix3QkFBd0IsQ0FBQyxRQUErQjtJQUN2RSxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQ2QsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQXNCLEVBQUUsRUFBRTtZQUN2QyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLE9BQU87cUJBQ2QsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7b0JBQ2pCLElBQUksT0FBTzt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDdkUsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ2pELENBQUMsQ0FBQyxDQUFDO1lBQ0wsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUFDO0lBQ0osQ0FBQztBQUNGLENBQUM7QUFsQkQsNERBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUFFLEtBQXVDLEVBQUUsVUFBc0M7SUFDdkgsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQztRQUN6QyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBRyxDQUFDLFVBQVUsRUFBRSxDQUFDO1FBQ2hCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7UUFDNUQsSUFBQSw2QkFBcUIsRUFBQyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUE7UUFDcEMsSUFBQSxpQ0FBeUIsRUFBQyxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUE7UUFDNUMsSUFBQSxzQ0FBOEIsRUFBQyxPQUFPLENBQUMsY0FBYyxDQUFDLENBQUE7UUFDdEQsSUFBQSxnQ0FBd0IsRUFBQyxPQUFPLENBQUMsUUFBUSxDQUFDLENBQUE7SUFDM0MsQ0FBQztJQUNELE9BQU8sT0FBTyxDQUFBO0FBQ2YsQ0FBQztBQWRELDhDQWNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFFLEtBQTJDLEVBQUUsVUFBc0M7SUFDL0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN2QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFBO0lBQzNCLElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUM7UUFDNUMsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFJLElBQUksT0FBTyxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQzdCLElBQUcsQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNoQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO1lBQzVELElBQUEsNkJBQXFCLEVBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFBO1lBQ3BDLElBQUEsaUNBQXlCLEVBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxDQUFBO1lBQzVDLElBQUEsc0NBQThCLEVBQUMsT0FBTyxDQUFDLGNBQWMsQ0FBQyxDQUFBO1lBQ3RELElBQUEsZ0NBQXdCLEVBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxDQUFBO1FBQzNDLENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxRQUFRLENBQUE7QUFDaEIsQ0FBQztBQWxCRCxzREFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUUsS0FBdUMsRUFBRSxVQUFzQztJQUN2SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFHLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDaEIsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUMsQ0FBQyxDQUFDLENBQUE7UUFDOUMsSUFBQSw2QkFBcUIsRUFBQyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUE7UUFDcEMsSUFBQSxpQ0FBeUIsRUFBQyxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUE7UUFDNUMsSUFBQSxzQ0FBOEIsRUFBQyxPQUFPLENBQUMsY0FBYyxDQUFDLENBQUE7UUFDdEQsSUFBQSxnQ0FBd0IsRUFBQyxPQUFPLENBQUMsUUFBUSxDQUFDLENBQUE7SUFDM0MsQ0FBQztJQUNELE9BQU8sT0FBTyxDQUFBO0FBQ2YsQ0FBQztBQWRELDhDQWNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFFLEtBQTJDLEVBQUUsVUFBc0M7SUFDL0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQztRQUM1QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN2QyxLQUFJLElBQUksT0FBTyxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQzdCLElBQUcsQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNoQixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBQyxDQUFDLENBQUMsQ0FBQTtZQUM5QyxJQUFBLDZCQUFxQixFQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQTtZQUNwQyxJQUFBLGlDQUF5QixFQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsQ0FBQTtZQUM1QyxJQUFBLHNDQUE4QixFQUFDLE9BQU8sQ0FBQyxjQUFjLENBQUMsQ0FBQTtZQUN0RCxJQUFBLGdDQUF3QixFQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUMsQ0FBQTtRQUMzQyxDQUFDO0lBQ0YsQ0FBQztJQUNELE9BQU8sUUFBUSxDQUFBO0FBQ2hCLENBQUM7QUFqQkQsc0RBaUJDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGVBQWUsQ0FBRSxLQUEyQyxFQUFFLFVBQXNDO0lBQ3pILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUMvQyxDQUFDO0FBSEQsMENBR0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQUUsRUFBVSxFQUFFLFVBQXNDO0lBQzVGLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELElBQUksT0FBTyxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLEVBQUUsRUFBQyxDQUFDLENBQUMsQ0FBQTtJQUM3RCxJQUFHLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFDLENBQUM7UUFDZixPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQztZQUN6QyxLQUFLLEVBQUU7Z0JBQ04sRUFBRSxFQUFFLEVBQUU7YUFDTjtZQUNELE9BQU8sRUFBRSxPQUFPO1NBQ2hCLENBQUMsQ0FBQztRQUNILElBQUcsT0FBTyxFQUFDLENBQUM7WUFDWCxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7UUFDckQsQ0FBQztRQUNELE9BQU8sT0FBTyxDQUFBO0lBQ2YsQ0FBQztJQUNELE9BQU8sT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFBO0FBQ2xCLENBQUM7QUFoQkQsa0RBZ0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHVCQUF1QixDQUFFLEdBQWEsRUFBRSxVQUFzQztJQUNuRyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLFFBQVEsR0FBUSxFQUFFLENBQUE7SUFDdEIsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxFQUFFO1FBQ3RDLElBQUksT0FBTyxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLEVBQUUsRUFBQyxDQUFDLENBQUMsQ0FBQTtRQUM3RCxJQUFHLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFDLENBQUM7WUFDZixPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQztnQkFDekMsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxFQUFFO2lCQUNOO2dCQUNELE9BQU8sRUFBRSxPQUFPO2FBQ2hCLENBQUMsQ0FBQztZQUNILElBQUcsT0FBTyxFQUFDLENBQUM7Z0JBQ1gsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUMsR0FBRyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO1lBQ3JELENBQUM7WUFDRCxRQUFRLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFBO1FBQ3ZCLENBQUM7YUFDSSxDQUFDO1lBQ0wsUUFBUSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQTtRQUMxQixDQUFDO0lBQ0YsQ0FBQyxDQUFDLENBQUMsQ0FBQztJQUNKLE9BQU8sUUFBUSxDQUFBO0FBQ2hCLENBQUM7QUF0QkQsMERBc0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLG9CQUFvQixDQUFFLEtBQTBDLEVBQUUsVUFBc0M7SUFDN0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzlDLENBQUM7QUFIRCxvREFHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSwyQkFBMkIsQ0FBRSxLQUFpRCxFQUFFLFVBQXNDO0lBQzNJLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLGdCQUFnQixDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ3JELENBQUM7QUFIRCxrRUFHQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FBRSxLQUF5QyxFQUFFLFVBQXNDO0lBQzNILElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUM3QyxDQUFDO0FBSEQsa0RBR0M7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsaUJBQWlCLENBQUUsS0FBdUMsRUFBRSxVQUFzQztJQUN2SCxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBRyxDQUFDLFVBQVUsRUFBRSxDQUFDO1FBQ2hCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFDLEdBQUcsRUFBRSxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUMsQ0FBQyxDQUFDLENBQUE7UUFDNUQsSUFBQSw2QkFBcUIsRUFBQyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUE7UUFDcEMsSUFBQSxpQ0FBeUIsRUFBQyxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUE7UUFDNUMsSUFBQSxzQ0FBOEIsRUFBQyxPQUFPLENBQUMsY0FBYyxDQUFDLENBQUE7UUFDdEQsSUFBQSxnQ0FBd0IsRUFBQyxPQUFPLENBQUMsUUFBUSxDQUFDLENBQUE7SUFDM0MsQ0FBQztJQUNELE9BQU8sT0FBTyxDQUFBO0FBQ2YsQ0FBQztBQWZELDhDQWVDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHFCQUFxQixDQUFFLEtBQTJDLEVBQUUsVUFBc0M7SUFDL0gsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN2QyxJQUFJLFFBQVEsR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDO1FBQzVDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFJLElBQUksT0FBTyxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQzdCLElBQUcsQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNoQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBQyxHQUFHLEVBQUUsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFDLENBQUMsQ0FBQyxDQUFBO1lBQzVELElBQUEsNkJBQXFCLEVBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFBO1lBQ3BDLElBQUEsaUNBQXlCLEVBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxDQUFBO1lBQzVDLElBQUEsc0NBQThCLEVBQUMsT0FBTyxDQUFDLGNBQWMsQ0FBQyxDQUFBO1lBQ3RELElBQUEsZ0NBQXdCLEVBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxDQUFBO1FBQzNDLENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxRQUFRLENBQUE7QUFDaEIsQ0FBQztBQWpCRCxzREFpQkMifQ==