"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcAddressUpdateMany = exports.srvcAddressUpdate = exports.srvcAddressReadMany = exports.srvcAddressReadFirstorThrow = exports.srvcAddressReadFirst = exports.srvcAddressReadManyById = exports.srvcAddressReadById = exports.srvcAddressRead = exports.srvcAddressDeleteMany = exports.srvcAddressDelete = exports.srvcAddressCreateMany = exports.srvcAddressCreate = exports.srvcAddressCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// address will have accurate data of
// Locations: true,
// Spaces: ,
// Projects: ,
// Users: true,
let include = {
    Locations: {
        select: {
            id: true,
        },
    }, //{cud}
    Spaces: {
        select: {
            id: true,
            name: true,
            projectId: true,
        },
    }, //{cud}
    Projects: {
        select: {
            id: true,
            name: true,
            pricingPolicyId: true,
            organizationId: true,
        },
    }, //{cud}
    Users: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
        },
    }, //{cud}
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hZGRyZXNzLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1hZGRyZXNzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQVVpQjtBQUNqQixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBMENyQyxxQ0FBcUM7QUFDckMsbUJBQW1CO0FBQ25CLFlBQVk7QUFDWixjQUFjO0FBQ2QsZUFBZTtBQUVmLElBQUksT0FBTyxHQUFHO0lBQ2IsU0FBUyxFQUFFO1FBQ1YsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7U0FDUjtLQUNELEVBQUUsT0FBTztJQUNWLE1BQU0sRUFBRTtRQUNQLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0QsRUFBRSxPQUFPO0lBQ1YsUUFBUSxFQUFFO1FBQ1QsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixJQUFJLEVBQUUsSUFBSTtZQUNWLGVBQWUsRUFBRSxJQUFJO1lBQ3JCLGNBQWMsRUFBRSxJQUFJO1NBQ3BCO0tBQ0QsRUFBRSxPQUFPO0lBQ1YsS0FBSyxFQUFFO1FBQ04sTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixTQUFTLEVBQUUsSUFBSTtZQUNmLFFBQVEsRUFBRSxJQUFJO1NBQ2Q7S0FDRCxFQUFFLE9BQU87Q0FDVixDQUFDO0FBRUYsU0FBZ0Isd0JBQXdCLENBQUMsUUFBZTtJQUN2RCxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQ2QsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ3ZCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsT0FBTztxQkFDZCxVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxPQUFPLEVBQUUsRUFBRTtvQkFDakIsSUFBSSxPQUFPO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxVQUFVLEdBQUcsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDOzt3QkFDcEYsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUM5RCxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFDLENBQUMsQ0FBQztJQUNKLENBQUM7QUFDRixDQUFDO0FBbEJELDREQWtCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FDdEMsS0FBdUMsRUFDdkMsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQztRQUN6QyxJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDO1FBQ2pCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxVQUFVLEdBQUcsT0FBTyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQzVFLElBQUEsNkJBQXFCLEVBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQ3JDLElBQUEsaUNBQXlCLEVBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxDQUFDO1FBQzdDLElBQUEsOEJBQXNCLEVBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQ3ZDLElBQUEsZ0NBQXdCLEVBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQzVDLENBQUM7SUFDRCxPQUFPLE9BQU8sQ0FBQztBQUNoQixDQUFDO0FBakJELDhDQWlCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FDMUMsS0FBMkMsRUFDM0MsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN2QyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFDO0lBQzVCLElBQUksUUFBUSxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUM7UUFDNUMsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFLLElBQUksT0FBTyxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQzlCLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNqQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsVUFBVSxHQUFHLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUMsQ0FBQztZQUM1RSxJQUFBLDZCQUFxQixFQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQztZQUNyQyxJQUFBLGlDQUF5QixFQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsQ0FBQztZQUM3QyxJQUFBLDhCQUFzQixFQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsQ0FBQztZQUN2QyxJQUFBLGdDQUF3QixFQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUM1QyxDQUFDO0lBQ0YsQ0FBQztJQUNELE9BQU8sUUFBUSxDQUFDO0FBQ2pCLENBQUM7QUFyQkQsc0RBcUJDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUN0QyxLQUF1QyxFQUN2QyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQ3pDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDakIsSUFBQSwwQkFBZSxFQUFDLFFBQVEsRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxPQUFPLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQzlELElBQUEsNkJBQXFCLEVBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQ3JDLElBQUEsaUNBQXlCLEVBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxDQUFDO1FBQzdDLElBQUEsOEJBQXNCLEVBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQ3ZDLElBQUEsZ0NBQXdCLEVBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQzVDLENBQUM7SUFDRCxPQUFPLE9BQU8sQ0FBQztBQUNoQixDQUFDO0FBakJELDhDQWlCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxxQkFBcUIsQ0FDMUMsS0FBMkMsRUFDM0MsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQztRQUM1QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUN2QyxLQUFLLElBQUksT0FBTyxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQzlCLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNqQixJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsVUFBVSxHQUFHLE9BQU8sQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDOUQsSUFBQSw2QkFBcUIsRUFBQyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUM7WUFDckMsSUFBQSxpQ0FBeUIsRUFBQyxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUM7WUFDN0MsSUFBQSw4QkFBc0IsRUFBQyxPQUFPLENBQUMsTUFBTSxDQUFDLENBQUM7WUFDdkMsSUFBQSxnQ0FBd0IsRUFBQyxPQUFPLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDNUMsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLFFBQVEsQ0FBQztBQUNqQixDQUFDO0FBcEJELHNEQW9CQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxlQUFlLENBQ3BDLEtBQTJDLEVBQzNDLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUMvQyxDQUFDO0FBTkQsMENBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsbUJBQW1CLENBQUMsRUFBVSxFQUFFLFVBQXNDO0lBQzNGLElBQUksRUFBRSxFQUFFLENBQUM7UUFDUixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztRQUNoRCxJQUFJLE9BQU8sR0FBUSxNQUFNLElBQUEsMEJBQWUsRUFBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxVQUFVLEdBQUcsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQzdFLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztZQUNqQixPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQztnQkFDekMsS0FBSyxFQUFFO29CQUNOLEVBQUUsRUFBRSxFQUFFO2lCQUNOO2dCQUNELE9BQU8sRUFBRSxPQUFPO2FBQ2hCLENBQUMsQ0FBQztZQUNILElBQUksT0FBTyxFQUFFLENBQUM7Z0JBQ2IsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUMsQ0FBQztZQUNyRSxDQUFDO1lBQ0QsT0FBTyxPQUFPLENBQUM7UUFDaEIsQ0FBQzthQUFNLENBQUM7WUFDUCxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNuQixDQUFDO0lBQ0YsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLElBQUksQ0FBQztJQUNiLENBQUM7QUFDRixDQUFDO0FBckJELGtEQXFCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSx1QkFBdUIsQ0FBQyxHQUFhLEVBQUUsVUFBc0M7SUFDbEcsSUFBSSxHQUFHLElBQUksR0FBRyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUMzQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztRQUNoRCxJQUFJLFFBQVEsR0FBUSxFQUFFLENBQUM7UUFDdkIsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUNoQixHQUFHLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRTtZQUNwQixJQUFJLEVBQUUsRUFBRSxDQUFDO2dCQUNSLElBQUksT0FBTyxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQzdFLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDakIsT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUM7d0JBQ3pDLEtBQUssRUFBRTs0QkFDTixFQUFFLEVBQUUsRUFBRTt5QkFDTjt3QkFDRCxPQUFPLEVBQUUsT0FBTztxQkFDaEIsQ0FBQyxDQUFDO29CQUNILElBQUksT0FBTyxFQUFFLENBQUM7d0JBQ2IsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUMsQ0FBQztvQkFDckUsQ0FBQztvQkFDRCxRQUFRLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO2dCQUN4QixDQUFDO3FCQUFNLENBQUM7b0JBQ1AsUUFBUSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztnQkFDM0IsQ0FBQztZQUNGLENBQUM7aUJBQU0sQ0FBQztnQkFDUCxRQUFRLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3JCLENBQUM7UUFDRixDQUFDLENBQUMsQ0FDRixDQUFDO1FBQ0YsT0FBTyxRQUFRLENBQUM7SUFDakIsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDZixDQUFDO0FBQ0YsQ0FBQztBQS9CRCwwREErQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsb0JBQW9CLENBQ3pDLEtBQTBDLEVBQzFDLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUM5QyxDQUFDO0FBTkQsb0RBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsMkJBQTJCLENBQ2hELEtBQWlELEVBQ2pELFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLGdCQUFnQixDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQ3JELENBQUM7QUFORCxrRUFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxtQkFBbUIsQ0FDeEMsS0FBeUMsRUFDekMsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzdDLENBQUM7QUFORCxrREFNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxpQkFBaUIsQ0FDdEMsS0FBdUMsRUFDdkMsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQztRQUN6QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1FBQ2hCLE9BQU8sRUFBRSxPQUFPO0tBQ2hCLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztRQUNqQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsVUFBVSxHQUFHLE9BQU8sQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUMsQ0FBQztRQUM1RSxJQUFBLDZCQUFxQixFQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQztRQUNyQyxJQUFBLGlDQUF5QixFQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsQ0FBQztRQUM3QyxJQUFBLDhCQUFzQixFQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsQ0FBQztRQUN2QyxJQUFBLGdDQUF3QixFQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUMsQ0FBQztJQUM1QyxDQUFDO0lBQ0QsT0FBTyxPQUFPLENBQUM7QUFDaEIsQ0FBQztBQWxCRCw4Q0FrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUscUJBQXFCLENBQzFDLEtBQTJDLEVBQzNDLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDdkMsSUFBSSxRQUFRLEdBQUcsTUFBTSxNQUFNLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQztRQUM1QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLE9BQU8sSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUM5QixJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7WUFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLFVBQVUsR0FBRyxPQUFPLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDNUUsSUFBQSw2QkFBcUIsRUFBQyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUM7WUFDckMsSUFBQSxpQ0FBeUIsRUFBQyxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUM7WUFDN0MsSUFBQSw4QkFBc0IsRUFBQyxPQUFPLENBQUMsTUFBTSxDQUFDLENBQUM7WUFDdkMsSUFBQSxnQ0FBd0IsRUFBQyxPQUFPLENBQUMsUUFBUSxDQUFDLENBQUM7UUFDNUMsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLFFBQVEsQ0FBQztBQUNqQixDQUFDO0FBcEJELHNEQW9CQyJ9