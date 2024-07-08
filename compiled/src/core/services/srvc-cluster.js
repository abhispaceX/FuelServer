"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcClusterUpdateMany = exports.srvcClusterUpdate = exports.srvcClusterReadMany = exports.srvcClusterReadFirstorThrow = exports.srvcClusterReadFirst = exports.srvcClusterReadManyById = exports.srvcClusterReadById = exports.srvcClusterRead = exports.srvcClusterDeleteMany = exports.srvcClusterDelete = exports.srvcClusterCreateMany = exports.srvcClusterCreate = exports.srvcClusterCacheByObject = exports.clusterInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.clusterInclude = {
    select: {
        id: true,
        name: true,
        domain: true,
        paymentPlan: true,
        clusterType: true,
    },
};
//cluster will have accurate data of
//Accounts: true
//Projects: true
//MessagingPolicy: true
//Roles: true
//Vendor: true
let include = {
    Accounts: index_1.accountInclude, //none
    Projects: index_1.projectInclude, //none
    ProjectTypes: true, //none
    Roles: true, //none
    AccessContext: true,
    Vendors: index_1.vendorInclude, //none
    Applications: index_1.applicationInclude,
};
function srvcClusterCacheByObject(clusters) {
    if (clusters) {
        clusters.map((e) => {
            if (e?.id) {
                prisma_1.postgres.cluster
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((cluster) => {
                    if (cluster)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "cluster_" + cluster.id, data: cluster }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "cluster_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcClusterCacheByObject = srvcClusterCacheByObject;
/**
 * Creates an cluster and an associated account in a database.
 *
 * @param {postgresPrisma.ClusterCreateArgs} query - An object containing cluster and account data.
 * @returns {Promise<srvcClusterCreateType>} - A Promise that resolves to the created cluster.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcClusterCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let cluster = await client.cluster.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "cluster_" + cluster.id, data: cluster }]);
    }
    return cluster;
}
exports.srvcClusterCreate = srvcClusterCreate;
/**
 * Creates an cluster and an associated account in a database.
 *
 * @param {postgresPrisma.ClusterCreateManyArgs} query - An object containing cluster and account data.
 * @returns {Promise<srvcClusterCreateManyType>} - A Promise that resolves to the created cluster.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcClusterCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.cluster.createMany(query);
    let where = query.data;
    let clusters = await client.cluster.findMany({
        where: where,
        include: include,
    });
    if (!postgresTx) {
        clusters.map((cluster) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "cluster_" + cluster.id, data: cluster }]);
        });
    }
    return clusters;
}
exports.srvcClusterCreateMany = srvcClusterCreateMany;
/**
 * Deletes an cluster, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ClusterDeleteArgs} query - An object containing information related to the cluster to be deleted.
 * @returns {Promise<srvcClusterDeleteType>} - A Promise that resolves to the deleted cluster if successful.
 * @throws {Error} - If the cluster or associated entities are not found or the operation is not valid.
 */
async function srvcClusterDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let cluster = await client.cluster.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "cluster_" + cluster.id }]);
    }
    return cluster;
}
exports.srvcClusterDelete = srvcClusterDelete;
/**
 * Deletes an cluster, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.ClusterDeleteManyArgs} query - An object containing information related to the cluster to be deleted.
 * @returns {Promise<srvcClusterDeleteManyType>} - A Promise that resolves to the deleted cluster if successful.
 * @throws {Error} - If the cluster or associated entities are not found or the operation is not valid.
 */
async function srvcClusterDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let clusters = await client.cluster.findMany({
        where: query.where,
        include: include,
    });
    await client.cluster.deleteMany(query);
    if (!postgresTx) {
        clusters.map((cluster) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "cluster_" + cluster.id }]);
        });
    }
    return clusters;
}
exports.srvcClusterDeleteMany = srvcClusterDeleteMany;
/**
 * Finds and retrieves an cluster from a database based on specified criteria.
 *
 * @param {postgresPrisma.ClusterFindUniqueArgs} query - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcClusterRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.cluster.findUnique(query);
}
exports.srvcClusterRead = srvcClusterRead;
/**
 * Finds and retrieves an cluster from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadByIdType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcClusterReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let cluster = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "cluster_" + id }]);
        if (!cluster[0]) {
            cluster = await client.cluster.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (cluster) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "cluster_" + id, data: cluster }]);
            }
            return cluster;
        }
        else {
            return cluster[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcClusterReadById = srvcClusterReadById;
/**
 * Finds and retrieves clusters from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadManyByIdType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcClusterReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let clusters = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let cluster = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "cluster_" + id }]);
                if (!cluster[0]) {
                    cluster = await client.cluster.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (cluster) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "cluster_" + id, data: cluster }]);
                    }
                    clusters.push(cluster);
                }
                else {
                    clusters.push(cluster[0]);
                }
            }
            else {
                clusters.push(null);
            }
        }));
        return clusters;
    }
    else {
        return [null];
    }
}
exports.srvcClusterReadManyById = srvcClusterReadManyById;
/**
 * Finds and retrieves first cluster from a database based on specified criteria.
 *
 * @param {postgresPrisma.ClusterFindFirstArgs} query - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadFirstType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcClusterReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.cluster.findFirst(query);
}
exports.srvcClusterReadFirst = srvcClusterReadFirst;
/**
 * Finds and retrieves first cluster from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.ClusterFindFirstOrThrowArgs} query - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadFirstorThrowType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcClusterReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.cluster.findFirstOrThrow(query);
}
exports.srvcClusterReadFirstorThrow = srvcClusterReadFirstorThrow;
/**
 * Finds and retrieves clusters from a database based on specified criteria.
 *
 * @param {postgresPrisma.ClusterFindManyArgs} query - An object containing search criteria and options for cluster retrieval.
 * @returns {Promise<srvcClusterReadManyType>} - A Promise that resolves to an array of clusters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcClusterReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.cluster.findMany(query);
}
exports.srvcClusterReadMany = srvcClusterReadMany;
/**
 * Updates a cluster in a database based on the provided data.
 *
 * @param {postgresPrisma.ClusterUpdateArgs} query - An object containing information for updating the cluster.
 * @returns {Promise<srvcClusterUpdateType>} - A Promise that resolves to the updated cluster if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcClusterUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let cluster = await client.cluster.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "cluster_" + cluster.id, data: cluster }]);
    }
    return cluster;
}
exports.srvcClusterUpdate = srvcClusterUpdate;
/**
 * Updates clusters in a database based on the provided data.
 *
 * @param {postgresPrisma.ClusterUpdateManyArgs} query - An object containing information for updating the cluster.
 * @returns {Promise<srvcClusterUpdateManyType>} - A Promise that resolves to the updated cluster if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcClusterUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.cluster.updateMany(query);
    let clusters = await client.cluster.findMany({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        clusters.map((cluster) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "cluster_" + cluster.id, data: cluster }]);
        });
    }
    return clusters;
}
exports.srvcClusterUpdateMany = srvcClusterUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jbHVzdGVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvcmUvc2VydmljZXMvc3J2Yy1jbHVzdGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUVBLG1DQUE4TDtBQUM5TCxrREFBc0Q7QUFDdEQsc0NBQXFDO0FBVXhCLFFBQUEsY0FBYyxHQUFHO0lBQzdCLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IsSUFBSSxFQUFFLElBQUk7UUFDVixNQUFNLEVBQUUsSUFBSTtRQUNaLFdBQVcsRUFBRSxJQUFJO1FBQ2pCLFdBQVcsRUFBRSxJQUFJO0tBQ2pCO0NBQ0QsQ0FBQztBQTZDRixvQ0FBb0M7QUFDcEMsZ0JBQWdCO0FBQ2hCLGdCQUFnQjtBQUNoQix1QkFBdUI7QUFDdkIsYUFBYTtBQUNiLGNBQWM7QUFFZCxJQUFJLE9BQU8sR0FBRztJQUNiLFFBQVEsRUFBRSxzQkFBYyxFQUFFLE1BQU07SUFDaEMsUUFBUSxFQUFFLHNCQUFjLEVBQUUsTUFBTTtJQUNoQyxZQUFZLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDMUIsS0FBSyxFQUFFLElBQUksRUFBRSxNQUFNO0lBQ25CLGFBQWEsRUFBRSxJQUFJO0lBQ25CLE9BQU8sRUFBRSxxQkFBYSxFQUFFLE1BQU07SUFDOUIsWUFBWSxFQUFFLDBCQUFrQjtDQUNoQyxDQUFDO0FBRUYsU0FBZ0Isd0JBQXdCLENBQUMsUUFBZTtJQUN2RCxJQUFJLFFBQVEsRUFBRSxDQUFDO1FBQ2QsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ3ZCLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGlCQUFRLENBQUMsT0FBTztxQkFDZCxVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFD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