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
    CommunicationPolicy: true, //{cud}
    Items: true, //{d}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: gateway }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: gateway.id, data: gateway }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: gateway.id, data: gateway }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: gateway.id }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: gateway.id }]);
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
        let gateway = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!gateway[0]) {
            gateway = await client.gateway.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (gateway) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: gateway }]);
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
                let gateway = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!gateway[0]) {
                    gateway = await client.gateway.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (gateway) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: gateway }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: gateway.id, data: gateway }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: gateway.id, data: gateway }]);
            (0, index_1.srvcCommunicationPolicyCacheByObject)([gateway.CommunicationPolicy]);
        });
    }
    return gateways;
}
exports.srvcGatewayUpdateMany = srvcGatewayUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1nYXRld2F5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1nYXRld2F5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUNBLG1DQW9CaUI7QUFFakIsa0RBQXNEO0FBQ3RELHNDQUFrQztBQWVsQyxvQ0FBb0M7QUFDcEMsNkJBQTZCO0FBQzdCLGFBQWE7QUFDYiw2QkFBNkI7QUFDN0IscUJBQXFCO0FBQ3JCLGdCQUFnQjtBQUVoQixpQkFBaUI7QUFDakIsSUFBSSxPQUFPLEdBQUc7SUFDYixtQkFBbUIsRUFBRSxJQUFJLEVBQUUsT0FBTztJQUNsQyxLQUFLLEVBQUUsSUFBSSxFQUFFLEtBQUs7Q0FDbEIsQ0FBQztBQUVGLFNBQWdCLGdCQUFnQixDQUFDLElBQVMsRUFBRSxTQUF3QjtJQUNuRSxJQUFJLENBQUMsSUFBSSxJQUFJLFNBQVMsS0FBSyxRQUFRLENBQUMsSUFBSSxTQUFTLEtBQUssYUFBYSxFQUFFLENBQUM7UUFDckUsd0JBQXdCLENBQUMsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQztRQUN6QyxJQUFBLDRDQUFvQyxFQUFDLENBQUMsSUFBSSxDQUFDLG1CQUFtQixDQUFDLENBQUMsQ0FBQztJQUNsRSxDQUFDO0lBQ0QsSUFBSSxJQUFJLElBQUksQ0FBQyxTQUFTLEtBQUssUUFBUSxJQUFJLFNBQVMsS0FBSyxhQUFhLENBQUMsRUFBRSxDQUFDO1FBQ3JFLHdCQUF3QixDQUFDLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUM7UUFDekMsSUFBQSw0Q0FBb0MsRUFBQyxDQUFDLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxDQUFDLENBQUM7SUFDbEUsQ0FBQztBQUNGLENBQUM7QUFURCw0Q0FTQztBQUVELFNBQWdCLHdCQUF3QixDQUFDLFFBQStCO0lBQ3ZFLElBQUksUUFBUSxFQUFFLENBQUM7UUFDZCxRQUFRLENBQUMsR0FBRyxDQUFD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