"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addBaseParameters = exports.handleItemTypeUpdate = exports.handleItemTypeCreateMany = exports.handleItemTypeCreate = void 0;
const services_1 = require("../../data/services");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
const errorHandler_1 = require("../../middleware/errors/errorHandler");
/**
 * Handles the creation of an item type with the provided data.
 *
 * @async
 * @function
 * @name handleItemTypeCreate
 * @param {handleItemData} data - The data required to create the item type.
 * @returns {Promise<Object>} - A promise that resolves to information about the created item type and thing type.
 *
 * @throws {Error} If an error occurs during the item type creation process.
 *
 */
async function handleItemTypeCreate(data, organizationId) {
    try {
        data = {
            name: data.name,
            vendorId: data.vendorId,
            description: data.description,
            parameterIds: data.parameterIds,
        };
        const { vendor, itemType } = await prisma_1.mongo.$transaction(async (transaction) => {
            const vendor = await (0, services_1.srvcVendorReadById)(data.vendorId);
            if (!vendor)
                throw new errorHandler_1.ServerError("Invalid VendorId, Vendor doesnt exist", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            if (data.parameterIds && data.parameterIds.length > 0) {
                const parameters = await (0, services_1.srvcParameterReadManyById)(data.parameterIds);
                if (parameters.includes(null))
                    throw new errorHandler_1.ServerError("One or More of the Parameters does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                const isCorrectVendor = parameters.every((val) => val.vendorId === data.vendorId || val.vendorId === "WAVEFUEL");
                if (!isCorrectVendor)
                    throw new errorHandler_1.ServerError("Invalid Parameters, Parameter is not associated with this Vendor.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
            }
            const modParameterIds = await addBaseParameters({
                parameterIds: data.parameterIds,
                vendorId: vendor.id,
                organizationId: organizationId,
                transaction: transaction,
            });
            let modParameterObject = { connect: [] };
            modParameterIds.forEach((e) => {
                modParameterObject.connect.push({ id: e });
            });
            const itemType = await (0, services_1.srvcItemTypeCreate)({
                data: {
                    name: data.name,
                    vendorId: data.vendorId,
                    organizationId: organizationId,
                    description: data.description ? data.description : "",
                    Parameters: modParameterObject,
                },
            }, transaction);
            return { vendor, itemType };
        }, {
            maxWait: 3000,
            timeout: 10000,
        });
        const thingType = await (0, ctrl_iot_thing_1.createThingType)({
            thingTypeName: itemType.id,
            description: itemType.description || "",
        });
        (0, services_1.srvcItemTypeCache)({ itemType: itemType, vendor: vendor }, "CREATE");
        serverLogger_1.serverLogger.info("ItemType Successfully Generated: " + itemType.id, {
            documentId: itemType.id,
            documentName: itemType.name,
            documentType: "ITEM_TYPE",
            operation: "CREATE",
            ref: { organizationId: itemType.organizationId, vendorId: itemType.vendorId },
        });
        return { itemType, vendor };
    }
    catch (err) {
        throw err;
    }
}
exports.handleItemTypeCreate = handleItemTypeCreate;
async function handleItemTypeCreateMany(data, organizationId) {
    try {
        let itemTypes = await prisma_1.mongo.$transaction(async (transaction) => {
            let resp = await Promise.allSettled(data.map(async (e) => {
                e = {
                    name: e.name,
                    vendorId: e.vendorId,
                    description: e.description,
                    parameterIds: e.parameterIds,
                };
                const vendor = await (0, services_1.srvcVendorReadById)(e.vendorId);
                if (!vendor)
                    throw new errorHandler_1.ServerError("Invalid VendorId, Vendor does not exist", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                if (e.parameterIds && e.parameterIds.length > 0) {
                    const parameters = await (0, services_1.srvcParameterReadManyById)(e.parameterIds);
                    if (parameters.includes(null))
                        throw new errorHandler_1.ServerError("One or More of the Parameters does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                    const isCorrectVendor = parameters.every((val) => val.vendorId === e.vendorId || val.vendorId === "WAVEFUEL");
                    if (!isCorrectVendor)
                        throw new errorHandler_1.ServerError("Invalid Parameters, Parameter is not associated with this Vendor.", errorHandler_1.ErrorCodes.FAILED_TO_CREATE_DOCUMENT);
                }
                const modParameterIds = await addBaseParameters({
                    parameterIds: e.parameterIds,
                    vendorId: vendor.id,
                    organizationId: organizationId,
                    transaction: transaction,
                });
                let modParameterObject = { connect: [] };
                modParameterIds.forEach((e) => {
                    modParameterObject.connect.push({ id: e });
                });
                const itemType = await (0, services_1.srvcItemTypeCreate)({
                    data: {
                        name: e.name,
                        vendorId: e.vendorId,
                        organizationId: organizationId,
                        description: e.description ? e.description : "",
                        Parameters: modParameterObject,
                    },
                }, transaction);
                const thingType = await (0, ctrl_iot_thing_1.createThingType)({
                    thingTypeName: itemType.id,
                    description: itemType.description || "",
                });
                serverLogger_1.serverLogger.info("ItemType Successfully Generated: " + itemType.id, {
                    documentId: itemType.id,
                    documentName: itemType.name,
                    documentType: "ITEM_TYPE",
                    operation: "CREATE",
                    ref: { organizationId: itemType.organizationId, vendorId: itemType.vendorId },
                });
                return { itemType, vendor, thingType };
            }));
            return resp.map((itemType) => {
                if (itemType.status === "rejected" && itemType.reason) {
                    itemType.reason = { message: itemType.reason.message, stack: itemType.reason.stack };
                }
                return itemType;
            });
        }, { maxWait: 3000, timeout: 10000 });
        itemTypes.map((itemType) => {
            if (itemType.status === "fulfilled") {
                (0, services_1.srvcItemTypeCache)({ itemType: itemType.value.itemType }, "CREATE_MANY");
            }
        });
        return itemTypes;
    }
    catch (err) {
        throw err;
    }
}
exports.handleItemTypeCreateMany = handleItemTypeCreateMany;
/**
 * Handles the update of an item type with the provided data.
 *
 * @async
 * @function
 * @name handleItemTypeUpdate
 * @param {ItemType&{CommunicationPolicies?: CommunicationPolicy[]}} itemType - The existing item type to be updated.
 * @param {handleItemData} data - The data to be updated in the item type.
 * @returns {Promise<Object>} - A promise that resolves to the updated item type.
 *
 * @throws {Error} If there is an error during the item type update process.
 *
 */
async function handleItemTypeUpdate(params, organizationId) {
    params.data = {
        name: params.data.name,
        vendorId: params.data.vendorId,
        description: params.data.description,
        parameterIds: params.data.parameterIds,
    };
    if (params.data.vendorId !== undefined && params.data.vendorId !== null)
        throw new errorHandler_1.ServerError("Cannot change the Vendor Id once the Item Type is created, delete the Item Type if necessary.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
    let parameterIds = [...params.itemType.parameterIds];
    if (!(params.data.parameterIds instanceof Array)) {
        if (params.data.parameterIds && params.data.parameterIds.push) {
            params.data.parameterIds.push.forEach((e) => {
                if (!parameterIds.includes(e)) {
                    parameterIds.push(e);
                }
            });
        }
        if (params?.data?.parameterIds?.pop) {
            params.data.parameterIds.pop.forEach((e) => {
                if (parameterIds.includes(e)) {
                    let index = parameterIds.indexOf(e);
                    parameterIds.splice(index, 1);
                }
            });
        }
    }
    else {
        parameterIds = params.data.parameterIds;
    }
    if (parameterIds && parameterIds.length > 0) {
        const parameters = await (0, services_1.srvcParameterReadManyById)(parameterIds);
        if (parameters.includes(null))
            throw new errorHandler_1.ServerError("One or More of the Parameters does not exist.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        const isCorrectVendor = parameters.every((val) => val.vendorId === params.itemType.vendorId || val.vendorId === "WAVEFUEL");
        if (!isCorrectVendor)
            throw new errorHandler_1.ServerError("Invalid Parameters, Parameter is not associated with this Vendor.", errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
        if (params.itemType.CommunicationPolicies?.length || 0 > 0) {
            let messagingPolicies = await (0, services_1.srvcMessagingPolicyReadMany)({
                where: {
                    CommunicationPolicy: {
                        itemTypeId: params.itemType.id,
                    },
                },
            });
            let messagingPoliciesParameterIds = [];
            if (messagingPolicies) {
                messagingPolicies.forEach((e) => {
                    if (e.parameterIds)
                        messagingPoliciesParameterIds = [...messagingPoliciesParameterIds, ...e.parameterIds];
                });
            }
            messagingPoliciesParameterIds = [...new Set(messagingPoliciesParameterIds)];
            const validateParameterSet = async (itemTypeParams, msgPolParams) => {
                let invalidParameters = [];
                for (let i = 0; i < msgPolParams.length; i++) {
                    if (!itemTypeParams.includes(msgPolParams[i])) {
                        let parameter = await (0, services_1.srvcParameterReadById)(msgPolParams[i]);
                        if (parameter)
                            invalidParameters.push(parameter);
                    }
                }
                return invalidParameters;
            };
            let invalidParameters = await validateParameterSet(parameterIds, messagingPoliciesParameterIds);
            if (invalidParameters.length > 0) {
                let invalidParamNames = invalidParameters.map((e) => (e?.name ? e?.name : null));
                throw new errorHandler_1.ServerError(`Item Type Parameters does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`, errorHandler_1.ErrorCodes.FAILED_TO_UPDATE_DOCUMENT);
            }
        }
        let connectParameter = [];
        let disconnectParameter = [];
        parameterIds.forEach((e) => {
            if (!params.itemType.parameterIds.includes(e)) {
                connectParameter.push({ id: e });
            }
        });
        params.itemType.parameterIds.forEach((e) => {
            if (parameterIds && !parameterIds.includes(e)) {
                disconnectParameter.push({ id: e });
            }
        });
        delete params.data.parameterIds;
        params.data.Parameters = { connect: connectParameter, disconnect: disconnectParameter };
    }
    const updatedItemType = await (0, services_1.srvcItemTypeUpdate)({
        where: { id: params.itemType.id, organizationId: organizationId },
        data: { ...params.data },
    });
    serverLogger_1.serverLogger.info("ItemType Successfully Updated: " + updatedItemType.id, {
        documentId: updatedItemType.id,
        documentName: updatedItemType.name,
        documentType: "ITEM_TYPE",
        operation: "UPDATE",
        ref: { organizationId: updatedItemType.organizationId, vendorId: updatedItemType.vendorId },
    });
    return updatedItemType;
}
exports.handleItemTypeUpdate = handleItemTypeUpdate;
/**
 * Adds base parameters to the provided array of parameter IDs within a transaction.
 *
 * @async
 * @function
 * @name addBaseParameters
 * @param {string[] | undefined} parameterIds - The array of parameter IDs to which base parameters will be added.
 * @param {MongoPrismaTransaction} transaction - The transaction object for database operations.
 * @returns {Promise<Array>} - A promise that resolves to the updated array of parameter IDs.
 *
 * @throws {Error} If there is an error during the addition of base parameters.
 */
async function addBaseParameters(params) {
    if (!params.parameterIds)
        params.parameterIds = [];
    let statusParam = await (0, services_1.srvcParameterReadFirst)({ where: { name: "status", type: "BOOLEAN", vendorId: params.vendorId } }, params.transaction);
    let publishDataParam = await (0, services_1.srvcParameterReadFirst)({ where: { name: "data", type: "JSON", vendorId: params.vendorId } }, params.transaction);
    let otaRequestActionId = await (0, services_1.srvcParameterReadFirst)({ where: { name: "otaActionIdRequest", type: "STRING", vendorId: params.vendorId } }, params.transaction);
    let secretParam = await (0, services_1.srvcParameterReadFirst)({ where: { name: "secret", type: "STRING", vendorId: params.vendorId } }, params.transaction);
    if (!statusParam) {
        statusParam = await (0, services_1.srvcParameterCreate)({
            data: {
                name: "status",
                type: "BOOLEAN",
                vendorId: params.vendorId,
                organizationId: params.organizationId,
                value: {
                    BOOLEAN: "*",
                },
                pinCount: 1,
                pinType: "DIGITAL",
            },
        }, params.transaction);
    }
    if (!publishDataParam) {
        publishDataParam = await (0, services_1.srvcParameterCreate)({
            data: {
                name: "data",
                type: "JSON",
                vendorId: params.vendorId,
                organizationId: params.organizationId,
                value: {
                    JSON: "*",
                },
            },
        }, params.transaction);
    }
    if (!otaRequestActionId) {
        otaRequestActionId = await (0, services_1.srvcParameterCreate)({
            data: {
                name: "otaActionIdRequest",
                type: "STRING",
                value: {
                    STRING: "*",
                },
                vendorId: params.vendorId,
                organizationId: params.organizationId,
            },
        }, params.transaction);
    }
    if (!secretParam) {
        secretParam = await (0, services_1.srvcParameterCreate)({
            data: {
                name: "secret",
                type: "STRING",
                value: {
                    STRING: "*",
                },
                vendorId: params.vendorId,
                organizationId: params.organizationId,
            },
        }, params.transaction);
    }
    params.parameterIds.push(statusParam.id);
    params.parameterIds.push(otaRequestActionId.id);
    params.parameterIds.push(publishDataParam.id);
    params.parameterIds.push(secretParam.id);
    let respParams = [...new Set(params.parameterIds)];
    return respParams;
}
exports.addBaseParameters = addBaseParameters;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pdGVtVHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9hcGkvY3RybC1pdGVtVHlwZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFXNkI7QUFHN0IsMkRBQXlEO0FBQ3pELDhDQUEwQztBQUMxQyx1RUFBb0U7QUFDcEUsdUVBQTRGO0FBZ0I1Rjs7Ozs7Ozs7Ozs7R0FXRztBQUVJLEtBQUssVUFBVSxvQkFBb0IsQ0FBQyxJQUF3QixFQUFFLGNBQXNCO0lBQzFGLElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7WUFDN0IsWUFBWSxFQUFFLElBQUksQ0FBQyxZQUFZO1NBQy9CLENBQUM7UUFFRixNQUFNLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDcEQsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLE1BQU0sTUFBTSxHQUFHLE1BQU0sSUFBQSw2QkFBa0IsRUFBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUM7WUFDdkQsSUFBSSxDQUFDLE1BQU07Z0JBQUUsTUFBTSxJQUFJLDBCQUFXLENBQUMsdUNBQXVDLEVBQUUseUJBQVUsQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO1lBQ2xILElBQUksSUFBSSxDQUFDLFlBQVksSUFBSSxJQUFJLENBQUMsWUFBWSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztnQkFDdkQsTUFBTSxVQUFVLEdBQUcsTUFBTSxJQUFBLG9DQUF5QixFQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsQ0FBQztnQkFDdEUsSUFBSSxVQUFVLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQztvQkFDNUIsTUFBTSxJQUFJLDBCQUFXLENBQUMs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