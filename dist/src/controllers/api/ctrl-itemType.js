"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addBaseParameters = exports.handleItemTypeUpdate = exports.handleItemTypeCreateMany = exports.handleItemTypeCreate = void 0;
const services_1 = require("../../data/services");
const ctrl_iot_thing_1 = require("../mqtt/ctrl-iot-thing");
const prisma_1 = require("../../data/prisma");
const serverLogger_1 = require("../../middleware/logger/serverLogger");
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
                throw new Error("Invalid VendorId, Vendor doesnt exist");
            if (data.parameterIds && data.parameterIds.length > 0) {
                const parameters = await (0, services_1.srvcParameterReadManyById)(data.parameterIds);
                if (parameters.includes(null))
                    throw new Error("One or More of the Parameters does not exist.");
                const isCorrectVendor = parameters.every((val) => val.vendorId === data.vendorId || val.vendorId === "WAVEFUEL");
                if (!isCorrectVendor)
                    throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");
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
        serverLogger_1.serverLogger.info("ItemType Successfully Generated: " + itemType.id);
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
                    throw new Error("Invalid VendorId, Vendor does not exist");
                if (e.parameterIds && e.parameterIds.length > 0) {
                    const parameters = await (0, services_1.srvcParameterReadManyById)(e.parameterIds);
                    if (parameters.includes(null))
                        throw new Error("One or More of the Parameters does not exist.");
                    const isCorrectVendor = parameters.every((val) => val.vendorId === e.vendorId || val.vendorId === "WAVEFUEL");
                    if (!isCorrectVendor)
                        throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");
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
                serverLogger_1.serverLogger.info("ItemType Successfully Generated: " + itemType.id);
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
    if (params.data.vendorId)
        throw new Error("Cannot change the Vendor Id once the Item Type is created, delete the Item Type if necessary.");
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
            throw new Error("One or More of the Parameters does not exist.");
        const isCorrectVendor = parameters.every((val) => val.vendorId === params.itemType.vendorId || val.vendorId === "WAVEFUEL");
        if (!isCorrectVendor)
            throw new Error("Invalid Parameters, Parameter is not associated with this Vendor.");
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
                throw new Error(`Item Type Parameters does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pdGVtVHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9hcGkvY3RybC1pdGVtVHlwZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFrQjZCO0FBRzdCLDJEQUF5RDtBQUN6RCw4Q0FBMEM7QUFDMUMsdUVBQW9FO0FBZ0JwRTs7Ozs7Ozs7Ozs7R0FXRztBQUVJLEtBQUssVUFBVSxvQkFBb0IsQ0FBQyxJQUF3QixFQUFFLGNBQXNCO0lBQzFGLElBQUksQ0FBQztRQUNKLElBQUksR0FBRztZQUNOLElBQUksRUFBRSxJQUFJLENBQUMsSUFBSTtZQUNmLFFBQVEsRUFBRSxJQUFJLENBQUMsUUFBUTtZQUN2QixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVc7WUFDN0IsWUFBWSxFQUFFLElBQUksQ0FBQyxZQUFZO1NBQy9CLENBQUM7UUFFRixNQUFNLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxHQUFHLE1BQU0sY0FBSyxDQUFDLFlBQVksQ0FDcEQsS0FBSyxFQUFFLFdBQVcsRUFBRSxFQUFFO1lBQ3JCLE1BQU0sTUFBTSxHQUFHLE1BQU0sSUFBQSw2QkFBa0IsRUFBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUM7WUFDdkQsSUFBSSxDQUFDLE1BQU07Z0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQyx1Q0FBdUMsQ0FBQyxDQUFDO1lBQ3RFLElBQUksSUFBSSxDQUFDLFlBQVksSUFBSSxJQUFJLENBQUMsWUFBWSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQztnQkFDdkQsTUFBTSxVQUFVLEdBQUcsTUFBTSxJQUFBLG9DQUF5QixFQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsQ0FBQztnQkFDdEUsSUFBSSxVQUFVLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQztvQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLCtDQUErQyxDQUFDLENBQUM7Z0JBQ2hHLE1BQU0sZUFBZSxHQUFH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