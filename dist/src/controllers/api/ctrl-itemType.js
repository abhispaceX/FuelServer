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
async function handleItemTypeCreate(data, req) {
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
            const modParameterIds = await addBaseParameters({ parameterIds: data.parameterIds, transaction: transaction });
            let modParameterObject = { connect: [] };
            modParameterIds.forEach((e) => {
                modParameterObject.connect.push({ id: e });
            });
            const itemType = await (0, services_1.srvcItemTypeCreate)({
                data: {
                    name: data.name,
                    vendorId: data.vendorId,
                    description: data.description ? data.description : "",
                    Parameters: modParameterObject,
                },
            }, transaction);
            await (0, services_1.srvcItemTypeUpdateOrganization)({ itemType, organization: req.organization, vendor, type: "CREATE" });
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
        return itemType;
    }
    catch (err) {
        throw err;
    }
}
exports.handleItemTypeCreate = handleItemTypeCreate;
async function handleItemTypeCreateMany(data) {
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
                const modParameterIds = await addBaseParameters({ parameterIds: e.parameterIds, transaction: transaction });
                let modParameterObject = { connect: [] };
                modParameterIds.forEach((e) => {
                    modParameterObject.connect.push({ id: e });
                });
                const itemType = await (0, services_1.srvcItemTypeCreate)({
                    data: {
                        name: e.name,
                        vendorId: e.vendorId,
                        description: e.description ? e.description : "",
                        Parameters: modParameterObject,
                    },
                }, transaction);
                const thingType = await (0, ctrl_iot_thing_1.createThingType)({
                    thingTypeName: itemType.id,
                    description: itemType.description || "",
                });
                serverLogger_1.serverLogger.info("ItemType Successfully Generated: " + itemType.id);
                return { itemType, thingType };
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
async function handleItemTypeUpdate(params) {
    params.data = {
        name: params.data.name,
        vendorId: params.data.vendorId,
        description: params.data.description,
        parameterIds: params.data.parameterIds,
    };
    if (params.data.vendorId)
        throw new Error("Cannot change the Vendor Id once the Item Type is created, delete the Item Type if necessary.");
    if (params.data.parameterIds && params.data.parameterIds.length > 0) {
        const parameters = await (0, services_1.srvcParameterReadManyById)(params.data.parameterIds);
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
            let invalidParameters = await validateParameterSet(params.data.parameterIds, messagingPoliciesParameterIds);
            if (invalidParameters.length > 0) {
                let invalidParamNames = invalidParameters.map((e) => (e?.name ? e?.name : null));
                throw new Error(`Item Type Parameters does not support some of the parameters included in the Messaging Policies: ${invalidParamNames}`);
            }
        }
        let connectParameter = [];
        params.data.parameterIds.forEach((e) => {
            if (!params.itemType.parameterIds.includes(e)) {
                connectParameter.push({ id: e });
            }
        });
        let disconnectParameter = [];
        params.itemType.parameterIds.forEach((e) => {
            if (params.data.parameterIds && !params.data.parameterIds.includes(e)) {
                disconnectParameter.push({ id: e });
            }
        });
        delete params.data.parameterIds;
        params.data.Parameters = { connect: connectParameter, disconnect: disconnectParameter };
    }
    const updatedItemType = await (0, services_1.srvcItemTypeUpdate)({
        where: { id: params.itemType.id },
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
    let statusParam = await (0, services_1.srvcParameterReadFirst)({ where: { name: "status", type: "BOOLEAN", vendorId: "WAVEFUEL" } }, params.transaction);
    let publishDataParam = await (0, services_1.srvcParameterReadFirst)({ where: { name: "data", type: "JSON", vendorId: "WAVEFUEL" } }, params.transaction);
    let otaRequestActionId = await (0, services_1.srvcParameterReadFirst)({ where: { name: "otaActionIdRequest", type: "STRING", vendorId: "WAVEFUEL" } }, params.transaction);
    let secretParam = await (0, services_1.srvcParameterReadFirst)({ where: { name: "secret", type: "STRING", vendorId: "WAVEFUEL" } }, params.transaction);
    if (!statusParam) {
        statusParam = await (0, services_1.srvcParameterCreate)({
            data: {
                name: "status",
                type: "BOOLEAN",
                vendorId: "WAVEFUEL",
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
                value: {
                    JSON: "*",
                },
                vendorId: "WAVEFUEL",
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
                vendorId: "WAVEFUEL",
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
                vendorId: "WAVEFUEL",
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3RybC1pdGVtVHlwZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb250cm9sbGVycy9hcGkvY3RybC1pdGVtVHlwZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxrREFrQjZCO0FBRzdCLDJEQUF5RDtBQUN6RCw4Q0FBMEM7QUFDMUMsdUVBQW9FO0FBU3BFOzs7Ozs7Ozs7OztHQVdHO0FBRUksS0FBSyxVQUFVLG9CQUFvQixDQUFDLElBQXdCLEVBQUUsR0FBUTtJQUM1RSxJQUFJLENBQUM7UUFDSixJQUFJLEdBQUc7WUFDTixJQUFJLEVBQUUsSUFBSSxDQUFDLElBQUk7WUFDZixRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVE7WUFDdkIsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXO1lBQzdCLFlBQVksRUFBRSxJQUFJLENBQUMsWUFBWTtTQUMvQixDQUFDO1FBRUYsTUFBTSxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsR0FBRyxNQUFNLGNBQUssQ0FBQyxZQUFZLENBQ3BELEtBQUssRUFBRSxXQUFXLEVBQUUsRUFBRTtZQUNyQixNQUFNLE1BQU0sR0FBRyxNQUFNLElBQUEsNkJBQWtCLEVBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxDQUFDO1lBQ3ZELElBQUksQ0FBQyxNQUFNO2dCQUFFLE1BQU0sSUFBSSxLQUFLLENBQUMsdUNBQXVDLENBQUMsQ0FBQztZQUN0RSxJQUFJLElBQUksQ0FBQyxZQUFZLElBQUksSUFBSSxDQUFDLFlBQVksQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7Z0JBQ3ZELE1BQU0sVUFBVSxHQUFHLE1BQU0sSUFBQSxvQ0FBeUIsRUFBQyxJQUFJLENBQUMsWUFBWSxDQUFDLENBQUM7Z0JBQ3RFLElBQUksVUFBVSxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUM7b0JBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQywrQ0FBK0MsQ0FBQyxDQUFDO2dCQUNoRyxNQUFNLGVBQWUsR0FBRyxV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