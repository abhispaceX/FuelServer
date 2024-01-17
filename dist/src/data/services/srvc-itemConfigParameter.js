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
    Parameter: true, //{cud}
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
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id, data: itemConfigParameter }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: e.id }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: itemConfigParameter.id, data: itemConfigParameter }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: itemConfigParameter.id, data: itemConfigParameter }]);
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
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: itemConfigParameter.id }]);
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
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: itemConfigParameter.id }]);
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
        let itemConfigParameter = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
        if (!itemConfigParameter[0]) {
            itemConfigParameter = await client.itemConfigParameter.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (itemConfigParameter) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: itemConfigParameter }]);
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
                let itemConfigParameter = await (0, mw_cache_1.handleCacheData)("Read", [{ key: id }]);
                if (!itemConfigParameter[0]) {
                    itemConfigParameter = await client.itemConfigParameter.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (itemConfigParameter) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: id, data: itemConfigParameter }]);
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
        (0, mw_cache_1.handleCacheData)("Write", [{ key: itemConfigParameter.id, data: itemConfigParameter }]);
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
            (0, mw_cache_1.handleCacheData)("Write", [{ key: itemConfigParameter.id, data: itemConfigParameter }]);
            (0, index_1.srvcParameterCacheByObject)([itemConfigParameter.Parameter]);
            (0, index_1.srvcItemConfigurationCacheByObject)([itemConfigParameter.ItemConfiguration]);
        });
    }
    return itemConfigParameters;
}
exports.srvcItemConfigParameterUpdateMany = srvcItemConfigParameterUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtQ29uZmlnUGFyYW1ldGVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1pdGVtQ29uZmlnUGFyYW1ldGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQU1pQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBR2xDLGdEQUFnRDtBQUNoRCxvQkFBb0I7QUFDcEIsbUJBQW1CO0FBRW5CLElBQUksT0FBTyxHQUFHO0lBQ2IsaUJBQWlCLEVBQUUsSUFBSSxFQUFFLE9BQU87SUFDaEMsU0FBUyxFQUFFLElBQUksRUFBRSxPQUFPO0NBQ3hCLENBQUM7QUFFRixTQUFnQixvQ0FBb0MsQ0FBQyxvQkFBeUI7SUFDN0UsSUFBSSxvQkFBb0IsRUFBRSxDQUFDO1FBQzFCLG9CQUFvQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ25DLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyxtQkFBbUI7cUJBQ3ZCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLG1CQUFtQixFQUFFLEVBQUU7b0JBQzdCLElBQUksbUJBQW1CO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSxtQkFBbUIsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQ3pGLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUNoRCxDQUFDLENBQUMsQ0FBQztZQUNMLENBQUM7UUFDRixDQUFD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