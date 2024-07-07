"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActionTemplateUpdateMany = exports.srvcActionTemplateUpdate = exports.srvcActionTemplateReadMany = exports.srvcActionTemplateReadFirstorThrow = exports.srvcActionTemplateReadFirst = exports.srvcActionTemplateReadManyById = exports.srvcActionTemplateReadById = exports.srvcActionTemplateRead = exports.srvcActionTemplateDeleteMany = exports.srvcActionTemplateDelete = exports.srvcActionTemplateCreateMany = exports.srvcActionTemplateCreate = exports.srvcActionTemplateCacheByObject = exports.srvcActionTemplateCache = exports.actionTemplateInclude = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
exports.actionTemplateInclude = {
    select: {
        id: true,
        name: true,
        messagingPolicyId: true,
        itemId: true,
    },
};
//actionTemplate will have accurate data of
// Notifications:
let include = {
    MessagingPolicy: index_1.messagingPolicyInclude, //cud
    Item: index_1.itemInclude,
    ActionTemplateParameters: true,
};
function srvcActionTemplateCache(data, operation) {
    if ((data && operation === "CREATE") || operation === "CREATE_MANY") {
        (0, index_1.srvcItemCacheByObject)([data.item]);
        (0, index_1.srvcMessagingPolicyCacheByObject)([data.messagingPolicy]);
    }
    if (data && (operation === "UPDATE" || operation === "UPDATE_MANY")) {
        (0, index_1.srvcItemCacheByObject)([data.item]);
        (0, index_1.srvcMessagingPolicyCacheByObject)([data.messagingPolicy]);
    }
}
exports.srvcActionTemplateCache = srvcActionTemplateCache;
function srvcActionTemplateCacheByObject(actionTemplates) {
    if (actionTemplates) {
        actionTemplates.map((e) => {
            if (e?.id) {
                prisma_1.mongo.actionTemplate
                    .findUnique({
                    where: {
                        id: e.id,
                    },
                    include: include,
                })
                    .then((actionTemplate) => {
                    if (actionTemplate)
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplate_" + e.id, data: actionTemplate }]);
                    else
                        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "actionTemplate_" + e.id }]);
                });
            }
        });
    }
}
exports.srvcActionTemplateCacheByObject = srvcActionTemplateCacheByObject;
/**
 * Creates an actionTemplate and an associated account in a database.
 *
 * @param {mongoPrisma.ActionTemplateCreateArgs} query - An object containing actionTemplate and account data.
 * @returns {Promise<srvcActionTemplateCreateType>} - A Promise that resolves to the created actionTemplate.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActionTemplateCreate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let actionTemplate = await client.actionTemplate.create({
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplate_" + actionTemplate.id, data: actionTemplate }]);
        (0, index_1.srvcMessagingPolicyCacheByObject)([actionTemplate.MessagingPolicy]);
        (0, index_1.srvcItemCacheByObject)([actionTemplate.Item]);
    }
    return actionTemplate;
}
exports.srvcActionTemplateCreate = srvcActionTemplateCreate;
/**
 * Creates an actionTemplate and an associated account in a database.
 *
 * @param {mongoPrisma.ActionTemplateCreateManyArgs} query - An object containing actionTemplate and account data.
 * @returns {Promise<srvcActionTemplateCreateManyType>} - A Promise that resolves to the created actionTemplate.
 * @throws {Error} - If an error occurs during the creation process.
 */
async function srvcActionTemplateCreateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.actionTemplate.createMany(query);
    let where = query.data;
    let actionTemplates = await client.actionTemplate.findMany({
        where: where,
        include: include,
    });
    if (!mongoTx) {
        actionTemplates.map((actionTemplate) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplate_" + actionTemplate.id, data: actionTemplate }]);
            (0, index_1.srvcMessagingPolicyCacheByObject)([actionTemplate.MessagingPolicy]);
            (0, index_1.srvcItemCacheByObject)([actionTemplate.Item]);
        });
    }
    return actionTemplates;
}
exports.srvcActionTemplateCreateMany = srvcActionTemplateCreateMany;
/**
 * Deletes an actionTemplate, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionTemplateDeleteArgs} query - An object containing information related to the actionTemplate to be deleted.
 * @returns {Promise<srvcActionTemplateDeleteType>} - A Promise that resolves to the deleted actionTemplate if successful.
 * @throws {Error} - If the actionTemplate or associated entities are not found or the operation is not valid.
 */
async function srvcActionTemplateDelete(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let actionTemplate = await client.actionTemplate.delete({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Delete", [{ key: "actionTemplate_" + actionTemplate.id }]);
        (0, index_1.srvcActionTemplateParameterCacheByObject)(actionTemplate.ActionTemplateParameters);
        (0, index_1.srvcMessagingPolicyCacheByObject)([actionTemplate.MessagingPolicy]);
        (0, index_1.srvcItemCacheByObject)([actionTemplate.Item]);
    }
    return actionTemplate;
}
exports.srvcActionTemplateDelete = srvcActionTemplateDelete;
/**
 * Deletes an actionTemplate, its associated accounts, vendors, and projects from the database.
 *
 * @param {mongoPrisma.ActionTemplateDeleteManyArgs} query - An object containing information related to the actionTemplate to be deleted.
 * @returns {Promise<srvcActionTemplateDeleteManyType>} - A Promise that resolves to the deleted actionTemplate if successful.
 * @throws {Error} - If the actionTemplate or associated entities are not found or the operation is not valid.
 */
async function srvcActionTemplateDeleteMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let actionTemplates = await client.actionTemplate.findMany({
        where: query.where,
        include: include,
    });
    await client.actionTemplate.deleteMany(query);
    if (!mongoTx) {
        actionTemplates.map((actionTemplate) => {
            (0, mw_cache_1.handleCacheData)("Delete", [{ key: "actionTemplate_" + actionTemplate.id }]);
            (0, index_1.srvcActionTemplateParameterCacheByObject)(actionTemplate.ActionTemplateParameters);
            (0, index_1.srvcMessagingPolicyCacheByObject)([actionTemplate.MessagingPolicy]);
            (0, index_1.srvcItemCacheByObject)([actionTemplate.Item]);
        });
    }
    return actionTemplates;
}
exports.srvcActionTemplateDeleteMany = srvcActionTemplateDeleteMany;
/**
 * Finds and retrieves an actionTemplate from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateFindUniqueArgs} query - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateRead(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.actionTemplate.findUnique(query);
}
exports.srvcActionTemplateRead = srvcActionTemplateRead;
/**
 * Finds and retrieves an actionTemplate from a database based on its ID.
 *
 * @param {string} id - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadByIdType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateReadById(id, mongoTx) {
    if (id) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let actionTemplate = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "actionTemplate_" + id }]);
        if (!actionTemplate[0]) {
            actionTemplate = await client.actionTemplate.findUnique({
                where: {
                    id: id,
                },
                include: include,
            });
            if (actionTemplate) {
                (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplate_" + id, data: actionTemplate }]);
            }
            return actionTemplate;
        }
        else {
            return actionTemplate[0];
        }
    }
    else {
        return null;
    }
}
exports.srvcActionTemplateReadById = srvcActionTemplateReadById;
/**
 * Finds and retrieves actionTemplates from a database based on its ID.
 *
 * @param {string[]} ids - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadManyByIdType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateReadManyById(ids, mongoTx) {
    if (ids && ids.length > 0) {
        let client = mongoTx ? mongoTx : prisma_1.mongo;
        let actionTemplates = [];
        await Promise.all(ids.map(async (id) => {
            if (id) {
                let actionTemplate = await (0, mw_cache_1.handleCacheData)("Read", [{ key: "actionTemplate_" + id }]);
                if (!actionTemplate[0]) {
                    actionTemplate = await client.actionTemplate.findUnique({
                        where: {
                            id: id,
                        },
                        include: include,
                    });
                    if (actionTemplate) {
                        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplate_" + id, data: actionTemplate }]);
                    }
                    actionTemplates.push(actionTemplate);
                }
                else {
                    actionTemplates.push(actionTemplate[0]);
                }
            }
            else {
                actionTemplates.push(null);
            }
        }));
        return actionTemplates;
    }
    else {
        return [null];
    }
}
exports.srvcActionTemplateReadManyById = srvcActionTemplateReadManyById;
/**
 * Finds and retrieves first actionTemplate from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateFindFirstArgs} query - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadFirstType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateReadFirst(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.actionTemplate.findFirst(query);
}
exports.srvcActionTemplateReadFirst = srvcActionTemplateReadFirst;
/**
 * Finds and retrieves first actionTemplate from a database based on specified criteria, if doesn't exist throws an error.
 *
 * @param {mongoPrisma.ActionTemplateFindFirstOrThrowArgs} query - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadFirstorThrowType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateReadFirstorThrow(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.actionTemplate.findFirstOrThrow(query);
}
exports.srvcActionTemplateReadFirstorThrow = srvcActionTemplateReadFirstorThrow;
/**
 * Finds and retrieves actionTemplates from a database based on specified criteria.
 *
 * @param {mongoPrisma.ActionTemplateFindManyArgs} query - An object containing search criteria and options for actionTemplate retrieval.
 * @returns {Promise<srvcActionTemplateReadManyType>} - A Promise that resolves to an array of actionTemplates that match the criteria.
 * @throws {Error} - If an error occurs during the search process.
 */
async function srvcActionTemplateReadMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    return await client.actionTemplate.findMany(query);
}
exports.srvcActionTemplateReadMany = srvcActionTemplateReadMany;
/**
 * Updates a actionTemplate in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionTemplateUpdateArgs} query - An object containing information for updating the actionTemplate.
 * @returns {Promise<srvcActionTemplateUpdateType>} - A Promise that resolves to the updated actionTemplate if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActionTemplateUpdate(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    let actionTemplate = await client.actionTemplate.update({
        where: query.where,
        data: query.data,
        include: include,
    });
    if (!mongoTx) {
        (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplate_" + actionTemplate.id, data: actionTemplate }]);
        (0, index_1.srvcMessagingPolicyCacheByObject)([actionTemplate.MessagingPolicy]);
        (0, index_1.srvcItemCacheByObject)([actionTemplate.Item]);
    }
    return actionTemplate;
}
exports.srvcActionTemplateUpdate = srvcActionTemplateUpdate;
/**
 * Updates actionTemplates in a database based on the provided data.
 *
 * @param {mongoPrisma.ActionTemplateUpdateManyArgs} query - An object containing information for updating the actionTemplate.
 * @returns {Promise<srvcActionTemplateUpdateManyType>} - A Promise that resolves to the updated actionTemplate if successful.
 * @throws {Error} - If an error occurs during the update process.
 */
async function srvcActionTemplateUpdateMany(query, mongoTx) {
    let client = mongoTx ? mongoTx : prisma_1.mongo;
    await client.actionTemplate.updateMany(query);
    let actionTemplates = await client.actionTemplate.findMany({
        where: query.where,
        include: include,
    });
    if (!mongoTx) {
        actionTemplates.map((actionTemplate) => {
            (0, mw_cache_1.handleCacheData)("Write", [{ key: "actionTemplate_" + actionTemplate.id, data: actionTemplate }]);
            (0, index_1.srvcMessagingPolicyCacheByObject)([actionTemplate.MessagingPolicy]);
            (0, index_1.srvcItemCacheByObject)([actionTemplate.Item]);
        });
    }
    return actionTemplates;
}
exports.srvcActionTemplateUpdateMany = srvcActionTemplateUpdateMany;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpb25UZW1wbGF0ZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL3NlcnZpY2VzL3NydmMtYWN0aW9uVGVtcGxhdGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBVWlCO0FBRWpCLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUFTckIsUUFBQSxxQkFBcUIsR0FBRztJQUNwQyxNQUFNLEVBQUU7UUFDUCxFQUFFLEVBQUUsSUFBSTtRQUNSLElBQUksRUFBRSxJQUFJO1FBQ1YsaUJBQWlCLEVBQUUsSUFBSTtRQUN2QixNQUFNLEVBQUUsSUFBSTtLQUNaO0NBQ0QsQ0FBQztBQWlDRiwyQ0FBMkM7QUFDM0MsaUJBQWlCO0FBRWpCLElBQUksT0FBTyxHQUFHO0lBQ2IsZUFBZSxFQUFFLDhCQUFzQixFQUFFLEtBQUs7SUFDOUMsSUFBSSxFQUFFLG1CQUFXO0lBQ2pCLHdCQUF3QixFQUFFLElBQUk7Q0FDOUIsQ0FBQztBQUVGLFNBQWdCLHVCQUF1QixDQUFDLElBQVMsRUFBRSxTQUF3QjtJQUMxRSxJQUFJLENBQUMsSUFBSSxJQUFJLFNBQVMsS0FBSyxRQUFRLENBQUMsSUFBSSxTQUFTLEtBQUssYUFBYSxFQUFFLENBQUM7UUFDckUsSUFBQSw2QkFBcUIsRUFBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUFDO1FBQ25DLElBQUEsd0NBQWdDLEVBQUMsQ0FBQyxJQUFJLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQztJQUMxRCxDQUFDO0lBQ0QsSUFBSSxJQUFJLElBQUksQ0FBQyxTQUFTLEtBQUssUUFBUSxJQUFJLFNBQVMsS0FBSyxhQUFhLENBQUMsRUFBRSxDQUFDO1FBQ3JFLElBQUEsNkJBQXFCLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztRQUNuQyxJQUFBLHdDQUFnQyxFQUFDLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxDQUFDLENBQUM7SUFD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