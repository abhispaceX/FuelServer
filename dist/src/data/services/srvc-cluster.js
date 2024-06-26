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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1jbHVzdGVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1jbHVzdGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUVBLG1DQUFxSjtBQUNySixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBVXhCLFFBQUEsY0FBYyxHQUFHO0lBQzdCLE1BQU0sRUFBRTtRQUNQLEVBQUUsRUFBRSxJQUFJO1FBQ1IsSUFBSSxFQUFFLElBQUk7UUFDVixNQUFNLEVBQUUsSUFBSTtRQUNaLFdBQVcsRUFBRSxJQUFJO1FBQ2pCLFdBQVcsRUFBRSxJQUFJO0tBQ2pCO0NBQ0QsQ0FBQztBQTZDRixvQ0FBb0M7QUFDcEMsZ0JBQWdCO0FBQ2hCLGdCQUFnQjtBQUNoQix1QkFBdUI7QUFDdkIsYUFBYTtBQUNiLGNBQWM7QUFFZCxJQUFJLE9BQU8sR0FBRztJQUNiLFFBQVEsRUFBRSxzQkFBYyxFQUFFLE1BQU07SUFDaEMsUUFBUSxFQUFFLHNCQUFjLEVBQUUsTUFBTTtJQUNoQyxZQUFZLEVBQUUsSUFBSSxFQUFFLE1BQU07SUFDMUIsS0FBSyxFQUFFLElBQUksRUFBRSxNQUFNO0lBQ25CLGFBQWEsRUFBRSxJQUFJO0lBQ25CLE9BQU8sRUFBRSxxQkFBYSxFQUFFLE1BQU07Q0FDOUIsQ0FBQztBQUVGLFNBQWdCLHdCQUF3QixDQUFDLFFBQWU7SUFDdkQsSUFBSSxRQUFRLEVBQUUsQ0FBQztRQUNkLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN2QixJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxpQkFBUSxDQUFDLE9BQU87cUJBQ2QsVUFBVSxDQUFDO29CQUNYLEtBQUssRUFBRTt3QkFDTixFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUU7cUJBQ1I7b0JBQ0QsT0FBTyxFQUFFLE9BQU87aUJBQ2hCLENBQUM7cUJBQ0QsSUFBSSxDQUFDLENBQUMsT0FBTyxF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