"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActionTemplateParameterUpdateMany = exports.srvcActionTemplateParameterUpdate = exports.srvcActionTemplateParameterReadMany = exports.srvcActionTemplateParameterReadFirstorThrow = exports.srvcActionTemplateParameterReadFirst = exports.srvcActionTemplateParameterReadManyById = exports.srvcActionTemplateParameterReadById = exports.srvcActionTemplateParameterRead = exports.srvcActionTemplateParameterDeleteMany = exports.srvcActionTemplateParameterDelete = exports.srvcActionTemplateParameterCreateMany = exports.srvcActionTemplateParameterCreate = exports.srvcActionTemplateParameterCacheByObject = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//actionTemplateParameter will have accurate data of
// Notifications:
let include = {
    Parameter: index_1.parameterInclude, //cud
    ActionTemplate: index_1.actionTemplateInclude,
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpb25UZW1wbGF0ZVBhcmFtZXRlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWN0aW9uVGVtcGxhdGVQYXJhbWV0ZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBQWtNO0FBRWxNLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUE2QmxDLG9EQUFvRDtBQUNwRCxpQkFBaUI7QUFFakIsSUFBSSxPQUFPLEdBQUc7SUFDYixTQUFTLEVBQUUsd0JBQWdCLEVBQUUsS0FBSztJQUNsQyxjQUFjLEVBQUUsNkJBQXFCO0NBQ3JDLENBQUM7QUFFRixTQUFnQix3Q0FBd0MsQ0FBQyx3QkFBK0I7SUFDdkYsSUFBSSx3QkFBd0IsRUFBRSxDQUFDO1FBQzlCLHdCQUF3QixDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQU0sRUFBRSxFQUFFO1lBQ3ZDLElBQUksQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDO2dCQUNYLGNBQUssQ0FBQyx1QkFBdUI7cUJBQzNCLFVBQVUsQ0FBQztvQkFDWCxLQUFLLEVBQUU7d0JBQ04sRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFO3FCQUNSO29CQUNELE9BQU8sRUFBRSxPQUFPO2lCQUNoQixDQUFDO3FCQUNELElBQUksQ0FBQyxDQUFDLHVCQUF1QixFQUFFLEVBQUU7b0JBQ2pDLElBQUksdUJBQXVCO3dCQUFFLElBQUEsMEJBQWUsRUFBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSwwQkFBMEIsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLElBQUksRUFBRSx1QkFBdUIsRUFBRSxDQUFDLENBQUMsQ0FBQzs7d0JBQzlILElBQUEsMEJBQWUsRUFBQyxRQUFRLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSwwQkFBMEIsR0FBRyxDQUFDLENBQUMsRUFBRSxFQUFFLENBQUMsQ0FBQyxDQUFDO2dCQUM5RSxDQUFDLENBQUMsQ0FBQztZQUNMLENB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