"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcNodeUpdateMany = exports.srvcNodeUpdate = exports.srvcNodeReadMany = exports.srvcNodeReadFirstorThrow = exports.srvcNodeReadFirst = exports.srvcNodeReadManyById = exports.srvcNodeReadById = exports.srvcNodeRead = exports.srvcNodeDeleteMany = exports.srvcNodeDelete = exports.srvcNodeCreateMany = exports.srvcNodeCreate = exports.srvcNodeCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
// node will have accurate data of
// CoreApplication: true
let include = {
    CoreApplication: true, //{cud}
};
function srvcNodeCacheByObject(nodes) {
    if (nodes) {
        nodes.map((e) => {
            if (e?.id) {
                prisma_1.postgres.node
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((node) => {
                    if (node)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "node_" + node.id, data: node }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "node_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcNodeCacheByObject = srvcNodeCacheByObject;
/**
 * Creates an node and an associated account in a database.
 *
 * @param {postgresPrisma.NodeCreateArgs} query - An object containing node and account data.
 * @returns {Promise<srvcNodeCreateType>} - A Promise that resolves to the created node.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcNodeCreate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let node = await client.node.create({
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "node_" + node.id, data: node }]);
        (0, index_1.srvcCoreApplicationCacheByObject)([node.CoreApplication]);
    }
    return node;
}
exports.srvcNodeCreate = srvcNodeCreate;
/**
 * Creates an node and an associated account in a database.
 *
 * @param {postgresPrisma.NodeCreateManyArgs} query - An object containing node and account data.
 * @returns {Promise<srvcNodeCreateManyType>} - A Promise that resolves to the created node.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcNodeCreateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.node.createMany(query);
    let where = query.data;
    let nodes = await client.node.findMany({
        where: where,
        include: include,
    });
    for (let node of nodes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "node_" + node.id, data: node }]);
            (0, index_1.srvcCoreApplicationCacheByObject)([node.CoreApplication]);
        }
    }
    return nodes;
}
exports.srvcNodeCreateMany = srvcNodeCreateMany;
/**
 * Deletes an node, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.NodeDeleteArgs} query - An object containing information related to the node to be deleted.
 * @returns {Promise<srvcNodeDeleteType>} - A Promise that resolves to the deleted node if successful.
 * @throws {Error} - If the node or associated entities are not found or the operation is not valid.
 */
async function srvcNodeDelete(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let node = await client.node.delete({
        where: query.where,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "node_" + node.id }]);
        (0, index_1.srvcCoreApplicationCacheByObject)([node.CoreApplication]);
    }
    return node;
}
exports.srvcNodeDelete = srvcNodeDelete;
/**
 * Deletes an node, its associated accounts, vendors, and projects from the database.
 *
 * @param {postgresPrisma.NodeDeleteManyArgs} query - An object containing information related to the node to be deleted.
 * @returns {Promise<srvcNodeDeleteManyType>} - A Promise that resolves to the deleted node if successful.
 * @throws {Error} - If the node or associated entities are not found or the operation is not valid.
 */
async function srvcNodeDeleteMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let nodes = await client.node.findMany({
        where: query.where,
        include: include,
    });
    await client.node.deleteMany(query);
    for (let node of nodes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "node_" + node.id }]);
            (0, index_1.srvcCoreApplicationCacheByObject)([node.CoreApplication]);
        }
    }
    return nodes;
}
exports.srvcNodeDeleteMany = srvcNodeDeleteMany;
/**
 * Finds and retrieves an node from a database based on specified criteria.
 *
 * @param {postgresPrisma.NodeFindUniqueArgs} query - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNodeRead(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.node.findUnique(query);
}
exports.srvcNodeRead = srvcNodeRead;
/**
 * Finds and retrieves an node from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadByIdType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNodeReadById(id, postgresTx) {
    if (id) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let node = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "node_" + id }]);
        if (!node[0]) {
            node = await client.node.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (node) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "node_" + id, data: node }]);
            }
            return node;
        }
        else {
            return node[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcNodeReadById = srvcNodeReadById;
/**
 * Finds and retrieves nodes from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadManyByIdType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNodeReadManyById(ids, postgresTx) {
    if (ids && ids.length > 0) {
        let client = postgresTx ? postgresTx : prisma_1.postgres;
        let nodes = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let node = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "node_" + id }]);
                if (!node[0]) {
                    node = await client.node.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (node) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "node_" + id, data: node }]);
                    }
                    nodes.push(node);
                }
                else {
                    nodes.push(node[0]);
                }
            }
            else {
                nodes.push(null);
            }
        }));
        return nodes;
    }
    else {
        return [null];
    }
}
exports.srvcNodeReadManyById = srvcNodeReadManyById;
/**
 * Finds and retrieves first node from a database based on specified criteria.
 *
 * @param {postgresPrisma.NodeFindFirstArgs} query - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadFirstType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNodeReadFirst(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.node.findFirst(query);
}
exports.srvcNodeReadFirst = srvcNodeReadFirst;
/**
 * Finds and retrieves first node from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {postgresPrisma.NodeFindFirstOrThrowArgs} query - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadFirstorThrowType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNodeReadFirstorThrow(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.node.findFirstOrThrow(query);
}
exports.srvcNodeReadFirstorThrow = srvcNodeReadFirstorThrow;
/**
 * Finds and retrieves nodes from a database based on specified criteria.
 *
 * @param {postgresPrisma.NodeFindManyArgs} query - An object containing search criteria and options for node retrieval.
 * @returns {Promise<srvcNodeReadManyType>} - A Promise that resolves to an array of nodes that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcNodeReadMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    return await client.node.findMany(query);
}
exports.srvcNodeReadMany = srvcNodeReadMany;
/**
 * Updates a node in a database based on the provided data.
 *
 * @param {postgresPrisma.NodeUpdateArgs} query - An object containing information for updating the node.
 * @returns {Promise<srvcNodeUpdateType>} - A Promise that resolves to the updated node if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcNodeUpdate(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    let node = await client.node.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!postgresTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "node_" + node.id, data: node }]);
        (0, index_1.srvcCoreApplicationCacheByObject)([node.CoreApplication]);
    }
    return node;
}
exports.srvcNodeUpdate = srvcNodeUpdate;
/**
 * Updates nodes in a database based on the provided data.
 *
 * @param {postgresPrisma.NodeUpdateManyArgs} query - An object containing information for updating the node.
 * @returns {Promise<srvcNodeUpdateManyType>} - A Promise that resolves to the updated node if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcNodeUpdateMany(query, postgresTx) {
    let client = postgresTx ? postgresTx : prisma_1.postgres;
    await client.node.updateMany(query);
    let nodes = await client.node.findMany({
        where: query.where,
        include: include,
    });
    for (let node of nodes) {
        if (!postgresTx) {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "node_" + node.id, data: node }]);
            (0, index_1.srvcCoreApplicationCacheByObject)([node.CoreApplication]);
        }
    }
    return nodes;
}
exports.srvcNodeUpdateMany = srvcNodeUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1ub2RlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2NvcmUvc2VydmljZXMvc3J2Yy1ub2RlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUFzRjtBQUN0RixrREFBc0Q7QUFDdEQsc0NBQXFDO0FBZ0JyQyxrQ0FBa0M7QUFDbEMsd0JBQXdCO0FBRXhCLElBQUksT0FBTyxHQUFHO0lBQ2IsZUFBZSxFQUFFLElBQUksRUFBRSxPQUFPO0NBQzlCLENBQUM7QUFFRixTQUFnQixxQkFBcUIsQ0FBQyxLQUFZO0lBQ2pELElBQUksS0FBSyxFQUFFLENBQUM7UUFDWCxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBTSxFQUFFLEVBQUU7WUFDcEIsSUFBSSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ1gsaUJBQVEsQ0FBQyxJQUFJO3FCQUNYLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLElBQUksRUFBRSxFQUFFO29CQUNkLElBQUksSUFBSTt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxHQUFHLElBQUksQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3hFLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxPQUFPLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDM0QsQ0FBQyxDQUFDLENBQUM7WUFDTCxDQUFDO1FBQ0YsQ0FBQyxDQUFDLENBQUM7SUFDSixDQUFDO0FBQ0YsQ0FBQztBQWxCRCxzREFrQkM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsY0FBYyxDQUNuQyxLQUFvQyxFQUNwQyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLElBQUksR0FBRyxNQUFNLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDO1FBQ25DLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtRQUNoQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLE9BQU8sR0FBRyxJQUFJLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDbkUsSUFBQSx3Q0FBZ0MsRUFBQyxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUMsQ0FBQyxDQUFDO0lBQzFELENBQUM7SUFDRCxPQUFPLElBQUksQ0FBQztBQUNiLENBQUM7QUFkRCx3Q0FjQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxrQkFBa0IsQ0FDdkMsS0FBd0MsRUFDeEMsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUNwQyxJQUFJLEtBQUssR0FBUSxLQUFLLENBQUMsSUFBSSxDQUFDO0lBQzVCLElBQUksS0FBSyxHQUFHLE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUM7UUFDdEMsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxLQUFLLElBQUksSUFBSSxJQUFJLEtBQUssRUFBRSxDQUFDO1FBQ3hCLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNqQixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxHQUFHLElBQUksQ0FBQyxFQUFFLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxDQUFDLENBQUMsQ0FBQztZQUNuRSxJQUFBLHdDQUFnQyxFQUFDLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxDQUFDLENBQUM7UUFDMUQsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLEtBQUssQ0FBQztBQUNkLENBQUM7QUFsQkQsZ0RBa0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGNBQWMsQ0FDbkMsS0FBb0MsRUFDcEMsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsSUFBSSxJQUFJLEdBQUcsTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQztRQUNuQyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDO1FBQ2pCLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxPQUFPLEdBQUcsSUFBSSxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztRQUN4RCxJQUFBLHdDQUFnQyxFQUFDLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxDQUFDLENBQUM7SUFDMUQsQ0FBQztJQUNELE9BQU8sSUFBSSxDQUFDO0FBQ2IsQ0FBQztBQWRELHdDQWNDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGtCQUFrQixDQUN2QyxLQUF3QyxFQUN4QyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLEtBQUssR0FBRyxNQUFNLE1BQU0sQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDO1FBQ3RDLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixPQUFPLEVBQUUsT0FBTztLQUNoQixDQUFDLENBQUM7SUFDSCxNQUFNLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3BDLEtBQUssSUFBSSxJQUFJLElBQUksS0FBSyxFQUFFLENBQUM7UUFDeEIsSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDO1lBQ2pCLElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxPQUFPLEdBQUcsSUFBSSxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztZQUN4RCxJQUFBLHdDQUFnQyxFQUFDLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxDQUFDLENBQUM7UUFDMUQsQ0FBQztJQUNGLENBQUM7SUFDRCxPQUFPLEtBQUssQ0FBQztBQUNkLENBQUM7QUFqQkQsZ0RBaUJDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLFlBQVksQ0FDakMsS0FBd0MsRUFDeEMsVUFBc0M7SUFFdEMsSUFBSSxNQUFNLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLGlCQUFRLENBQUM7SUFDaEQsT0FBTyxNQUFNLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzVDLENBQUM7QUFORCxvQ0FNQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxnQkFBZ0IsQ0FBQyxFQUFVLEVBQUUsVUFBc0M7SUFDeEYsSUFBSSxFQUFFLEVBQUUsQ0FBQztRQUNSLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO1FBQ2hELElBQUksSUFBSSxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLE9BQU8sR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDdkUsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO1lBQ2QsSUFBSSxHQUFHLE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUM7Z0JBQ25DLEtBQUssRUFBRTtvQkFDTixFQUFFLEVBQUUsRUFBRTtpQkFDTjtnQkFDRCxPQUFPLEVBQUUsT0FBTzthQUNoQixDQUFDLENBQUM7WUFDSCxJQUFJLElBQUksRUFBRSxDQUFDO2dCQUNWLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxPQUFPLEdBQUcsRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDL0QsQ0FBQztZQUNELE9BQU8sSUFBSSxDQUFDO1FBQ2IsQ0FBQzthQUFNLENBQUM7WUFDUCxPQUFPLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNoQixDQUFDO0lBQ0YsQ0FBQztTQUFNLENBQUM7UUFDUCxPQUFPLElBQUksQ0FBQztJQUNiLENBQUM7QUFDRixDQUFDO0FBckJELDRDQXFCQztBQUVEOzs7Ozs7R0FNRztBQUNJLEtBQUssVUFBVSxvQkFBb0IsQ0FBQyxHQUFhLEVBQUUsVUFBc0M7SUFDL0YsSUFBSSxHQUFHLElBQUksR0FBRyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztRQUMzQixJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztRQUNoRCxJQUFJLEtBQUssR0FBUSxFQUFFLENBQUM7UUFDcEIsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUNoQixHQUFHLENBQUMsR0FBRyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsRUFBRTtZQUNwQixJQUFJLEVBQUUsRUFBRSxDQUFDO2dCQUNSLElBQUksSUFBSSxHQUFRLE1BQU0sSUFBQSwwQkFBZSxFQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLE9BQU8sR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUM7Z0JBQ3ZFLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQztvQkFDZCxJQUFJLEdBQUcsTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQzt3QkFDbkMsS0FBSyxFQUFFOzRCQUNOLEVBQUUsRUFBRSxFQUFFO3lCQUNOO3dCQUNELE9BQU8sRUFBRSxPQUFPO3FCQUNoQixDQUFDLENBQUM7b0JBQ0gsSUFBSSxJQUFJLEVBQUUsQ0FBQzt3QkFDVixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsT0FBTyxHQUFHLEVBQUUsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDO29CQUMvRCxDQUFDO29CQUNELEtBQUssQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7Z0JBQ2xCLENBQUM7cUJBQU0sQ0FBQztvQkFDUCxLQUFLLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO2dCQUNyQixDQUFDO1lBQ0YsQ0FBQztpQkFBTSxDQUFDO2dCQUNQLEtBQUssQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDbEIsQ0FBQztRQUNGLENBQUMsQ0FBQyxDQUNGLENBQUM7UUFDRixPQUFPLEtBQUssQ0FBQztJQUNkLENBQUM7U0FBTSxDQUFDO1FBQ1AsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ2YsQ0FBQztBQUNGLENBQUM7QUEvQkQsb0RBK0JDO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLGlCQUFpQixDQUN0QyxLQUF1QyxFQUN2QyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDM0MsQ0FBQztBQU5ELDhDQU1DO0FBRUQ7Ozs7OztHQU1HO0FBQ0ksS0FBSyxVQUFVLHdCQUF3QixDQUM3QyxLQUE4QyxFQUM5QyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxPQUFPLE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxnQkFBZ0IsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUNsRCxDQUFDO0FBTkQsNERBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsZ0JBQWdCLENBQ3JDLEtBQXNDLEVBQ3RDLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE9BQU8sTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUMxQyxDQUFDO0FBTkQsNENBTUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsY0FBYyxDQUNuQyxLQUFvQyxFQUNwQyxVQUFzQztJQUV0QyxJQUFJLE1BQU0sR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUMsaUJBQVEsQ0FBQztJQUNoRCxJQUFJLElBQUksR0FBRyxNQUFNLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDO1FBQ25DLEtBQUssRUFBRSxLQUFLLENBQUMsS0FBSztRQUNsQixJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7UUFDaEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDO1FBQ2pCLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxPQUFPLEdBQUcsSUFBSSxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQ25FLElBQUEsd0NBQWdDLEVBQUMsQ0FBQyxJQUFJLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQztJQUMxRCxDQUFDO0lBQ0QsT0FBTyxJQUFJLENBQUM7QUFDYixDQUFDO0FBZkQsd0NBZUM7QUFFRDs7Ozs7O0dBTUc7QUFDSSxLQUFLLFVBQVUsa0JBQWtCLENBQ3ZDLEtBQXdDLEVBQ3hDLFVBQXNDO0lBRXRDLElBQUksTUFBTSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxpQkFBUSxDQUFDO0lBQ2hELE1BQU0sTUFBTSxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDcEMsSUFBSSxLQUFLLEdBQUcsTUFBTSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQztRQUN0QyxLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7UUFDbEIsT0FBTyxFQUFFLE9BQU87S0FDaEIsQ0FBQyxDQUFDO0lBQ0gsS0FBSyxJQUFJLElBQUksSUFBSSxLQUFLLEVBQUUsQ0FBQztRQUN4QixJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7WUFDakIsSUFBQSwwQkFBZSxFQUFDLE9BQU8sRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLE9BQU8sR0FBRyxJQUFJLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDbkUsSUFBQSx3Q0FBZ0MsRUFBQyxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUMsQ0FBQyxDQUFDO1FBQzFELENBQUM7SUFDRixDQUFDO0lBQ0QsT0FBTyxLQUFLLENBQUM7QUFDZCxDQUFDO0FBakJELGdEQWlCQyJ9