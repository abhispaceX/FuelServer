"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcGatewayUpdateMany = exports.srvcGatewayUpdate = exports.srvcGatewayReadMany = exports.srvcGatewayReadFirstorThrow = exports.srvcGatewayReadFirst = exports.srvcGatewayReadManyById = exports.srvcGatewayReadById = exports.srvcGatewayRead = exports.srvcGatewayDeleteMany = exports.srvcGatewayDelete = exports.srvcGatewayCreateMany = exports.srvcGatewayCreate = exports.srvcGatewayCacheByObject = exports.srvcGatewayCache = exports.gatewayInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.gatewayInclude = {
    select: {
        id: true,
        name: true,
        communicationPolicyId: true,
        primaryItemId: true,
    },
};
//gateway will have accurate data of
// CommunicationPolicy: false
// Dashboard:
// GatewayConfiguration: true
// GatewayType: false
// Devices: true
//removed Devices
let include = {
    CommunicationPolicy: index_1.communicationPolicyInclude, //{cud}
    Items: index_1.itemInclude, //{d}
};
function srvcGatewayCache(data, operation) {
    if ((data && operation === "CREATE") || operation === "CREATE_MANY") {
        srvcGatewayCacheByObject([data.gateway]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([data.communicationPolicy]);
    }
    if (data && (operation === "UPDATE" || operation === "UPDATE_MANY")) {
        srvcGatewayCacheByObject([data.gateway]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([data.communicationPolicy]);
    }
}
exports.srvcGatewayCache = srvcGatewayCache;
function srvcGatewayCacheByObject(gateways) {
    if (gateways) {
        gateways.map((e) => {
            if (e?.id) {
                prisma_1.mongo.gateway
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((gateway) => {
                    if (gateway)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "gateway_" + e.id, data: gateway }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "gateway_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcGatewayCacheByObject = srvcGatewayCacheByObject;
/**
 * Creates an gateway and an associated account in a database.
 *
 * @param {mongoPrisma.GatewayCreateArgs} query - An object containing gateway and account data.
 * @returns {Promise<srvcGatewayCreateType>} - A Promise that resolves to the created gateway.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcGatewayCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let gateway = await client.gateway.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "gateway_" + gateway.id, data: gateway }]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([gateway.CommunicationPolicy]);
    }
    return gateway;
}
exports.srvcGatewayCreate = srvcGatewayCreate;
/**
 * Creates an gateway and an associated account in a database.
 *
 * @param {mongoPrisma.GatewayCreateManyArgs} query - An object containing gateway and account data.
 * @returns {Promise<srvcGatewayCreateManyType>} - A Promise that resolves to the created gateway.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcGatewayCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.gateway.createMany(query);
    let where = query.data;
    let gateways = await client.gateway.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        gateways.map((gateway) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "gateway_" + gateway.id, data: gateway }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([gateway.CommunicationPolicy]);
        });
    }
    return gateways;
}
exports.srvcGatewayCreateMany = srvcGatewayCreateMany;
/**
 * Deletes an gateway, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.GatewayDeleteArgs} query - An object containing information related to the gateway to be deleted.
 * @returns {Promise<srvcGatewayDeleteType>} - A Promise that resolves to the deleted gateway if successful.
 * @throws {Error} - If the gateway or associated entities are not found or the operation is not valid.
 */
async function srvcGatewayDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let gateway = await client.gateway.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "gateway_" + gateway.id }]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([gateway.CommunicationPolicy]);
        (0, index_1.srvcItemCacheByObject)(gateway.Items);
    }
    return gateway;
}
exports.srvcGatewayDelete = srvcGatewayDelete;
/**
 * Deletes an gateway, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.GatewayDeleteManyArgs} query - An object containing information related to the gateway to be deleted.
 * @returns {Promise<srvcGatewayDeleteManyType>} - A Promise that resolves to the deleted gateway if successful.
 * @throws {Error} - If the gateway or associated entities are not found or the operation is not valid.
 */
async function srvcGatewayDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let gateways = await client.gateway.findMany({
        where: query.where,
        include: include,
    });
    await client.gateway.deleteMany(query);
    if (!mongoTx) {
        gateways.map((gateway) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "gateway_" + gateway.id }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([gateway.CommunicationPolicy]);
            (0, index_1.srvcItemCacheByObject)(gateway.Items);
        });
    }
    return gateways;
}
exports.srvcGatewayDeleteMany = srvcGatewayDeleteMany;
/**
 * Finds and retrieves an gateway from a database based on specified criteria.
 *
 * @param {mongoPrisma.GatewayFindUniqueArgs} query - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<srvcGatewayReadType>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGatewayRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.gateway.findUnique(query);
}
exports.srvcGatewayRead = srvcGatewayRead;
/**
 * Finds and retrieves an gateway from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<srvcGatewayReadByIdType>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGatewayReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let gateway = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "gateway_" + id }]);
        if (!gateway[0]) {
            gateway = await client.gateway.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (gateway) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "gateway_" + id, data: gateway }]);
            }
            return gateway;
        }
        else {
            if (gateway[0]?.communicationPolicyId) {
                gateway[0].CommunicationPolicy = await (0, index_1.srvcCommunicationPolicyReadById)(gateway[0]?.communicationPolicyId);
                delete gateway[0].CommunicationPolicy.Messages;
                delete gateway[0].CommunicationPolicy.ConnectionPolicies;
                delete gateway[0].CommunicationPolicy.Gateways;
                delete gateway[0].CommunicationPolicy.GatewayType;
            }
            return gateway[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcGatewayReadById = srvcGatewayReadById;
/**
 * Finds and retrieves gateways from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<srvcGatewayReadManyByIdType>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGatewayReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let gateways = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let gateway = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "gateway_" + id }]);
                if (!gateway[0]) {
                    gateway = await client.gateway.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (gateway) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "gateway_" + id, data: gateway }]);
                    }
                    gateways.push(gateway);
                }
                else {
                    if (gateway[0]?.communicationPolicyId) {
                        gateway[0].CommunicationPolicy = await (0, index_1.srvcCommunicationPolicyReadById)(gateway[0]?.communicationPolicyId);
                        if (gateway[0].CommunicationPolicy) {
                            delete gateway[0].CommunicationPolicy.Messages;
                            delete gateway[0].CommunicationPolicy.ConnectionPolicies;
                            delete gateway[0].CommunicationPolicy.Gateways;
                            delete gateway[0].CommunicationPolicy.GatewayType;
                        }
                        if (gateway[0]?.primaryItemId) {
                            gateway[0].PrimaryItem = await (0, index_1.srvcItemReadById)(gateway[0]?.primaryItemId);
                            delete gateway[0].PrimaryItem.Devices;
                            delete gateway[0].PrimaryItem.Dashboards;
                            delete gateway[0].PrimaryItem.ItemConfiguration;
                            delete gateway[0].PrimaryItem.ItemType;
                            delete gateway[0].PrimaryItem.CommunicationPolicy;
                            delete gateway[0].PrimaryItem.Gateway;
                        }
                    }
                    gateways.push(gateway[0]);
                }
            }
            else {
                gateways.push(null);
            }
        }));
        return gateways;
    }
    else {
        return [null];
    }
}
exports.srvcGatewayReadManyById = srvcGatewayReadManyById;
/**
 * Finds and retrieves first gateway from a database based on specified criteria.
 *
 * @param {mongoPrisma.GatewayFindFirstArgs} query - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<srvcGatewayReadFirstType>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGatewayReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.gateway.findFirst(query);
}
exports.srvcGatewayReadFirst = srvcGatewayReadFirst;
/**
 * Finds and retrieves first gateway from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.GatewayFindFirstOrThrowArgs} query - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<srvcGatewayReadFirstorThrowType>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGatewayReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.gateway.findFirstOrThrow(query);
}
exports.srvcGatewayReadFirstorThrow = srvcGatewayReadFirstorThrow;
/**
 * Finds and retrieves gateways from a database based on specified criteria.
 *
 * @param {mongoPrisma.GatewayFindManyArgs} query - An object containing search criteria and options for gateway retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of gateways that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcGatewayReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.gateway.findMany(query);
}
exports.srvcGatewayReadMany = srvcGatewayReadMany;
/**
 * Updates a gateway in a database based on the provided data.
 *
 * @param {mongoPrisma.GatewayUpdateArgs} query - An object containing information for updating the gateway.
 * @returns {Promise<srvcGatewayUpdateType>} - A Promise that resolves to the updated gateway if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcGatewayUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let gateway = await client.gateway.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "gateway_" + gateway.id, data: gateway }]);
        (0, index_1.srvcCommunicationPolicyCacheByObject)([gateway.CommunicationPolicy]);
    }
    return gateway;
}
exports.srvcGatewayUpdate = srvcGatewayUpdate;
/**
 * Updates gateways in a database based on the provided data.
 *
 * @param {mongoPrisma.GatewayUpdateManyArgs} query - An object containing information for updating the gateway.
 * @returns {Promise<srvcGatewayUpdateManyType>} - A Promise that resolves to the updated gateway if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcGatewayUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.gateway.updateMany(query);
    let gateways = await client.gateway.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        gateways.map(async (gateway) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "gateway_" + gateway.id, data: gateway }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([gateway.CommunicationPolicy]);
        });
    }
    return gateways;
}
exports.srvcGatewayUpdateMany = srvcGatewayUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1nYXRld2F5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1nYXRld2F5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLG1DQVdpQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBU3JCLFFBQUEsY0FBYyxHQUFHO0lBQzdCLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IsSUFBSSxFQUFFLElBQUk7UUFDVixxQkFBcUIsRUFBRSxJQUFJO1FBQzNCLGFBQWEsRUFBRSxJQUFJO0tBQ25CO0NBQ0QsQ0FBQztBQWVGLG9DQUFvQztBQUNwQyw2QkFBNkI7QUFDN0IsYUFBYTtBQUNiLDZCQUE2QjtBQUM3QixxQkFBcUI7QUFDckIsZ0JBQWdCO0FBRWhCLGlCQUFpQjtBQUNqQixJQUFJLE9BQU8sR0FBRztJQUNiLG1CQUFtQixFQUFFLGtDQUEwQixFQUFFLE9BQU87SUFDeEQsS0FBSyxFQUFFLG1CQUFXLEVBQUUsS0FBSztDQUN6QixDQUFDO0FBRUYsU0FBZ0IsZ0JBQWdCLENBQUMsSUFBUyxFQUFFLFNBQXdCO0lBQ25FLElBQUksQ0FBQyxJQUFJLElBQUksU0FBUyxLQUFLLFFBQVEsQ0FBQyxJQUFJLFNBQVMsS0FBSyxhQUFhLEVBQUUsQ0FBQztRQUNyRSx3QkFBd0IsQ0FBQyxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDO1FBQ3pDLElBQUEsNENBQW9DLEVBQUMsQ0FBQyxJQUFJLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxDQUFDO0lBQ2xFLENBQUM7SUFDRCxJQUFJLElBQUksSUFBSSxDQUFDLFNBQVMsS0FBSyxRQUFRLElBQUksU0FBUyxLQUFLLGFBQWEsQ0FBQyxFQUFFLENBQUM7UUFDckUsd0JBQXdCLENBQUMsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztRQUN6QyxJQUFBLDRDQUFvQyxFQUFDLENBQUMsSUFBSSxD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