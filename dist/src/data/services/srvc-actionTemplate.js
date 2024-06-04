"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.srvcActionTemplateUpdateMany = exports.srvcActionTemplateUpdate = exports.srvcActionTemplateReadMany = exports.srvcActionTemplateReadFirstorThrow = exports.srvcActionTemplateReadFirst = exports.srvcActionTemplateReadManyById = exports.srvcActionTemplateReadById = exports.srvcActionTemplateRead = exports.srvcActionTemplateDeleteMany = exports.srvcActionTemplateDelete = exports.srvcActionTemplateCreateMany = exports.srvcActionTemplateCreate = exports.srvcActionTemplateCacheByObject = exports.srvcActionTemplateCache = void 0;
const index_1 = require("./index");
const mw_cache_1 = require("../caching/mw-cache");
const prisma_1 = require("../prisma");
//actionTemplate will have accurate data of
// Notifications:
let include = {
    MessagingPolicy: {
        select: {
            id: true,
            topic: true,
            communicationPolicyId: true,
            commandType: true,
            policyType: true,
            isTopicUnique: true,
            payloadCentricTopic: true,
            parameterIds: true,
        },
    }, //cud
    Item: {
        select: {
            id: true,
            name: true,
            communicationPolicyId: true,
            isSecure: true,
            vendorId: true,
            itemTypeId: true,
            organizationId: true,
            gatewayId: true,
        },
    },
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3J2Yy1hY3Rpb25UZW1wbGF0ZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9kYXRhL3NlcnZpY2VzL3NydmMtYWN0aW9uVGVtcGxhdGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQ0EsbUNBUWlCO0FBRWpCLGtEQUFzRDtBQUN0RCxzQ0FBa0M7QUF3Q2xDLDJDQUEyQztBQUMzQyxpQkFBaUI7QUFFakIsSUFBSSxPQUFPLEdBQUc7SUFDYixlQUFlLEVBQUU7UUFDaEIsTUFBTSxFQUFFO1lBQ1AsRUFBRSxFQUFFLElBQUk7WUFDUixLQUFLLEVBQUUsSUFBSTtZQUNYLHFCQUFxQixFQUFFLElBQUk7WUFDM0IsV0FBVyxFQUFFLElBQUk7WUFDakIsVUFBVSxFQUFFLElBQUk7WUFDaEIsYUFBYSxFQUFFLElBQUk7WUFDbkIsbUJBQW1CLEVBQUUsSUFBSTtZQUN6QixZQUFZLEVBQUUsSUFBSTtTQUNsQjtLQUNELEVBQUUsS0FBSztJQUNSLElBQUksRUFBRTtRQUNMLE1BQU0sRUFBRTtZQUNQLEVBQUUsRUFBRSxJQUFJO1lBQ1IsSUFBSSxFQUFFLElBQUk7WUFDVixxQkFBcUIsRUFBRSxJQUFJO1lBQzNCLFFBQVEsRUFBRSxJQUFJO1lBQ2QsUUFBUSxFQUFFLElBQUk7WUFDZCxVQUFVLEVBQUUsSUFBSTtZQUNoQixjQUFjLEVBQUUsSUFBSTtZQUNwQixTQUFTLEVBQUUsSUFBSTtTQUNmO0tBQ0Q7SUFDRCx3QkFBd0IsRUFBRSxJQUFJO0NBQzlCLENBQUM7QUFFRixTQUFnQix1QkFBdUIsQ0FBQyxJQUFTLEVBQUUsU0FBd0I7SUFDMUUsSUFBSSxDQUFDLElBQUksSUFBSSxTQUFTLEtBQUssUUFBUSxDQUFDLElBQUksU0FBUyxLQUFLLGFBQWEsRUFBRSxDQUFDO1FBQ3JFLElBQUEsNkJBQXFCLEVBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztRQUNuQyxJQUFBLHdDQUFnQyxFQUFDLENBQUMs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