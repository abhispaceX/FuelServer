"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActionTemplateParameterUpdateMany = exports.srvcActionTemplateParameterUpdate = exports.srvcActionTemplateParameterReadMany = exports.srvcActionTemplateParameterReadFirstorThrow = exports.srvcActionTemplateParameterReadFirst = exports.srvcActionTemplateParameterReadManyById = exports.srvcActionTemplateParameterReadById = exports.srvcActionTemplateParameterRead = exports.srvcActionTemplateParameterDeleteMany = exports.srvcActionTemplateParameterDelete = exports.srvcActionTemplateParameterCreateMany = exports.srvcActionTemplateParameterCreate = exports.srvcActionTemplateParameterCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//actionTemplateParameter will have accurate data of
// Notifications:
let include = {
    Parameter: {
        select: {
            id: true,
            name: true,
            type: true,
            value: true,
            vendorId: true,
        },
    }, //cud
    ActionTemplate: {
        select: {
            id: true,
            name: true,
            messagingPolicyId: true,
            itemId: true,
        },
    },
};
function srvcActionTemplateParameterCacheByObject(actionTemplateParameters) {
    if (actionTemplateParameters) {
        actionTemplateParameters.map((e) => {
            if (e?.id) {
                prisma_1.mongo.actionTemplateParameter
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((actionTemplateParameter) => {
                    if (actionTemplateParameter)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplateParameter_" + e.id, data: actionTemplateParameter }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "actionTemplateParameter_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcActionTemplateParameterCacheByObject = srvcActionTemplateParameterCacheByObject;
/**
 * Creates an actionTemplateParameter and an associated account in a database.
 *
 * @param {mongoPrisma.ActionTemplateParameterCreateArgs} query - An object containing actionTemplateParameter and account data.
 * @returns {Promise<srvcActionTemplateParameterCreateType>} - A Promise that resolves to the created actionTemplateParameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActionTemplateParameterCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let actionTemplateParameter = await client.actionTemplateParameter.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplateParameter_" + actionTemplateParameter.id, data: actionTemplateParameter }]);
        (0, index_1.srvcParameterCacheByObject)([actionTemplateParameter.Parameter]);
        (0, index_1.srvcActionTemplateCacheByObject)([actionTemplateParameter.ActionTemplate]);
    }
    return actionTemplateParameter;
}
exports.srvcActionTemplateParameterCreate = srvcActionTemplateParameterCreate;
/**
 * Creates an actionTemplateParameter and an associated account in a database.
 *
 * @param {mongoPrisma.ActionTemplateParameterCreateManyArgs} query - An object containing actionTemplateParameter and account data.
 * @returns {Promise<srvcActionTemplateParameterCreateManyType>} - A Promise that resolves to the created actionTemplateParameter.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActionTemplateParameterCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.actionTemplateParameter.createMany(query);
    let where = query.data;
    let actionTemplateParameters = await client.actionTemplateParameter.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        actionTemplateParameters.map((actionTemplateParameter) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplateParameter_" + actionTemplateParameter.id, data: actionTemplateParameter }]);
            (0, index_1.srvcParameterCacheByObject)([actionTemplateParameter.Parameter]);
            (0, index_1.srvcActionTemplateCacheByObject)([actionTemplateParameter.ActionTemplate]);
        });
    }
    return actionTemplateParameters;
}
exports.srvcActionTemplateParameterCreateMany = srvcActionTemplateParameterCreateMany;
/**
 * Deletes an actionTemplateParameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionTemplateParameterDeleteArgs} query - An object containing information related to the actionTemplateParameter to be deleted.
 * @returns {Promise<srvcActionTemplateParameterDeleteType>} - A Promise that resolves to the deleted actionTemplateParameter if successful.
 * @throws {Error} - If the actionTemplateParameter or associated entities are not found or the operation is not valid.
 */
async function srvcActionTemplateParameterDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let actionTemplateParameter = await client.actionTemplateParameter.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "actionTemplateParameter_" + actionTemplateParameter.id }]);
        (0, index_1.srvcParameterCacheByObject)([actionTemplateParameter.Parameter]);
        (0, index_1.srvcActionTemplateCacheByObject)([actionTemplateParameter.ActionTemplate]);
    }
    return actionTemplateParameter;
}
exports.srvcActionTemplateParameterDelete = srvcActionTemplateParameterDelete;
/**
 * Deletes an actionTemplateParameter, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionTemplateParameterDeleteManyArgs} query - An object containing information related to the actionTemplateParameter to be deleted.
 * @returns {Promise<srvcActionTemplateParameterDeleteManyType>} - A Promise that resolves to the deleted actionTemplateParameter if successful.
 * @throws {Error} - If the actionTemplateParameter or associated entities are not found or the operation is not valid.
 */
async function srvcActionTemplateParameterDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let actionTemplateParameters = await client.actionTemplateParameter.findMany({
        where: query.where,
        include: include,
    });
    await client.actionTemplateParameter.deleteMany(query);
    if (!mongoTx) {
        actionTemplateParameters.map((actionTemplateParameter) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "actionTemplateParameter_" + actionTemplateParameter.id }]);
            (0, index_1.srvcParameterCacheByObject)([actionTemplateParameter.Parameter]);
            (0, index_1.srvcActionTemplateCacheByObject)([actionTemplateParameter.ActionTemplate]);
        });
    }
    return actionTemplateParameters;
}
exports.srvcActionTemplateParameterDeleteMany = srvcActionTemplateParameterDeleteMany;
/**
 * Finds and retrieves an actionTemplateParameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateParameterFindUniqueArgs} query - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateParameterRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.actionTemplateParameter.findUnique(query);
}
exports.srvcActionTemplateParameterRead = srvcActionTemplateParameterRead;
/**
 * Finds and retrieves an actionTemplateParameter from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadByIdType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateParameterReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let actionTemplateParameter = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "actionTemplateParameter_" + id }]);
        if (!actionTemplateParameter[0]) {
            actionTemplateParameter = await client.actionTemplateParameter.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (actionTemplateParameter) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplateParameter_" + id, data: actionTemplateParameter }]);
            }
            return actionTemplateParameter;
        }
        else {
            return actionTemplateParameter[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcActionTemplateParameterReadById = srvcActionTemplateParameterReadById;
/**
 * Finds and retrieves actionTemplateParameters from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadManyByIdType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateParameterReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let actionTemplateParameters = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let actionTemplateParameter = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "actionTemplateParameter_" + id }]);
                if (!actionTemplateParameter[0]) {
                    actionTemplateParameter = await client.actionTemplateParameter.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (actionTemplateParameter) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplateParameter_" + id, data: actionTemplateParameter }]);
                    }
                    actionTemplateParameters.push(actionTemplateParameter);
                }
                else {
                    actionTemplateParameters.push(actionTemplateParameter[0]);
                }
            }
            else {
                actionTemplateParameters.push(null);
            }
        }));
        return actionTemplateParameters;
    }
    else {
        return [null];
    }
}
exports.srvcActionTemplateParameterReadManyById = srvcActionTemplateParameterReadManyById;
/**
 * Finds and retrieves first actionTemplateParameter from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateParameterFindFirstArgs} query - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadFirstType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateParameterReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.actionTemplateParameter.findFirst(query);
}
exports.srvcActionTemplateParameterReadFirst = srvcActionTemplateParameterReadFirst;
/**
 * Finds and retrieves first actionTemplateParameter from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ActionTemplateParameterFindFirstOrThrowArgs} query - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadFirstorThrowType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateParameterReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.actionTemplateParameter.findFirstOrThrow(query);
}
exports.srvcActionTemplateParameterReadFirstorThrow = srvcActionTemplateParameterReadFirstorThrow;
/**
 * Finds and retrieves actionTemplateParameters from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateParameterFindManyArgs} query - An object containing search criteria and options for actionTemplateParameter retrieval.
 * @returns {Promise<srvcActionTemplateParameterReadManyType>} - A Promise that resolves to an array of actionTemplateParameters that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateParameterReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.actionTemplateParameter.findMany(query);
}
exports.srvcActionTemplateParameterReadMany = srvcActionTemplateParameterReadMany;
/**
 * Updates a actionTemplateParameter in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionTemplateParameterUpdateArgs} query - An object containing information for updating the actionTemplateParameter.
 * @returns {Promise<srvcActionTemplateParameterUpdateType>} - A Promise that resolves to the updated actionTemplateParameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActionTemplateParameterUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let actionTemplateParameter = await client.actionTemplateParameter.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplateParameter_" + actionTemplateParameter.id, data: actionTemplateParameter }]);
        (0, index_1.srvcParameterCacheByObject)([actionTemplateParameter.Parameter]);
        (0, index_1.srvcActionTemplateCacheByObject)([actionTemplateParameter.ActionTemplate]);
    }
    return actionTemplateParameter;
}
exports.srvcActionTemplateParameterUpdate = srvcActionTemplateParameterUpdate;
/**
 * Updates actionTemplateParameters in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionTemplateParameterUpdateManyArgs} query - An object containing information for updating the actionTemplateParameter.
 * @returns {Promise<srvcActionTemplateParameterUpdateManyType>} - A Promise that resolves to the updated actionTemplateParameter if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActionTemplateParameterUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.actionTemplateParameter.updateMany(query);
    let actionTemplateParameters = await client.actionTemplateParameter.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        actionTemplateParameters.map((actionTemplateParameter) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplateParameter_" + actionTemplateParameter.id, data: actionTemplateParameter }]);
            (0, index_1.srvcParameterCacheByObject)([actionTemplateParameter.Parameter]);
            (0, index_1.srvcActionTemplateCacheByObject)([actionTemplateParameter.ActionTemplate]);
        });
    }
    return actionTemplateParameters;
}
exports.srvcActionTemplateParameterUpdateMany = srvcActionTemplateParameterUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpb25UZW1wbGF0ZVBhcmFtZXRlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWN0aW9uVGVtcGxhdGVQYXJhbWV0ZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBQXlKO0FBRXpKLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUE2QmxDLG9EQUFvRDtBQUNwRCxpQkFBaUI7QUFFakIsSUFBSSxPQUFPLEdBQUc7SUFDYixTQUFTLEVBQUU7UUFDVixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsSUFBSSxFQUFFLElBQUk7WUFDVixLQUFLLEVBQUUsSUFBSTtZQUNYLFFBQVEsRUFBRSxJQUFJO1NBQ2Q7S0FDRCxFQUFFLEtBQUs7SUFDUixjQUFjLEVBQUU7UUFDZixNQUFNLEVBQUU7WUFDUCxFQUFFLEVBQUUsSUFBSTtZQUNSLElBQUksRUFBRSxJQUFJO1lBQ1YsaUJBQWlCLEVBQUUsSUFBSTtZQUN2QixNQUFNLEVBQUUsSUFBSTtTQUNaO0tBQ0Q7Q0FDRCxDQUFDO0FBRUYsU0FBZ0Isd0NBQXdDLENBQUMsd0JBQStCO0lBQ3ZGLElBQUksd0JBQXdCLEVBQUUsQ0FBQztRQUM5Qix3QkFBd0IsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFNLEVBQUUsRUFBRTtZQUN2QyxJQUFJLENBQUMsRUFBRSxFQUFFLEVBQUUsQ0FBQztnQkFDWCxjQUFLLENBQUMsdUJBQXVCO3FCQUMzQixVQUFVLENBQUM7b0JBQ1gsS0FBSyxFQUFFO3dCQUNOLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDUjtvQkFDRCxPQUFPLEVBQUUsT0FBTztpQkFDaEIsQ0FBQztxQkFDRCxJQUFJLENBQUMsQ0FBQyx1QkFBdUIsRUFBRSxFQUFFO29CQUNqQyxJQUFJLHVCQUF1Qjt3QkFBRSxJQUFBLDBCQUFlLEVBQUMsT0FBTyxFQUFFLENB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