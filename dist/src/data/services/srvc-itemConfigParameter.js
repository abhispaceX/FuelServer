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
    ItemConfiguration: true,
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
    itemConfigParameter[0].ItemConfiguration = await (0, index_1.srvcItemConfigurationReadById)(itemConfigParameter.itemConfigurationId);
    itemConfigParameter[0].Parameter = await (0, index_1.srvcParameterReadById)(itemConfigParameter.parameterId);
    return itemConfigParameter[0];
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
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let itemConfigParameters = [];
    await Promise.all(ids.map(async (id) => {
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
            itemConfigParameter[0].ItemConfiguration = await (0, index_1.srvcItemConfigurationReadById)(itemConfigParameter.itemConfigurationId);
            itemConfigParameter[0].Parameter = await (0, index_1.srvcParameterReadById)(itemConfigParameter.parameterId);
            itemConfigParameters.push(itemConfigParameter[0]);
        }
    }));
    return itemConfigParameters;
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1pdGVtQ29uZmlnUGFyYW1ldGVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2RhdGEvc2VydmljZXMvc3J2Yy1pdGVtQ29uZmlnUGFyYW1ldGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQU1pQjtBQUVqQixrREFBc0Q7QUFDdEQsc0NBQWtDO0FBR2xDLGdEQUFnRDtBQUNoRCxvQkFBb0I7QUFDcEIsbUJBQW1CO0FBRW5CLElBQUksT0FBTyxHQUFHO0lBQ2IsaUJBQWlCLEVBQUUsSUFBSTtJQUN2QixTQUFTLEVBQUUsSUFBSSxFQUFFLE9BQU87Q0FDeEIsQ0FBQztBQUVGLFNBQWdCLG9DQUFvQyxDQUFDLG9CQUF5QjtJQUM3RSxJQUFJLG9CQUFvQixFQUFFO1FBQ3pCLG9CQUFvQixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ25DLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRTtnQkFDVixjQUFLLENBQUMsbUJBQW1CO3FCQUN2QixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyxtQkFBbUIsRUFBRSxFQUFFO29CQUM3QixJQUFJLG1CQUFtQjt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxJQUFJLEVBQUUsbUJBQW1CLEVBQUUsQ0FBQyxDQUFDLENBQUM7O3dCQUN6RixJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENBQUMsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDaEQsQ0FBQyxDQUFDLENBQUM7YUFDSjtRQUNGLENBQUMsQ0FBQyxDQUFDO0tBQ0g7QUFDRixDQUFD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