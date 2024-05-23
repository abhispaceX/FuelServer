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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pdGVtVHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9hcGkvY3RybC1pdGVtVHlwZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFXNkI7QUFHN0IsMkRBQXlEO0FBQ3pELDhDQUEwQztBQUMxQyx1RUFBb0U7QUFnQnBFOzs7Ozs7Ozs7OztHQVdHO0FBRUksS0FBSyxVQUFVLG9CQUFvQixDQUFDLElBQXdCLEVBQUUsY0FBc0I7SUFDMUYsSUFBSSxDQUFDO1FBQ0osSUFBSSxHQUFHO1lBQ04sSUFBSSxFQUFFLElBQUksQ0FBQyxJQUFJO1lBQ2YsUUFBUSxFQUFFLElBQUksQ0FBQyxRQUFRO1lBQ3ZCLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVztZQUM3QixZQUFZLEVBQUUsSUFBSSxDQUFDLFlBQVk7U0FDL0IsQ0FBQztRQUVGLE1BQU0sRUFBRSxNQUFNLEVBQUUsUUFBUSxFQUFFLEdBQUcsTUFBTSxjQUFLLENBQUMsWUFBWSxDQUNwRCxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUU7WUFDckIsTUFBTSxNQUFNLEdBQUcsTUFBTSxJQUFBLDZCQUFrQixFQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQztZQUN2RCxJQUFJLENBQUMsTUFBTTtnQkFBRSxNQUFNLElBQUksS0FBSyxDQUFDLHVDQUF1QyxDQUFDLENBQUM7WUFDdEUsSUFBSSxJQUFJLENBQUMsWUFBWSxJQUFJLElBQUksQ0FBQyxZQUFZLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRSxDQUFDO2dCQUN2RCxNQUFNLFVBQVUsR0FBRyxNQUFNLElBQUEsb0NBQXlCLEVBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDO2dCQUN0RSxJQUFJLFVBQVUsQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDO29CQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsK0NBQStDLENBQUMsQ0FBQztnQkFDaEcsTUFBTSxlQUFlLEdBQUcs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