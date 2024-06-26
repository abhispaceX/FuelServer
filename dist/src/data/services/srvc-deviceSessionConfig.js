"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcDeviceSessionConfigUpdateMany = exports.srvcDeviceSessionConfigUpdate = exports.srvcDeviceSessionConfigReadMany = exports.srvcDeviceSessionConfigReadFirstorThrow = exports.srvcDeviceSessionConfigReadFirst = exports.srvcDeviceSessionConfigReadManyById = exports.srvcDeviceSessionConfigReadById = exports.srvcDeviceSessionConfigRead = exports.srvcDeviceSessionConfigDeleteMany = exports.srvcDeviceSessionConfigDelete = exports.srvcDeviceSessionConfigCreateMany = exports.srvcDeviceSessionConfigCreate = exports.srvcDeviceSessionConfigCacheByObject = exports.deviceSessionConfigInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.deviceSessionConfigInclude = {
    select: {
        id: true,
    },
};
let include = {
    DeviceSessions: index_1.deviceSessionInclude,
};
function srvcDeviceSessionConfigCacheByObject(deviceSessionConfigs) {
    if (deviceSessionConfigs) {
        deviceSessionConfigs.map((e) => {
            if (e?.id) {
                prisma_1.mongo.deviceSessionConfig
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                })
                    .then((deviceSessionConfig) => {
                    if (deviceSessionConfig)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSessionConfig_" + deviceSessionConfig.id, data: deviceSessionConfig }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "deviceSessionConfig_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcDeviceSessionConfigCacheByObject = srvcDeviceSessionConfigCacheByObject;
/**
 * Creates an deviceSessionConfig and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceSessionConfigCreateArgs} query - An object containing deviceSessionConfig and account data.
 * @returns {Promise<srvcDeviceSessionConfigCreateType>} - A Promise that resolves to the created deviceSessionConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcDeviceSessionConfigCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let deviceSessionConfig = await client.deviceSessionConfig.create({
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSessionConfig_" + deviceSessionConfig.id, data: deviceSessionConfig }]);
    return deviceSessionConfig;
}
exports.srvcDeviceSessionConfigCreate = srvcDeviceSessionConfigCreate;
/**
 * Creates an deviceSessionConfig and an associated account in a database.
 *
 * @param {mongoPrisma.DeviceSessionConfigCreateManyArgs} query - An object containing deviceSessionConfig and account data.
 * @returns {Promise<srvcDeviceSessionConfigCreateManyType>} - A Promise that resolves to the created deviceSessionConfig.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcDeviceSessionConfigCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.deviceSessionConfig.createMany(query);
    let where = query.data;
    let deviceSessionConfigs = await client.deviceSessionConfig.findMany({
        where: where,
        include: include,
    });
    for (let deviceSessionConfig of deviceSessionConfigs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSessionConfig_" + deviceSessionConfig.id, data: deviceSessionConfig }]);
    }
    return deviceSessionConfigs;
}
exports.srvcDeviceSessionConfigCreateMany = srvcDeviceSessionConfigCreateMany;
/**
 * Deletes an deviceSessionConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceSessionConfigDeleteArgs} query - An object containing information related to the deviceSessionConfig to be deleted.
 * @returns {Promise<srvcDeviceSessionConfigDeleteType>} - A Promise that resolves to the deleted deviceSessionConfig if successful.
 * @throws {Error} - If the deviceSessionConfig or associated entities are not found or the operation is not valid.
 */
async function srvcDeviceSessionConfigDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let deviceSessionConfig = await client.deviceSessionConfig.delete({
        where: query.where,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Delete", [{ key: "deviceSessionConfig_" + deviceSessionConfig.id }]);
    return deviceSessionConfig;
}
exports.srvcDeviceSessionConfigDelete = srvcDeviceSessionConfigDelete;
/**
 * Deletes an deviceSessionConfig, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.DeviceSessionConfigDeleteManyArgs} query - An object containing information related to the deviceSessionConfig to be deleted.
 * @returns {Promise<srvcDeviceSessionConfigDeleteManyType>} - A Promise that resolves to the deleted deviceSessionConfig if successful.
 * @throws {Error} - If the deviceSessionConfig or associated entities are not found or the operation is not valid.
 */
async function srvcDeviceSessionConfigDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let deviceSessionConfigs = await client.deviceSessionConfig.findMany({
        where: query.where,
        include: include,
    });
    await client.deviceSessionConfig.deleteMany(query);
    for (let deviceSessionConfig of deviceSessionConfigs) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "deviceSessionConfig_" + deviceSessionConfig.id }]);
    }
    return deviceSessionConfigs;
}
exports.srvcDeviceSessionConfigDeleteMany = srvcDeviceSessionConfigDeleteMany;
/**
 * Finds and retrieves an deviceSessionConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionConfigFindUniqueArgs} query - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionConfigRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.deviceSessionConfig.findUnique(query);
}
exports.srvcDeviceSessionConfigRead = srvcDeviceSessionConfigRead;
/**
 * Finds and retrieves an deviceSessionConfig from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadByIdType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionConfigReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let deviceSessionConfig = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "deviceSessionConfig_" + id }]);
        if (!deviceSessionConfig[0]) {
            deviceSessionConfig = await client.deviceSessionConfig.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (deviceSessionConfig) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSessionConfig_" + id, data: deviceSessionConfig }]);
            }
            return deviceSessionConfig;
        }
        else {
            return deviceSessionConfig[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcDeviceSessionConfigReadById = srvcDeviceSessionConfigReadById;
/**
 * Finds and retrieves deviceSessionConfigs from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadManyByIdType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionConfigReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let deviceSessionConfigs = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let deviceSessionConfig = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "deviceSessionConfig_" + id }]);
                if (!deviceSessionConfig[0]) {
                    deviceSessionConfig = await client.deviceSessionConfig.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (deviceSessionConfig) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSessionConfig_" + id, data: deviceSessionConfig }]);
                    }
                    deviceSessionConfigs.push(deviceSessionConfig);
                }
                else {
                    deviceSessionConfigs.push(deviceSessionConfig[0]);
                }
            }
            else {
                deviceSessionConfigs.push(null);
            }
        }));
        return deviceSessionConfigs;
    }
    else {
        return [null];
    }
}
exports.srvcDeviceSessionConfigReadManyById = srvcDeviceSessionConfigReadManyById;
/**
 * Finds and retrieves first deviceSessionConfig from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionConfigFindFirstArgs} query - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadFirstType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionConfigReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.deviceSessionConfig.findFirst(query);
}
exports.srvcDeviceSessionConfigReadFirst = srvcDeviceSessionConfigReadFirst;
/**
 * Finds and retrieves first deviceSessionConfig from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.DeviceSessionConfigFindFirstOrThrowArgs} query - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadFirstorThrowType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionConfigReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.deviceSessionConfig.findFirstOrThrow(query);
}
exports.srvcDeviceSessionConfigReadFirstorThrow = srvcDeviceSessionConfigReadFirstorThrow;
/**
 * Finds and retrieves deviceSessionConfigs from a database based on specified criteria.
 *
 * @param {mongoPrisma.DeviceSessionConfigFindManyArgs} query - An object containing search criteria and options for deviceSessionConfig retrieval.
 * @returns {Promise<srvcDeviceSessionConfigReadManyType>} - A Promise that resolves to an array of deviceSessionConfigs that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcDeviceSessionConfigReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.deviceSessionConfig.findMany(query);
}
exports.srvcDeviceSessionConfigReadMany = srvcDeviceSessionConfigReadMany;
/**
 * Updates a deviceSessionConfig in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceSessionConfigUpdateArgs} query - An object containing information for updating the deviceSessionConfig.
 * @returns {Promise<srvcDeviceSessionConfigUpdateType>} - A Promise that resolves to the updated deviceSessionConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcDeviceSessionConfigUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let deviceSessionConfig = await client.deviceSessionConfig.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSessionConfig_" + deviceSessionConfig.id, data: deviceSessionConfig }]);
    return deviceSessionConfig;
}
exports.srvcDeviceSessionConfigUpdate = srvcDeviceSessionConfigUpdate;
/**
 * Updates deviceSessionConfigs in a database based on the provided data.
 *
 * @param {mongoPrisma.DeviceSessionConfigUpdateManyArgs} query - An object containing information for updating the deviceSessionConfig.
 * @returns {Promise<srvcDeviceSessionConfigUpdateManyType>} - A Promise that resolves to the updated deviceSessionConfig if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcDeviceSessionConfigUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.deviceSessionConfig.updateMany(query);
    let deviceSessionConfigs = await client.deviceSessionConfig.findMany({
        where: query.where,
        include: include,
    });
    for (let deviceSessionConfig of deviceSessionConfigs) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "deviceSessionConfig_" + deviceSessionConfig.id, data: deviceSessionConfig }]);
    }
    return deviceSessionConfigs;
}
exports.srvcDeviceSessionConfigUpdateMany = srvcDeviceSessionConfigUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1kZXZpY2VTZXNzaW9uQ29uZmlnLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1kZXZpY2VTZXNzaW9uQ29uZmlnLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUE4RjtBQUM5RixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBT3JCLFFBQUEsMEJBQTBCLEdBQUc7SUFDekMsTUFBTSxFQUFFO1FBQ1AsRUFBRSxFQUFFLElBQUk7S0FDUjtDQUNELENBQUM7QUFlRixJQUFJLE9BQU8sR0FBRztJQUNiLGNBQWMsRUFBRSw0QkFBb0I7Q0FDcEMsQ0FBQztBQUVGLFNBQWdCLG9DQUFvQyxDQUFDLG9CQUEyQjtJQUMvRSxJQUFJLG9CQUFvQixFQUFFLENBQUM7UUFDMUIsb0JBQW9CLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDbkMsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsY0FBSyxDQUFDLG1CQUFtQjtxQkFDdkIsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7aUJBQ0QsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxtQkFBbUIsRUFBRSxFQUFFO29CQUM3QixJQUFJLG1CQUFtQjt3QkFDdEIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLHNCQUFzQixHQUFHLG1CQUFtQixDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsbUJBQW1CLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUM1RyxJQUFBLDBCQUFlLEVBQUMsUUFBUSxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsc0JBQXNCLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDMUUsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxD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