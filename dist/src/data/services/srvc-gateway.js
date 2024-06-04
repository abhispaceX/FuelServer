"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcGatewayUpdateMany = exports.srvcGatewayUpdate = exports.srvcGatewayReadMany = exports.srvcGatewayReadFirstorThrow = exports.srvcGatewayReadFirst = exports.srvcGatewayReadManyById = exports.srvcGatewayReadById = exports.srvcGatewayRead = exports.srvcGatewayDeleteMany = exports.srvcGatewayDelete = exports.srvcGatewayCreateMany = exports.srvcGatewayCreate = exports.srvcGatewayCacheByObject = exports.srvcGatewayCache = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//gateway will have accurate data of
// CommunicationPolicy: false
// Dashboard:
// GatewayConfiguration: true
// GatewayType: false
// Devices: true
//removed Devices
let include = {
    CommunicationPolicy: {
        select: {
            id: true,
            name: true,
            protocol: true,
            centric: true,
            organizationId: true,
            vendorId: true,
            itemTypeId: true,
        },
    }, //{cud}
    Items: {
        select: {
            id: true,
            name: true,
            communicationPolicyId: true,
            itemTypeId: true,
            isSecure: true,
            vendorId: true,
            organizationId: true,
            gatewayId: true,
        },
    }, //{d}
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1nYXRld2F5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1nYXRld2F5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLG1DQVNpQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBc0JsQyxvQ0FBb0M7QUFDcEMsNkJBQTZCO0FBQzdCLGFBQWE7QUFDYiw2QkFBNkI7QUFDN0IscUJBQXFCO0FBQ3JCLGdCQUFnQjtBQUVoQixpQkFBaUI7QUFDakIsSUFBSSxPQUFPLEdBQUc7SUFDYixtQkFBbUIsRUFBRTtRQUNwQixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsUUFBUSxFQUFFLElBQUk7WUFDZCxPQUFPLEVBQUUsSUFBSTtZQUNiLGNBQWMsRUFBRSxJQUFJO1lBQ3BCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsVUFBVSxFQUFFLElBQUk7U0FDaEI7S0FDRCxFQUFFLE9BQU87SUFDVixLQUFLLEVBQUU7UUFDTixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YscUJBQXFCLEVBQUUsSUFBSTtZQUMzQixVQUFVLEVBQUUsSUFBSTtZQUNoQixRQUFRLEVBQUUsSUFBSTtZQUNkLFFBQVEsRUFBRSxJQUFJO1lBQ2QsY0FBYyxFQUFFLElBQUk7WUFDcEIsU0FBUyxFQUFFLElBQUk7U0FDZjtLQUNELEVBQUUsS0FBSztDQUNSLENBQUM7QUFFRixTQUFnQixnQkFBZ0IsQ0FBQyxJQUFTLEVBQUUsU0FBd0I7SUFDbkUsSUFBSSxDQUFDLElBQUksSUFBSSxTQUFTLEtBQUssUUFBUSxDQUFDLElBQUksU0FBUyxLQUFLLGFBQWEsRUFBRSxDQUFDO1FBQ3JFLHdCQUF3QixDQUFDLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUM7UUFDekMsSUFBQSw0Q0FBb0MsRUFBQyxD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