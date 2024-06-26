"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcItemConfigParameterUpdateMany = exports.srvcItemConfigParameterUpdate = exports.srvcItemConfigParameterReadMany = exports.srvcItemConfigParameterReadFirstorThrow = exports.srvcItemConfigParameterReadFirst = exports.srvcItemConfigParameterReadManyById = exports.srvcItemConfigParameterReadById = exports.srvcItemConfigParameterRead = exports.srvcItemConfigParameterDeleteMany = exports.srvcItemConfigParameterDelete = exports.srvcItemConfigParameterCreateMany = exports.srvcItemConfigParameterCreate = exports.srvcItemConfigParameterCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//itemConfigParameter will have accurate data of
// ItemConfig: false
// Parameter: false
let include = {
    ItemConfiguration: true, //{cud}
    Parameter: {
        select: {
            id: true,
            name: true,
            type: true,
            value: true,
            vendorId: true,
        },
    }, //{cud}
};
function srvcItemConfigParameterCacheByObject(itemConfigParameters) {
    if (itemConfigParameters) {
        itemConfigParameters.map((e) => {
            if (e?.id) {
                prisma_1.mongo.itemConfigParameter
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((itemConfigParameter) => {
                    if (itemConfigParameter)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfigParameter_" + e.id, data: itemConfigParameter }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfigParameter_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcItemConfigParameterCacheByObject = srvcItemConfigParameterCacheByObject;
/**
 * Creates an itemConfigParameter and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigParameterCreateArgs} query - An object containing itemConfigParameter and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created itemConfigParameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcItemConfigParameterCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfigParameter = await client.itemConfigParameter.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfigParameter_" + itemConfigParameter.id, data: itemConfigParameter }]);
        (0, index_1.srvcParameterCacheByObject)([itemConfigParameter.Parameter]);
        (0, index_1.srvcItemConfigurationCacheByObject)([itemConfigParameter.ItemConfiguration]);
    }
    return itemConfigParameter;
}
exports.srvcItemConfigParameterCreate = srvcItemConfigParameterCreate;
/**
 * Creates an itemConfigParameter and an associated account in a database.
 *
 * @param {mongoPrisma.ItemConfigParameterCreateManyArgs} query - An object containing itemConfigParameter and account data.
 * @returns {Promise<Object>} - A Promise that resolves to the created itemConfigParameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcItemConfigParameterCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.itemConfigParameter.createMany(query);
    let where = query.data;
    let itemConfigParameters = await client.itemConfigParameter.findMany({
        where: where,
        include: include,
    });
    if (!prisma_1.mongo) {
        itemConfigParameters.map((itemConfigParameter) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfigParameter_" + itemConfigParameter.id, data: itemConfigParameter }]);
            (0, index_1.srvcParameterCacheByObject)([itemConfigParameter.Parameter]);
            (0, index_1.srvcItemConfigurationCacheByObject)([itemConfigParameter.ItemConfiguration]);
        });
    }
    return itemConfigParameters;
}
exports.srvcItemConfigParameterCreateMany = srvcItemConfigParameterCreateMany;
/**
 * Deletes an itemConfigParameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigParameterDeleteArgs} query - An object containing information related to the itemConfigParameter to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted itemConfigParameter if successful.
 * @throws {Error} - If the itemConfigParameter or associated entities are not found or the operation is not valid.
 */
async function srvcItemConfigParameterDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfigParameter = await client.itemConfigParameter.delete({
        where: query.where,
        include: include,
    });
    if (!prisma_1.mongo) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "itemConfigParameter_" + itemConfigParameter.id }]);
        (0, index_1.srvcParameterCacheByObject)([itemConfigParameter.Parameter]);
        (0, index_1.srvcItemConfigurationCacheByObject)([itemConfigParameter.ItemConfiguration]);
    }
    return itemConfigParameter;
}
exports.srvcItemConfigParameterDelete = srvcItemConfigParameterDelete;
/**
 * Deletes an itemConfigParameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ItemConfigParameterDeleteManyArgs} query - An object containing information related to the itemConfigParameter to be deleted.
 * @returns {Promise<Object>} - A Promise that resolves to the deleted itemConfigParameter if successful.
 * @throws {Error} - If the itemConfigParameter or associated entities are not found or the operation is not valid.
 */
async function srvcItemConfigParameterDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfigParameters = await client.itemConfigParameter.findMany({
        where: query.where,
        include: include,
    });
    await client.itemConfigParameter.deleteMany(query);
    if (!mongoTx) {
        itemConfigParameters.map((itemConfigParameter) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "itemConfigParameter_" + itemConfigParameter.id }]);
            (0, index_1.srvcParameterCacheByObject)([itemConfigParameter.Parameter]);
            (0, index_1.srvcItemConfigurationCacheByObject)([itemConfigParameter.ItemConfiguration]);
        });
    }
    return itemConfigParameters;
}
exports.srvcItemConfigParameterDeleteMany = srvcItemConfigParameterDeleteMany;
/**
 * Finds and retrieves an itemConfigParameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigParameterFindUniqueArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigParameterRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemConfigParameter.findUnique(query);
}
exports.srvcItemConfigParameterRead = srvcItemConfigParameterRead;
/**
 * Finds and retrieves an itemConfigParameter from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigParameterReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let itemConfigParameter = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "itemConfigParameter_" + id }]);
        if (!itemConfigParameter[0]) {
            itemConfigParameter = await client.itemConfigParameter.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (itemConfigParameter) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfigParameter_" + id, data: itemConfigParameter }]);
            }
            return itemConfigParameter;
        }
        else {
            if (itemConfigParameter[0]?.itemConfigurationId) {
                itemConfigParameter[0].ItemConfiguration = await (0, index_1.srvcItemConfigurationReadById)(itemConfigParameter[0]?.itemConfigurationId);
            }
            if (itemConfigParameter[0]?.parameterId) {
                itemConfigParameter[0].Parameter = await (0, index_1.srvcParameterReadById)(itemConfigParameter[0]?.parameterId);
            }
            return itemConfigParameter[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcItemConfigParameterReadById = srvcItemConfigParameterReadById;
/**
 * Finds and retrieves itemConfigParameters from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigParameterReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let itemConfigParameters = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let itemConfigParameter = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "itemConfigParameter_" + id }]);
                if (!itemConfigParameter[0]) {
                    itemConfigParameter = await client.itemConfigParameter.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (itemConfigParameter) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfigParameter_" + id, data: itemConfigParameter }]);
                    }
                    itemConfigParameters.push(itemConfigParameter);
                }
                else {
                    if (itemConfigParameter[0]?.itemConfigurationId) {
                        itemConfigParameter[0].ItemConfiguration = await (0, index_1.srvcItemConfigurationReadById)(itemConfigParameter[0]?.itemConfigurationId);
                    }
                    if (itemConfigParameter[0]?.parameterId) {
                        itemConfigParameter[0].Parameter = await (0, index_1.srvcParameterReadById)(itemConfigParameter[0]?.parameterId);
                    }
                    itemConfigParameters.push(itemConfigParameter[0]);
                }
            }
            else {
                itemConfigParameters.push(null);
            }
        }));
        return itemConfigParameters;
    }
    else {
        return [null];
    }
}
exports.srvcItemConfigParameterReadManyById = srvcItemConfigParameterReadManyById;
/**
 * Finds and retrieves first itemConfigParameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigParameterFindFirstArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigParameterReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemConfigParameter.findFirst(query);
}
exports.srvcItemConfigParameterReadFirst = srvcItemConfigParameterReadFirst;
/**
 * Finds and retrieves first itemConfigParameter from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ItemConfigParameterFindFirstOrThrowArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigParameterReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemConfigParameter.findFirstOrThrow(query);
}
exports.srvcItemConfigParameterReadFirstorThrow = srvcItemConfigParameterReadFirstorThrow;
/**
 * Finds and retrieves itemConfigParameters from a database based on specified criteria.
 *
 * @param {mongoPrisma.ItemConfigParameterFindManyArgs} query - An object containing search criteria and options for itemConfigParameter retrieval.
 * @returns {Promise<Object[]>} - A Promise that resolves to an array of itemConfigParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcItemConfigParameterReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.itemConfigParameter.findMany(query);
}
exports.srvcItemConfigParameterReadMany = srvcItemConfigParameterReadMany;
/**
 * Updates a itemConfigParameter in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigParameterUpdateArgs} query - An object containing information for updating the itemConfigParameter.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemConfigParameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcItemConfigParameterUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfigParameter = await client.itemConfigParameter.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfigParameter_" + itemConfigParameter.id, data: itemConfigParameter }]);
        (0, index_1.srvcParameterCacheByObject)([itemConfigParameter.Parameter]);
        (0, index_1.srvcItemConfigurationCacheByObject)([itemConfigParameter.ItemConfiguration]);
    }
    return itemConfigParameter;
}
exports.srvcItemConfigParameterUpdate = srvcItemConfigParameterUpdate;
/**
 * Updates itemConfigParameters in a database based on the provided data.
 *
 * @param {mongoPrisma.ItemConfigParameterUpdateManyArgs} query - An object containing information for updating the itemConfigParameter.
 * @returns {Promise<Object>} - A Promise that resolves to the updated itemConfigParameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcItemConfigParameterUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.itemConfigParameter.updateMany(query);
    let itemConfigParameters = await client.itemConfigParameter.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        itemConfigParameters.map((itemConfigParameter) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "itemConfigParameter_" + itemConfigParameter.id, data: itemConfigParameter }]);
            (0, index_1.srvcParameterCacheByObject)([itemConfigParameter.Parameter]);
            (0, index_1.srvcItemConfigurationCacheByObject)([itemConfigParameter.ItemConfiguration]);
        });
    }
    return itemConfigParameters;
}
exports.srvcItemConfigParameterUpdateMany = srvcItemConfigParameterUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtQ29uZmlnUGFyYW1ldGVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1pdGVtQ29uZmlnUGFyYW1ldGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQU9pQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBd0JsQyxnREFBZ0Q7QUFDaEQsb0JBQW9CO0FBQ3BCLG1CQUFtQjtBQUVuQixJQUFJLE9BQU8sR0FBRztJQUNiLGlCQUFpQixFQUFFLElBQUksRUFBRSxPQUFPO0lBQ2hDLFNBQVMsRUFBRTtRQUNWLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixJQUFJLEVBQUUsSUFBSTtZQUNWLEtBQUssRUFBRSxJQUFJO1lBQ1gsUUFBUSxFQUFFLElBQUk7U0FDZDtLQUNELEVBQUUsT0FBTztDQUNWLENBQUM7QUFFRixTQUFnQixvQ0FBb0MsQ0FBQyxvQkFBeUI7SUFDN0UsSUFBSSxvQkFBb0IsRUFBRSxDQUFDO1FBQzFCLG9CQUFvQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ25DLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxtQkFBbUI7cUJBQ3ZCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLG1CQUFtQixFQUFFLEVBQUU7b0JBQzdCLElBQUksbUJBQW1CO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxzQkFBc0IsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxtQkFBbUIsRUFBRSxDQUFDLENBQUMsQ0FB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